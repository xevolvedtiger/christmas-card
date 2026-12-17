// Renders email/card.gif and email/card-still.png from index.html.
// Needs puppeteer-core, gifenc and pngjs (see README).
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const puppeteer = require('puppeteer-core'), { PNG } = require('pngjs'), { GIFEncoder, quantize, applyPalette } = require('gifenc');
const root = path.join(__dirname, '..'), FPS = 10, W = 600, H = 640;
const EDGE = process.env.BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
// Opens on the finished card, because some mail apps only show the first frame.
const pose = t => {
  const up = (a, d) => Math.max(0, Math.min(1, (t - a) / d)), e = x => x * x * (3 - 2 * x), down = 1 - e(up(4, .8));
  const { HOME, TOP, FX, FY } = card, pts = [[0, TOP], [4, TOP], [4.8, HOME], [6, HOME], [6.6, [FX.love, FY - 28]], [8, [FX.love, FY - 28]], [8.6, [FX.hope, FY - 28]], [10, [FX.hope, FY - 28]], [10.6, [FX.joy, FY - 28]], [12, [FX.joy, FY - 28]], [13, TOP], [99, TOP]];
  const i = pts.findIndex(p => p[0] > t) - 1, [a, A] = pts[i], [b, B] = pts[i + 1], k = e((t - a) / (b - a));
  const s = { love: Math.max(down, e(up(6.6, 1.3))), hope: Math.max(down, e(up(8.6, 1.3))), joy: Math.max(down, e(up(10.6, 1.4))), fin: Math.max(down, e(up(12.4, .6))), x: A[0] + (B[0] - A[0]) * k, y: A[1] + (B[1] - A[1]) * k };
  card.put(t < 4 || t >= 12.8 ? 'end' : t < 6.6 ? 'start' : t < 8.6 ? 'love' : t < 10.6 ? 'hope' : 'joy');
  if (t >= 4 && t < 6.6) document.getElementById('p').textContent = 'So it went knocking on three lanterns.';
  card.render(t, s);
};
(async () => {
  const profile = fs.mkdtempSync(path.join(require('os').tmpdir(), 'card-'));
  const b = await puppeteer.launch({ executablePath: EDGE, userDataDir: profile, headless: true }), p = await b.newPage();
  await p.setViewport({ width: W, height: H });
  await p.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'networkidle2' });
  await p.evaluate(() => { card.stop(); return document.fonts.ready });
  const total = FPS * await p.evaluate(() => card.LOOP), frames = [];
  for (let i = 0; i < total; i++) { await p.evaluate(pose, i / FPS); const png = Buffer.from(await p.screenshot()); if (!i) fs.writeFileSync(path.join(root, 'email/card-still.png'), png); frames.push(PNG.sync.read(png).data) }
  await b.close(); fs.rmSync(profile, { recursive: true, force: true });
  const pick = [0, 20, 44, 55, 72, 79, 92, 99, 112, 118, 125], sample = new Uint8Array(pick.length * W * H);
  pick.forEach((f, n) => { for (let i = 0; i < W * H; i += 4) sample.set(frames[f].subarray(i * 4, i * 4 + 4), (n * W * H / 4 + i / 4) * 4) });
  const pal = quantize(sample, 255), T = 255; while (pal.length < 256) pal.push([0, 0, 0]);
  const gif = GIFEncoder(); let prev;
  frames.forEach((f, n) => {
    const ix = applyPalette(f, pal.slice(0, T)), out = new Uint8Array(ix);
    if (prev) for (let i = 0; i < ix.length; i++) if (ix[i] === prev[i]) out[i] = T;   // unchanged pixels compress to nothing
    gif.writeFrame(out, W, H, { palette: n ? undefined : pal, delay: 1000 / FPS, transparent: n > 0, transparentIndex: T, dispose: 1, repeat: 0 }); prev = ix;
  });
  gif.finish(); fs.writeFileSync(path.join(root, 'email/card.gif'), gif.bytes());
  console.log('card.gif', (gif.bytes().length / 1e6).toFixed(2), 'MB,', total, 'frames');
})();
