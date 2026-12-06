function bpNormalize(text){return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');}
function bpFilter(catalog,query='',category='',availability=''){
 const q=bpNormalize(query);
 return catalog.filter(r=>(!category||r.category===category)&&(!availability||(availability==='recorded'?(r.available||r.starter):!r.available&&!r.starter))&&(!q||bpNormalize(r.name+' '+r.id+' '+r.ingredients.map(i=>i.name).join(' ')).includes(q)));
}
function bpRequirements(plan,catalog){
 const byId=new Map(catalog.map(r=>[r.id,r])),grouped=new Map();
 for(const line of plan){const r=byId.get(line.id);if(!r||!Number.isInteger(line.count)||line.count<1||line.count>999)throw new Error('Plano o cantidad inválidos');
 for(const i of r.ingredients){const key=JSON.stringify([i.name,i.unit,i.quality,i.catalyst]);if(!Number.isFinite(i.amount)||i.amount<=0)throw new Error('Receta incompleta');let g=grouped.get(key);if(!g){g={name:i.name,unit:i.unit,quality:i.quality,catalyst:i.catalyst,rawAmount:0,for:[]};grouped.set(key,g)}g.rawAmount+=i.amount*line.count;if(!g.for.includes(r.name))g.for.push(r.name);}}
 return [...grouped.values()].sort((a,b)=>a.name.localeCompare(b.name)||a.quality-b.quality||a.unit.localeCompare(b.unit)).map(g=>({...g,amount:g.unit==='SCU'?g.rawAmount/100:g.rawAmount}));
}
function bpValidPlan(plan,catalog){try{return Array.isArray(plan)&&plan.length<=catalog.length&&new Set(plan.map(x=>x.id)).size===plan.length&&(bpRequirements(plan,catalog),true)}catch{return false}}
if(typeof module!=='undefined')module.exports={bpNormalize,bpFilter,bpRequirements,bpValidPlan};
