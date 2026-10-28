import { createServer } from 'node:http';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join, extname } from 'node:path';
import { gzipSync } from 'node:zlib';
const root=resolve(process.argv[2]),port=Number(process.argv[3]),files=new Map();
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.geojson':'application/geo+json','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.woff2':'font/woff2'};
function walk(dir){for(const n of readdirSync(dir)){const p=join(dir,n);if(statSync(p).isDirectory())walk(p);else{const raw=readFileSync(p);files.set('/'+p.slice(root.length+1),{raw,gzip:gzipSync(raw,{level:9}),type:types[extname(p)]??'application/octet-stream'});}}}
walk(root);
createServer((req,res)=>{let path;try{path=new URL(req.url,'http://localhost').pathname;}catch{return res.writeHead(400).end();}if(path.endsWith('/'))path+='index.html';const f=files.get(path);if(!f)return res.writeHead(404).end('No existe');const compressed=(req.headers['accept-encoding']??'').includes('gzip');res.writeHead(200,{'Content-Type':f.type,'Content-Length':compressed?f.gzip.length:f.raw.length,'Cache-Control':'no-store',...(compressed?{'Content-Encoding':'gzip'}:{})});res.end(compressed?f.gzip:f.raw);}).listen(port,'127.0.0.1',()=>console.log(`Comparación: http://127.0.0.1:${port}/ → ${root}; gzip9, sin caché HTTP`));
