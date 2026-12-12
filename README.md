AZBot Telegram Minimal
======================

A minimal wrapper for Telegram Bot API.
---------------------------------------

# Usage

Add it to your project as a submodule, and directly import each components.

## API

Pass Telegram Bot Token as a parameter to create a `BotAPI` object.

Call `BotAPI.request` to request HTTP API methods.

## Polling Updates

Pass a `BotAPI` object and an `onUpdates` function as parameters to create a `BotPoller` object.

Call `BotPoller.startPollUpdates` to polling updates. `onUpdates` will be called with new updates as parameters so you could process them.
