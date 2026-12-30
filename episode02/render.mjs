import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
const ROOT=process.cwd()

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const p = path.join(ROOT, u);
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const local=process.platform==='darwin'
const browser=await chromium.launch({channel:'chrome',args:local?['--use-angle=metal','--ignore-gpu-blocklist']:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try {
const page=await browser.newPage()
page.on('pageerror',e=>console.error(e.message))
page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
await page.goto('http://127.0.0.1:'+port+'/portrait.html')
await page.waitForFunction(()=>window.sceneReady)
await page.evaluate(()=>window.setRes(1280,720))
for(let i=0;i<12;i++){
 const data=await page.evaluate(t=>{window.renderAt(t);return document.querySelector('canvas').toDataURL('image/jpeg',.95).split(',')[1]},i*.575)
 fs.writeFileSync('preview'+i+'.jpg',Buffer.from(data,'base64'))
 console.log(i,Date.now())
}
}finally{await browser.close();server.close()}
