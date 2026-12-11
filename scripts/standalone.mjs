import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve('dist/client');
const read = file => readFileSync(join(root, file), 'utf8');
const embedded = file => {
  const type = file.endsWith('.woff') ? 'font/woff' : 'image/webp';
  return 'data:' + type + ';base64,' + readFileSync(join(root, file)).toString('base64');
};
const assets = /\/assets\/[\w.-]+\.(?:webp|woff)\b/g;
let html = read('index.html');
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, file) =>
  '<style>' + read(file).replace(assets, embedded) + '</style>');
const script = html.match(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/);
if (!script) throw new Error('JavaScript entry point missing');
const js = read(script[1]).replace(assets, embedded).replace(/<\/script/gi, '<\\/script');
html = html.replace(script[0], '').replace('</body>', () => '<script type="module">' + js + '</script></body>');
const license = readFileSync('src/assets/OFL.txt', 'utf8');
html = html.replace('</head>', () => '<script type="text/plain" id="font-license">' + license + '</script></head>');
writeFileSync('dist/volunteer-card.html', html);
