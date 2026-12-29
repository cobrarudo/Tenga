# Tenga
A browser assistant for comparing whole-bag purchases in Tanzania. Built for English and Kiswahili by Cobra Rudo with OpenAI Codex assistance.

[Open Tenga](https://cobrarudo.github.io/Tenga/) · [Network manifest](agent-manifest.json) · [Kiswahili mobile view](mobile.png)

![A supplier comparison and split order in Tenga](desktop.png)

## Try it
Keep the sample quotes. For 100 kg, A has a lower price per kilogram, yet delivery makes B cheaper by TZS 6,000. Ask for the delivery break-even. A needs to charge TZS 12,000 for delivery to tie B. Ask “Can I split 110 kg?” The assistant models that scenario without overwriting the 100 kg comparison. Two bags from A plus three from B cost TZS 180,000 delivered, TZS 2,000 less than B alone for 110 kg. Switch to Kiswahili and ask “Nigawanye kilo 110?”

## How it works
The browser loads agent-manifest.json, resolves tenga.network.json and validates the buyer network with the bundled Agentic Web engine. A small local classifier routes questions using cosine similarity over bilingual word sets. It selects one of three registered read-only tools. The engine validates structured arguments and returns an action receipt. The UI renders a localized answer and the selected tool. No cloud inference, keys, analytics, external peers or purchases. The classifier is domain-specific and cannot answer arbitrary questions. Use the form for prices. In a question, specify at most one positive whole kg quantity.

For a split, try every count from zero to the minimum A-only bag count. At each count take just enough B bags to cover the remainder. Positive prices make every larger B count more expensive. Each supplier used charges delivery once. Ties favor less surplus. Assume equivalent products, sufficient stock, whole TZS, no quantity discounts and no unlisted fees. Quotes are illustrative.

## Reproduce
Run `python3 -m http.server 8000 --bind 127.0.0.1` in this directory and visit http://127.0.0.1:8000/. A web server is required for module and JSON loading. Run `node tests.mjs` with Node 22 or newer for exact-case checks and 2,000 comparisons against exhaustive enumeration. No npm install needed. For integration in a same-page client, call `window.tenga.quote({kg:100,offers:[{size:25,price:35000,delivery:18000},{size:20,price:30000,delivery:2000}]})` after the page loads.

## Credits
The runtime components engine.js and actions.js use the [Cognizant AI Labs agentic-web runtime](https://github.com/cognizant-ai-labs/agentic-web/tree/b747a436d67a61ba09849e582977e732480575fd/examples/guesthouse_agentified/runtime) under Apache 2.0, included in LICENSE.txt. engine.js is bundled from the reference engine with esbuild for the static site, omitting the optional LangChain runner. actions.js is unchanged. Tenga supplies its own local inference adapter, UI, network, quote tools and tests. This project is independent of the organizers.
