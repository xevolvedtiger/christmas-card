# Christmas card: Pass the light

An interactive Christmas card. One small light visits three lanterns (love, hope and joy) and a cold, quiet village wakes up in colour.

- `index.html`: the whole card. Open it in a browser.
- `email/email.html`: the email, with `email/card.gif` as its picture. `card-still.png` is a non-moving version.
- `tools/make-gif.cjs`: renders the GIF from the card.

## Change the words

Edit `FROM` and `WORDS` near the top of the script in `index.html`, then rebuild the GIF. Add a name to the card's link (`#Maya`) to greet one person.

## Rebuild the GIF

Install the tools in a folder outside this project, then point `NODE_PATH` at it (Git Bash):

```bash
npm install --prefix ~/card-tools puppeteer-core gifenc pngjs
NODE_PATH=~/card-tools/node_modules node tools/make-gif.cjs
```

It uses Microsoft Edge. Set `BROWSER_PATH` to use another Chromium browser.
