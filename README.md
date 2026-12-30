# OpenDoor

Fill in one form and download a website for a small business that customers can read and AI agents can use correctly. The result follows the [open agentic web specification](https://github.com/cognizant-ai-labs/agentic-web).

A large platform can build its own agent integrations. A one-person salon or repair shop usually can't. OpenDoor needs no code, no server and no account.

## What the owner gets

- A page with services, prices, hours, contact details and a booking request form.
- An assistant that runs in the visitor's browser, with the visitor's own AI key.
- Public files that let other agent sites read the same facts and get exact quotes.

The page, the assistant and other sites' agents all read one file, `business.json`, through one set of functions, so they can't disagree about a price. The assistant can fill in the request form. It can't send it: the visitor sends it, and the owner confirms.

## Run it

You need Node.js 22 or newer.

```shell
npm run build
npm test
python3 -m http.server 8090
```

Open http://localhost:8090/ for the builder and http://localhost:8090/marlow/ for the example. Marlow is a made-up studio.

## Publish a site

Unzip the download and put the folder on a static host that uses HTTPS. Other agent sites need the `Access-Control-Allow-Origin: *` header to read the public files. GitHub Pages sends it. Netlify and Cloudflare Pages read it from the included `_headers` file. On another host, set it yourself.

## Limits

- The page doesn't know which times are free, so it takes requests, not bookings.
- It takes no payment.
- The assistant needs the visitor's own key for an AI provider.
- A model can still make mistakes. The agent is told to take prices from the tools, but check important details on the page.

## Credits

`template/runtime/`, `template/site.js`, `template/assistant.css` and `template/bridge/action-bridge.html` come from the Open Agentic Web reference project by Cognizant AI Lab, under Apache 2.0. `site.js` is changed for this project. OpenDoor was built with AI coding tools and is also under Apache 2.0.
