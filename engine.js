function newShip(type='mole') { const spec=SHIPS[type];return {type,lasers:Array.from({length:spec.count},(_,i)=>({on:i===0,head:spec.head,mods:[{id:'none',on:true},{id:'none',on:true},{id:'none',on:true}],custom:null,craftPower:0}))}; }
function headStats(laser){ return {...HEADS.find(h=>h.id===laser.head),...(laser.custom||{})}; }
function laserStats(laser){
 const h=headStats(laser),mods=laser.mods.slice(0,h.slots).map(x=>({...MODULES.find(m=>m.id===x.id),on:x.on})).filter(m=>!m.active||m.on);
 const sum=k=>mods.reduce((n,m)=>n+m[k],0);
 return {power:h.power*(1+(laser.craftPower||0)/100)*Math.max(0,1+sum('power')/100),res:Math.max(0,(1+h.res/100)*(1+sum('res')/100)),inst:Math.max(0,(1+h.inst/100)*(1+sum('inst')/100)),win:Math.max(0,(1+h.win/100)*(1+sum('win')/100)),temporary:mods.filter(m=>m.active).map(m=>m.name)};
}
function calculate(state){
 const {mass,res,inst}=state.rock;
 if(![mass,res,inst].every(Number.isFinite)||mass<=0||res<0||res>100||inst<0)return {invalid:true};
 const g=GADGETS.find(x=>x.id===state.gadget)||GADGETS[0];
 let power=0,rf=1+g.res/100,inf=1+g.inst/100,wf=1+g.win/100,count=0,temporary=[];
 state.ships.forEach(s=>s.lasers.filter(l=>l.on).forEach(l=>{const v=laserStats(l);power+=v.power;rf*=v.res;inf*=v.inst;wf*=v.win;count++;temporary.push(...v.temporary)}));
 const resistance=res/100*rf,required=resistance>=1?Infinity:mass/(1-resistance)/5;
 const capacity=power*5*Math.max(0,1-resistance),ratio=power/required;
 return {power,resistance,instability:inst*inf,window:(wf-1)*100,required,capacity,ratio,count,temporary:[...new Set(temporary)],breaks:count>0&&ratio>=1};
}
function validState(s){
 if(!s||!s.rock||!Array.isArray(s.ships)||s.ships.length<1||s.ships.length>30||!GADGETS.some(g=>g.id===s.gadget))return false;
 if(![s.rock.mass,s.rock.res,s.rock.inst].every(Number.isFinite)||s.rock.mass<=0||s.rock.res<0||s.rock.res>100||s.rock.inst<0)return false;
 return s.ships.every(v=>SHIPS[v.type]&&Array.isArray(v.lasers)&&v.lasers.length===SHIPS[v.type].count&&v.lasers.every(l=>{
 const h=HEADS.find(x=>x.id===l.head);if(!h||h.size!==SHIPS[v.type].size||typeof l.on!=='boolean'||(SHIPS[v.type].locked&&l.head!==SHIPS[v.type].head)||!Array.isArray(l.mods)||l.mods.length!==3||!l.mods.every(m=>MODULES.some(x=>x.id===m.id)&&typeof m.on==='boolean'))return false;
 if(l.craftPower!==undefined&&(!Number.isFinite(l.craftPower)||l.craftPower<0||l.craftPower>40))return false;
 if(!l.custom)return true;return ['power','res','inst','win'].every(k=>Number.isFinite(l.custom[k]))&&l.custom.power>0&&l.custom.res>=-100&&l.custom.inst>=-100&&l.custom.win>=-100;
 }));
}
if(typeof module!=='undefined')module.exports={newShip,headStats,laserStats,calculate,validState};
