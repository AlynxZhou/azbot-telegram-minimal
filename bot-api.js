/**
 * @module bot-api
 */

import {
  get,
  post,
  isFormData,
  toSnakeCaseObject,
  toSnakeCaseFormData
} from "./bot-utils.js";

/**
 * @description JavaScript implemention for Telegram Bot API.
 * @example
 * new BotAPI(token)
 */
class BotAPI {
  /**
   * @param {String} token Telegram Bot token.
   * @return {BotAPI}
   */
  constructor(token) {
    /**
     * @property {String} token Telegram Bot token.
     */
    this.token = token;
  }

  /**
   * @param {*} o
   * @return {Boolean}
   */
  isBotAPI(o) {
    return o instanceof BotAPI;
  }

  /**
   * @description Wrapper for HTTP API requests.
   * @param {String} method Telegram Bot API method.
   * @param {FormData|Object} body Request body.
   * @return {Promise} Promise of Telegram result.
   */
  request(method, body) {
    const url = `https://api.telegram.org/bot${this.token}/${method}`;
    let promise;
    if (body != null) {
      if (isFormData(body)) {
        body = toSnakeCaseFormData(body);
        promise = post(url, body.getBuffer(), body.getHeaders());
      } else {
        body = toSnakeCaseObject(body);
        promise = post(url, body);
      }
    } else {
      promise = get(url);
    }
    return promise.then((response) => {
      const data = JSON.parse(response.toString("utf8"));
      if (!data["ok"]) {
        throw new Error(
          `Telegram Error: ${data["error_code"]} ${data["description"]}`,
          data
        );
      }
      return data["result"];
    });
  }

  /**
   * @see https://core.telegram.org/bots/api#getupdates
   * @param {Object} [opts] Optional Telegram patameters.
   * @return {Promise<Update[]>}
   */
  getUpdates(opts = {}) {
    return this.request("getUpdates", opts);
  }
}

export default BotAPI;
