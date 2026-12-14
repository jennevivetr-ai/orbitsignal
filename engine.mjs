export function numeric(x) {return (typeof x!=='number'&&typeof x!=='string')||String(x).trim()===''||!Number.isFinite(Number(x))?null:Number(x)}
const nonnegative=x=>{const n=numeric(x);return n!==null&&n>=0?n:null};
export function assess(a={},previous=null) {
 const liquidity=nonnegative(a.reserve_in_usd), volume=nonnegative(a.volume_usd?.h24), change=numeric(a.price_change_percentage?.h24), prior=nonnegative(previous?.reserve_in_usd);
 const turnover=liquidity>0&&volume!==null?volume/liquidity:null;
 const delta=prior>0&&liquidity!==null?(liquidity/prior-1)*100:null;
 const indicators=[
 {label:'Liquidity depth',value:liquidity,weight:35,trigger:liquidity!==null&&liquidity<25000,rule:'Below $25,000'},
 {label:'Volume / liquidity',value:turnover,weight:20,trigger:turnover!==null&&turnover>10,rule:'Above 10×'},
 {label:'24h price movement',value:change,weight:20,trigger:change!==null&&change<=-25,rule:'At or below −25%'},
 {label:'Liquidity change',value:delta,weight:25,trigger:delta!==null&&delta<=-20,rule:'At or below −20% vs previous observed snapshot'}];
 const coverage=indicators.reduce((n,i)=>n+(i.value!==null?i.weight:0),0);
 const points=indicators.reduce((n,i)=>n+(i.trigger?i.weight:0),0);
 const signals=indicators.filter(i=>i.trigger).map(i=>`${i.label}: ${i.rule}`);
 return {liquidity,volume,change,turnover,delta,score:coverage?Math.round(points/coverage*100):null,coverage,signals,indicators};
}
export function normalize(rows,previous=new Map()) {const seen=new Set();return rows.filter(r=>r&&typeof r.id==='string'&&r.attributes&& !seen.has(r.id)&&seen.add(r.id)).map(({id,attributes:a})=>({id,name:String(a.name??id),address:a.address??null,created:a.pool_created_at??null,...assess(a,previous.get(id))}));}
export function summarize(pools){const total=k=>pools.some(p=>p[k]!==null)?pools.reduce((n,p)=>n+(p[k]??0),0):null;return {count:pools.length,liquidity:total('liquidity'),volume:total('volume'),flagged:pools.filter(p=>p.signals.length).length,comparable:pools.filter(p=>p.delta!==null).length,falling:pools.filter(p=>p.delta!==null&&p.delta<=-20).length};}

// Compare identical pools with usable reserves on both dates. USD reserve change is not net capital flow.
export function matchedCohort(current,previous){
 const prior=new Map(previous.filter(p=>p.liquidity!=null&&Number.isFinite(p.liquidity)).map(p=>[p.id,p.liquidity]));
 const matched=current.filter(p=>Number.isFinite(p.liquidity)&&prior.has(p.id));
 const old=matched.reduce((s,p)=>s+prior.get(p.id),0), now=matched.reduce((s,p)=>s+p.liquidity,0);
 return {matched:matched.length,currentCount:current.length,priorCount:previous.length,priorLiquidity:matched.length?old:null,currentLiquidity:matched.length?now:null,change:matched.length&&old>0?(now/old-1)*100:null};
}
