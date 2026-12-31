import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {securityHeaders} from './headers.mjs';
const root=resolve('dist');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.xml':'application/xml','.svg':'image/svg+xml','.png':'image/png','.txt':'text/plain; charset=utf-8','.zip':'application/zip','.woff2':'font/woff2'};
createServer(async(req,res)=>{
  for(const [name,value] of Object.entries(securityHeaders))res.setHeader(name,value);
  try{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/skills'){res.writeHead(308,{Location:'/skills/'});return res.end();}
    if(!url.pathname.startsWith('/skills/')) throw Error('not found');
    let path=resolve(root,decodeURIComponent(url.pathname.slice(8)));
    if(path!==root&&!path.startsWith(root+sep)) throw Error('not found');
    if((await stat(path)).isDirectory()){
      if(!url.pathname.endsWith('/')){res.writeHead(308,{Location:url.pathname+'/'});return res.end();}
      path=resolve(path,'index.html');
    }
    if(!types[extname(path)])throw Error('not found');
    const data=await readFile(path);
    res.writeHead(200,{'Content-Type':types[extname(path)]});res.end(data);
  }catch{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end(await readFile(resolve(root,'404.html')).catch(()=>Buffer.from('Build first: npm run build')));}
}).listen(4173,'127.0.0.1',()=>console.log('http://localhost:4173/skills/'));
