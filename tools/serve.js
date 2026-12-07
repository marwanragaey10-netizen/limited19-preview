// Local dev server: serves files, falls back to src/shell.html for app routes.
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), port = Number(process.argv[2] || 4173);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.xml': 'application/xml', '.json': 'application/json' };
http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  let f = path.join(root, p);
  if (!path.extname(p) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, 'src/shell.html');
  r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
}).listen(port, () => console.log(`http://localhost:${port}`));
