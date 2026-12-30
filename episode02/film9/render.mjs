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
await page.goto('http://127.0.0.1:'+port+'/film9/index.html')
await page.waitForFunction(()=>window.sceneReady)
await page.evaluate(()=>window.setRes(1920,1080))
const plan=JSON.parse(fs.readFileSync('plan.json','utf8'))
const part=Number(process.argv[2]??-1)
const total=plan.reduce((a,b)=>a+b.frames,0)
const first=Math.floor(total*part/80),last=Math.floor(total*(part+1)/80)
const output=part===-2?'/tmp/film9check.mp4':'slice'+String(part).padStart(2,'0')+'.mp4'
const {spawn}=await import('node:child_process')
const {once}=await import('node:events')
const ff=part===-1?null:spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','png','-i','-','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p',output],{stdio:['pipe','inherit','inherit']})
const result=ff&&once(ff,'exit')
const selected=process.argv.slice(3).map(Number)
for(const r of plan){
 if(part<0&&selected.length&&!selected.includes(r.id))continue
 const start=part<0?Math.floor(r.frames*.55):Math.max(0,first-r.start)
 const end=part<0?Math.min(r.frames,start+(part===-2?45:1)):Math.min(last-r.start,r.frames)
 if(start>=end)continue
 console.log('shot',r.id,r.kind,start,end,Date.now())
 for(let j=start;j<end;j++){
 const data=await page.evaluate(([r,j])=>{window.renderAt(r,j);if(document.querySelector('canvas').width!==1920||document.querySelector('canvas').height!==1080)throw Error('Unexpected WebGL resolution');return document.querySelector('canvas').toDataURL('image/png').split(',')[1]},[r,j])
 const b=Buffer.from(data,'base64')
 if(part===-1)fs.writeFileSync('/tmp/film9-'+r.id+'.png',b)
 else if(!ff.stdin.write(b)){
 const timer=setTimeout(()=>{console.error('FFmpeg timeout');process.exit(1)},90000)
 await once(ff.stdin,'drain')
 clearTimeout(timer)
 }
 }}
if(ff){ff.stdin.end();if((await result)[0]!==0)throw Error('encode failed')}
}finally{await browser.close();server.close()}
