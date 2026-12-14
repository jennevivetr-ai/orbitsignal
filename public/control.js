// Transparent review controls. No transaction execution, price prediction or trade sizing.
export function evaluateControl(pool, policy, mode){
 const {floor, shock, coverage}=policy;
 if(!Number.isFinite(floor)||floor<=0||!Number.isFinite(shock)||shock<0||shock>100||!Number.isFinite(coverage)||coverage<0||coverage>100)throw new RangeError('Invalid control policy');
 const reserve=Number.isFinite(pool.liquidity)&&pool.liquidity>=0?pool.liquidity:null;
 const stressed=reserve===null?null:reserve*(1-shock/100);
 const headroom=stressed===null?null:stressed-floor;
 const tolerance=reserve===null?null:reserve<floor?0:100*(1-floor/reserve);
 const evidence=Number.isFinite(pool.coverage)?pool.coverage:0;
 const actions=[];let breached=false,unverified=false;
 if(mode!=='live'&&mode!=='demo'){unverified=true;actions.push('Refresh the source snapshot and confirm its timestamp before review.');}
 if(reserve===null){unverified=true;actions.push('Obtain current reserve data before evaluating liquidity.');}
 else if(reserve<floor){breached=true;actions.push('Pause new exposure approvals under this policy. Verify current reserves against the source; require fresh reserves at or above the floor before reopening review.');}
 else if(stressed<floor){breached=true;actions.push('Stress-floor breach: hold new exposure approvals under this policy until reserves meet the calculated stress target, or an authorized reviewer changes the policy with documented justification. Rerun the same scenario.');}
 if(evidence<coverage){unverified=true;actions.push('Resolve missing indicator evidence to meet the configured coverage requirement.');}
 if(pool.turnover!=null&&pool.turnover>10){breached=true;actions.push('Compare recent trades with the DEX and independent market evidence. Check whether liquidity is sufficient for the intended transaction size using a live quote; investigate abnormal turnover before approving exposure. High turnover alone is not manipulation.');}
 if(pool.change!=null&&pool.change<=-25){breached=true;actions.push('Check the price move against historical candles and independent quotes. Keep new exposure review open until price and liquidity conditions are rechecked; document any verified cause.');}
 if(pool.delta!=null&&pool.delta<=-20){breached=true;actions.push('Compare the same pool at both timestamps and inspect on-chain reserve movements. Separate price repricing from liquidity changes before interpreting a decline.');}
 if(!actions.length)actions.push('Maintain monitoring; re-evaluate the same policy after new data arrives.');
 return {id:pool.id,name:pool.name,reserve,stressed,headroom,tolerance,evidence,status:breached?'REVIEW REQUIRED':unverified?'EVIDENCE REQUIRED':'WITHIN POLICY',actions,simulated:mode==='demo'};
}
