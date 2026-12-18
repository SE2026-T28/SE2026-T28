import { createServer } from 'node:http';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { resolve, relative, sep, isAbsolute } from 'node:path';
export function createStaticServer(directory) {
  const documentRoot = realpathSync(directory);
  return createServer((request, response) => {
    // Localhost deployment profile: React reads discovery/token/API only from this issuer.
    response.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' http://localhost:3000; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self' http://localhost:3000");
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405).end();
      return;
    }
    try {
      const decodedPath = decodeURIComponent(request.url.split('?')[0]);
      if (decodedPath.includes('\\') || decodedPath.includes('\0') || decodedPath.split('/').some(p => p.startsWith('.'))) {
        response.writeHead(403).end();
        return;
      }
      let filePath = resolve(documentRoot, '.' + decodedPath);
      const isInsideDocumentRoot = file => {
        const relativePath = relative(documentRoot, file);
        return !isAbsolute(relativePath) && !relativePath.startsWith('..' + sep) && relativePath !== '..' && !relativePath.startsWith(sep);
      };
      if (!isInsideDocumentRoot(filePath)) {
        response.writeHead(403).end();
        return;
      }
      try {
        if (!statSync(filePath).isFile()) {
          throw Error();
        }
      }
      catch {
        if (decodedPath.split('/').at(-1).includes('.')) {
          response.writeHead(404).end();
          return;
        }
        filePath = resolve(documentRoot, 'index.html');
      }
      if (!isInsideDocumentRoot(realpathSync(filePath))) {
        response.writeHead(403).end();
        return;
      }
      const extension = filePath.split('.').at(-1), mimeType = {
        html: 'text/html; charset=utf-8',
        js: 'text/javascript; charset=utf-8',
        css: 'text/css; charset=utf-8',
        svg: 'image/svg+xml',
        png: 'image/png',
        ico: 'image/x-icon',
        json: 'application/json',
        woff2: 'font/woff2'
      }[extension] ?? 'application/octet-stream';
      response.writeHead(200, {
        'Content-Type': mimeType,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': extension === 'html' ? 'no-store' : 'public,max-age=3600'
      });
      response.end(request.method === 'HEAD' ? undefined : readFileSync(filePath));
    }
    catch {
      response.writeHead(404).end();
    }
  });
}
if (process.argv[1] === import.meta.filename) {
  const documentRoot = resolve(import.meta.dirname, '../frontend/dist');
  createStaticServer(documentRoot).listen(5173, 'localhost', () => console.log('APP04 static frontend: http://localhost:5173'));
}
