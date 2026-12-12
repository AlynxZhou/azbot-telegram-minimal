/**
 * @module bot-poller
 */

import {isFunction} from "./bot-utils.js";

/**
 * @description A Poller that automatically run `getUpdates()` and call `onUpdates()`.
 * @example
 * new BotPoller(botAPI, onUpdates, opts)
 */
class BotPoller {
  /**
   * @param {BotAPI} botAPI
   * @param {Function} onUpdates A callback Function to process Updates.
   * @param {Object} [opts] Optional arguments.
   * @param {Boolean} [opts.debug=false] Whether to output debug messages.
   * @param {Number} [opts.pollingInterval=500] Polling interval.
   * @param {Boolean} [opts.skippingUpdates=true] Whether to skip initial Updates.
   * @return {BotPoller}
   */
  constructor(botAPI, onUpdates, opts = {}) {
    this.botAPI = botAPI;
    if (!isFunction(onUpdates)) {
      throw new TypeError("Expect a Function as `onUpdates`");
    }
    this.onUpdates = onUpdates;
    this.debug = opts["debug"];
    this.pollingInterval = opts["pollingInterval"] || 500;
    this.skippingUpdates = opts["skippingUpdates"];
    this.coolDownInterval = 6000;
    this.isPolling = false;
    this.pollingID = null;
    this.pollingParam = {
      "offset": 0,
      "timeout": 25
    };
  }

  /**
   * @private
   * @description Skip unread updates, useful if you don't want to reply a lot of messages when bot start.
   * @return {Promise<Update[]>}
   */
  async skipUpdates() {
    try {
      const updates = await this.botAPI.getUpdates({
        "offset": -1,
        "timeout": 0
      });
      // Should be only one or zero update here because we set offset to `-1`.
      if (updates.length > 0) {
        this.pollingParam["offset"] = updates[0]["update_id"] + 1;
      }
    } catch (error) {
      console.warn("Poller: Failed to skip updates before polling.");
      console.error(error);
    }
  }

  /**
   * @return {Boolean} Polling or not.
   */
  async startPollUpdates() {
    if (!this.isPolling) {
      // By default we skip Updates.
      if (this.skippingUpdates == null || this.skippingUpdates === true) {
        await this.skipUpdates();
      }
      this.isPolling = true;
      this.pollUpdates();
    }
    return this.isPolling;
  }

  /**
   * @private
   */
  async pollUpdates() {
    if (this.debug) {
      console.debug(
        `Poller: Polling updates since offset ${this.pollingParam["offset"]}…`
      );
    }
    let coolDown = false;
    try {
      const updates = await this.botAPI.getUpdates(this.pollingParam);
      if (updates.length > 0) {
        if (this.debug) {
          console.debug(
            `Poller: Got ${updates.length} ${
              updates.length > 1 ? "updates" : "update"
            }, calling handler…`
          );
        }
        const last = updates[updates.length - 1];
        this.pollingParam["offset"] = last["update_id"] + 1;
        await this.onUpdates(updates);
      }
    } catch (error) {
      console.warn("Poller: Failed to poll updates, cool down.");
      console.error(error);
      coolDown = true;
    }
    // Stop updating pollingID when stopPollUpdates() is called.
    if (this.isPolling) {
      this.pollingID = setTimeout(
        this.pollUpdates.bind(this),
        coolDown ? this.coolDownInterval : this.pollingInterval
      );
    }
  }

  /**
   * @return {Boolean} Polling or not.
   */
  stopPollUpdates() {
    if (this.isPolling) {
      this.isPolling = false;
      clearTimeout(this.pollingID);
    }
    return this.isPolling;
  }
}

export default BotPoller;
