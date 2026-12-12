# Self-hosting the plugin (home server, Lampac, any web server)

[Russian version](self-hosting.ru.md)

Use this if you want Lampa to load the plugin from your own server instead of GitHub Pages or jsDelivr.

| Placeholder | Meaning |
|---|---|
| `<YOUR_SERVER_IP>` | LAN address of your server (for example from `ip -4 addr` on Linux) |
| `<PORT>` | port of the web server that serves the file (for example the port of your Lampac) |
| `<PLUGINS_DIR>` | directory that this web server publishes as `/plugins/` |

## 1. Download and verify

```sh
VERSION=v1.1.2                   # or another release tag, for example v1.1.1
curl -fsSLO "https://cdn.jsdelivr.net/gh/emoorpheus/lampa-adaptive-subtitles@$VERSION/dist/adaptive_subs.js"
curl -fsSLO "https://cdn.jsdelivr.net/gh/emoorpheus/lampa-adaptive-subtitles@$VERSION/dist/SHA256SUMS"
sha256sum -c SHA256SUMS          # macOS: shasum -a 256 -c SHA256SUMS
head -c 120 adaptive_subs.js     # "Adaptive Subtitles for Lampa v1.1.2 …"
```

## 2. Install (keep a backup when updating)

```sh
cd <PLUGINS_DIR>
[ -f adaptive_subs.js ] && sudo cp -a adaptive_subs.js "adaptive_subs.js.bak-$(date +%F)"
sudo install -m 644 /path/to/downloaded/adaptive_subs.js adaptive_subs.js
```

Check from another device in the same network:

```sh
curl -s "http://<YOUR_SERVER_IP>:<PORT>/plugins/adaptive_subs.js" | head -c 120
```

## 3. Add it to Lampa

**Settings → Extensions → Add Plugin**:
`http://<YOUR_SERVER_IP>:<PORT>/plugins/adaptive_subs.js?v=1.1.2`, then restart Lampa. Use the version you downloaded in `?v=`.

Keep the version in the URL and change it with every update (`?v=1.0.1`, …): for URLs with an IP address Lampa does not add
its own cache-busting parameter (see [Updating and cache](#updating-and-cache)).

If Lampa itself is opened over `https://`, the plugin URL must be `https://` too: browsers block `http://` scripts on
`https://` pages ([mixed content](https://developer.mozilla.org/en-US/docs/Web/Security/Mixed_content)).

## Updating and cache

Lampa adds parameters to plugin URLs — a random `reset=…` (to bypass caches), `logged`, `origin` and, if you are signed in to
your Lampa (CUB) account, `email` — **only if the URL contains no IPv4 address** (function `addPluginParams` in `app.min.js` of the
[Lampa web build](https://github.com/yumata/lampa), checked in version 3.4.4). With a URL like `http://<YOUR_SERVER_IP>/…` none of them
is sent (your account e-mail stays on the device), but the device may keep using an old cached copy.

The loaded version is shown in **Settings → Adaptive Subtitles → Report for the developer** (first line, since 1.1.1). Where a console is available (a desktop browser, developer tools of the TV),
look for the line `[AdaptiveSubs] v1.1.2 initialized`. On a TV without a console, make sure the new file is loaded:

1. close Lampa completely and open it again;
2. if you are not sure, change the plugin URL in the extension list to `…/plugins/adaptive_subs.js?v=<new version>`.
   HTTP caches store responses per full URL including the query string ([RFC 9111, §2](https://www.rfc-editor.org/rfc/rfc9111#section-2)),
   so the URL with a new `?v=` value does not match the cache entry of the old one.

If your server injects plugins through its own configuration instead of Lampa's extension list, check how it caches them — this is
outside of this project and has not been tested.

## Rollback

```sh
cd <PLUGINS_DIR>
sudo cp -a adaptive_subs.js.bak-<DATE> adaptive_subs.js
```
