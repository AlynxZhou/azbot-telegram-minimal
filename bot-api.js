/**
 * @module bot-api
 */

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
   * @param {FormData|Object} [body] Request body.
   * @return {Promise} Promise of Telegram result.
   */
  async request(method, body) {
    const url = `https://api.telegram.org/bot${this.token}/${method}`;
    const timeout = 50000;
    const opts = {
      "method": "GET",
      "signal": AbortSignal.timeout(timeout)
    };
    if (body != null) {
      opts["method"] = "POST";
      if (body instanceof FormData) {
        opts["body"] = body;
      } else {
        opts["body"] = JSON.stringify(body);
        opts["headers"] = {"content-type": "application/json"};
      }
    }
    const response = await fetch(url, opts);
    // Telegram Bot API returns JSON with `error_code` and `description` for 4xx
    // responses, so parse JSON first before falling back to HTTP status errors
    // (e.g. non-JSON 502/503 responses from a proxy or gateway).
    let data;
    try {
      data = await response.json();
    } catch (error) {
      if (!response.ok) {
        throw new Error(
          `HTTP Error: ${response.status} ${response.statusText}`,
          {"cause": error}
        );
      }
      throw error;
    }
    if (!data["ok"]) {
      throw new Error(
        `Telegram Error: ${data["error_code"]} ${data["description"]}`,
        {"cause": data}
      );
    }
    return data["result"];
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
