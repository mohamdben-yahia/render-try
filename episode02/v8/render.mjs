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
const local=process.platform==='darwin'&&!process.env.CI
const browser=await chromium.launch({channel:'chrome',args:local?['--use-angle=metal','--ignore-gpu-blocklist']:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try {
const page=await browser.newPage()
page.on('pageerror',e=>{console.error(e.stack);process.exit(1)})
page.on('console',m=>{if(m.type()==='error'){console.error(m.text());if(m.text().includes('Shader Error'))process.exit(1)}})
await page.goto('http://127.0.0.1:'+port+'/v8/index.html')
await page.waitForFunction(()=>window.sceneReady)
await page.evaluate(()=>window.setRes(1920,1080))
const slice=Number(process.argv[2]??-1)
const {spawn}=await import('node:child_process')
const {once}=await import('node:events')
const ff=slice<0?null:spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','png','-i','-','-c:v','libx264','-preset','fast','-crf','15','-pix_fmt','yuv420p','take'+slice+'.mp4'],{stdio:['pipe','inherit','inherit']})
const done=ff&&once(ff,'exit')
const list=ff?Array.from({length:45},(_,i)=>45*slice+i):process.argv.slice(3).map(Number)
for(const f of list){
 const data=await page.evaluate(f=>{window.renderAt(f);const c=document.querySelector('canvas');if(c.width!==1920||c.height!==1080)throw Error('resolution');return c.toDataURL('image/png').split(',')[1]},f)
 const b=Buffer.from(data,'base64')
 if(!ff)fs.writeFileSync('/tmp/bus8-'+f+'.png',b)
 else if(!ff.stdin.write(b)){
   const timer=setTimeout(()=>{console.error('No encoder progress',f);process.exit(1)},60000)
   await once(ff.stdin,'drain')
   clearTimeout(timer)
 }
 if(f%10===0)console.log(f,new Date())
}
if(ff){ff.stdin.end();if((await done)[0])throw Error('encode')}
}finally{await browser.close();server.close()}
