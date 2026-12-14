import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const html=new URL('../docs/index.html',import.meta.url);
const port=Number(process.env.PORT||4173);
const server=createServer(async(req,res)=>{
 const path=(req.url||'/').split('?')[0];
 if(!['/','/index.html','/uestc-shahe-3d/','/uestc-shahe-3d/index.html'].includes(path)){
   res.writeHead(404).end('Not found');return
 }
 try{
   const buf=await readFile(html);
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Length':buf.length});
   res.end(req.method==='HEAD'?undefined:buf)
 }catch{res.writeHead(503).end('Run npm run build first.')}
});
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'));
