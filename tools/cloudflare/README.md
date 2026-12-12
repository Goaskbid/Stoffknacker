# Cloudflare Worker: Jahres-Sicherung

`worker.js` serves the static site and answers one path, `/sk-sicherung/`. It turns the learning-status snapshot the browser sends into first-party HttpOnly cookies valid for 365 days and returns them on request. The server keeps nothing. On GitHub Pages the path does not exist (404) and the site falls back to the device copy only.

Requests to this path are a few per visitor per day and are covered by the Workers Paid base plan; no other Cloudflare product is used.
