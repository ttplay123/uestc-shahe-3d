import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
const root=new URL('../docs/',import.meta.url);
const port=Number(process.env.PORT||4173);
const server=createServer(async(req,res)=>{
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return}
 const path=(req.url||'/').split('?')[0].replace(/^\/(?:uestc-shahe-3d\/)?/,'');
 const page=!path||path==='index.html';
 if(!page&&!/^assets\/[a-z]+-[a-f0-9]{16}\.(?:js|webp)$/.test(path)){
   res.writeHead(404).end('Not found');return
 }
 try{
   const buf=await readFile(new URL(page?'index.html':path,root));
   const image=path.endsWith('.webp');
   const gzip=!image&&/\bgzip\b/.test(req.headers['accept-encoding']||'');
   const data=gzip?gzipSync(buf):buf;
   res.writeHead(200,{
     'Content-Type':page?'text/html; charset=utf-8':image?'image/webp':'text/javascript; charset=utf-8',
     'Cache-Control':page?'no-cache':'public, max-age=31536000, immutable',
     'X-Content-Type-Options':'nosniff','Content-Length':data.length,
     'Vary':'Accept-Encoding',...(gzip?{'Content-Encoding':'gzip'}:{})
   });
   res.end(req.method==='HEAD'?undefined:data)
 }catch{res.writeHead(page?503:404).end(page?'Run npm run build first.':'Not found')}
});
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'));
