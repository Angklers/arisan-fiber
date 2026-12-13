import http from 'node:http';
const upstream = process.env.CKB_UPSTREAM || 'https://testnet.ckb.dev/rpc';
http.createServer(async (req,res)=>{
  if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST'});return res.end();} let body=''; for await (const c of req) body+=c;
  try{
    const r=await fetch(upstream,{method:'POST',headers:{'Content-Type':'application/json'},body});
    const t=await r.text(); res.writeHead(r.status,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type'}); res.end(t);
  }catch(e){ res.writeHead(502); res.end(JSON.stringify({error:String(e)})); }
}).listen(8114,'127.0.0.1',()=>console.log('relay 8114 ->',upstream));
