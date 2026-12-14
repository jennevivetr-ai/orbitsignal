// A static sensitivity analysis, not a forecast or a trading model.
export function scenario(pools,loss,volumeChange,floor=25000){
 if(!Number.isFinite(floor)||floor<=0)throw new RangeError('Invalid reserve floor');
 if(!Number.isFinite(loss)||loss<0||loss>100||!Number.isFinite(volumeChange)||volumeChange< -100||volumeChange>1000)throw new RangeError('Invalid scenario');
 return pools.filter(p=>Number.isFinite(p.liquidity)&&p.liquidity>=0).map(p=>{
 const reserve=p.liquidity*(1-loss/100), volume=Number.isFinite(p.volume)&&p.volume>=0?p.volume*(1+volumeChange/100):null;
 const ratio=reserve>0&&volume!==null?volume/reserve:null;
 return {id:p.id,name:p.name,before:p.liquidity,after:reserve,ratio,thin:reserve<floor,newThin:p.liquidity>=floor&&reserve<floor,highTurnover:ratio!==null&&ratio>10};
 });
}
