import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {normalize,summarize,matchedCohort} from './engine.mjs';
import {isAddress,verifySolana,getHistorical} from './evidence.mjs';
const key=process.env.COINGECKO_API_KEY?.trim(), port=Number(process.env.PORT||3000);
let cache=null, snapshot=new Map(), pending=null, history=[], retryAt=0, lastError='';
const TTL=120000;
function stale(){if(cache)return {...cache.data,mode:'stale',warning:lastError,retryAt:new Date(retryAt).toISOString()};throw Error(lastError||'Live data unavailable');}
async function fetchPools(){
 if(!key)throw Error("Live data is not configured. Set COINGECKO_API_KEY on the server.");
 if(cache&&Date.now()-cache.time<TTL)return cache.data;
 if(pending)return pending;
 if(Date.now()<retryAt)return stale();
 pending=(async()=>{try{const response=await fetch('https://pro-api.coingecko.com/api/v3/onchain/networks/solana/trending_pools?page=1',{headers:{'x-cg-pro-api-key':key,accept:'application/json'},signal:AbortSignal.timeout(12000)});
 if(!response.ok){const rawRetry=response.headers.get('retry-after'), delay=rawRetry===null?0:Number(rawRetry);retryAt=Date.now()+Math.max(TTL,Number.isFinite(delay)?Math.min(delay*1000,3600000):0);throw Error('CoinGecko returned HTTP '+response.status);}
 const body=await response.json();if(!Array.isArray(body.data)||!body.data.length)throw Error('Upstream returned no pools');
 const timestamp=new Date().toISOString(),pools=normalize(body.data,snapshot);if(!pools.length)throw Error('No valid pool records');
 history=[...history,{timestamp,...summarize(pools),members:pools.map(({id,name,address,liquidity})=>({id,name,address,liquidity}))}].slice(-120);
 const data={mode:'live',timestamp,previousTimestamp:cache?.data.timestamp??null,pools,cohort:matchedCohort(pools,cache?.data.pools??[]),scope:'Trending Solana DEX pools, page 1; not the full market.',history};snapshot=new Map(body.data.filter(r=>r?.attributes).map(r=>[r.id,r.attributes]));cache={data,time:Date.now()};lastError='';return data;
 }catch(e){lastError='Market data update failed: '+(String(e.message).startsWith('CoinGecko returned HTTP')?e.message:'upstream unavailable or invalid response');retryAt=Math.max(retryAt,Date.now()+TTL);return stale();}})();
 try{return await pending}finally{pending=null}
}
// Evidence requests are restricted to addresses in the last successful market sample.
const evidenceCache=new Map(), evidencePending=new Map();let evidenceStarts=[];
async function getEvidence(address){
 if(!key||!isAddress(address)||!cache?.data.pools.some(p=>p.address===address))return {status:404,body:{error:'Evidence is available only for a pool in the live sample.'}};
 const hit=evidenceCache.get(address);if(hit&&Date.now()-hit.at<300000)return {status:200,body:hit.body};
 if(evidencePending.has(address))return evidencePending.get(address);
 evidenceStarts=evidenceStarts.filter(t=>Date.now()-t<60000);if(evidenceStarts.length>=8||evidencePending.size>=3)return {status:429,body:{error:'Evidence checks are temporarily busy. Try again in a minute.'}};
 evidenceStarts.push(Date.now());const task=(async()=>{const [onchain,history]=await Promise.all([verifySolana(address),getHistorical(address,key)]);const body={address,timestamp:new Date().toISOString(),onchain,history};evidenceCache.set(address,{at:Date.now(),body});if(evidenceCache.size>200)evidenceCache.delete(evidenceCache.keys().next().value);return {status:200,body};})();evidencePending.set(address,task);try{return await task}finally{evidencePending.delete(address)}
}
const assets={'/':['index.html','text/html; charset=utf-8'],'/map':['index.html','text/html; charset=utf-8'],'/research':['index.html','text/html; charset=utf-8'],'/stress':['index.html','text/html; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/stress.js':['stress.js','text/javascript; charset=utf-8'],'/control.js':['control.js','text/javascript; charset=utf-8']};
const app=http.createServer(async(req,res)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");res.setHeader('Cache-Control','no-store');if(req.method!=='GET'){res.statusCode=405;res.end();return;}const url=new URL(req.url,'http://localhost'),path=url.pathname;
 if(path==='/healthz'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({status:'ok',configured:!!key}));return;}
 if(path==='/api/evidence'){res.setHeader('Content-Type','application/json');const r=await getEvidence(url.searchParams.get('pool'));res.statusCode=r.status;res.end(JSON.stringify(r.body));return;}
 if(path==='/api/pools'){res.setHeader('Content-Type','application/json');try{res.end(JSON.stringify(await fetchPools()))}catch(e){res.statusCode=502;res.end(JSON.stringify({error:e.message}))}return;}
 if(assets[path]){const [file,type]=assets[path];res.setHeader('Content-Type',type);try{res.end(await readFile(new URL('./public/'+file,import.meta.url)))}catch{res.statusCode=500;res.end('Asset unavailable')}return;}
 res.statusCode=404;res.end('Not found');});app.listen(port,'0.0.0.0',()=>console.log('Aetheris listening on '+port));
