const $=id=>document.getElementById(id),fmt=(v,d=0)=>Number.isFinite(v)?v.toLocaleString('es-ES',{maximumFractionDigits:d}):'∞',signed=v=>(v>0?'+':'')+fmt(v,1)+' %';
const KEY='mole-fleet-v1';let state={rock:{mass:8000,res:30,inst:100},gadget:'none',ships:[newShip()]};let suggestions=[];
try{const saved=JSON.parse(localStorage.getItem(KEY));if(validState(saved))state=saved}catch{}
function persist(){try{if(validState(state)){localStorage.setItem(KEY,JSON.stringify(state));$('storage-status').textContent='Guardado automático en este navegador'}}catch{$('storage-status').textContent='Usa Guardar equipo para conservar la configuración'}}
function toast(msg){$('toast').textContent=msg;$('toast').style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').style.display='none',3500)}
function options(items,selected){return items.map(x=>`<option value="${x.id}" ${x.id===selected?'selected':''}>${x.name}${x.active?' · activo':''}</option>`).join('')}
function renderFleet(){
 $('ships').innerHTML=state.ships.map((s,si)=>{
 const spec=SHIPS[s.type],count=s.lasers.filter(l=>l.on).length;
 return `<article class="ship"><div class="ship-top"><div><div class="ship-name">${spec.name} <span class="muted">· ${si+1}</span></div><div class="ship-sub">${count} de ${spec.count} rayos encendidos</div></div><div class="ship-actions"><button data-action="duplicate" data-si="${si}">Duplicar</button><button data-action="remove" data-si="${si}" ${state.ships.length===1?'disabled':''}>Quitar</button></div></div>
 ${spec.count===3?`<div class="presets"><span>Rayos activos</span>${[1,2,3].map(n=>`<button data-action="preset" data-si="${si}" data-n="${n}" aria-pressed="${count===n}">${n} ${n===1?'rayo':'rayos'}</button>`).join('')}</div>`:''}
 ${s.lasers.map((l,li)=>{const h=headStats(l),v=laserStats(l);return `<div class="laser ${l.on?'':'off'}"><div class="laser-header"><strong>${spec.count===3?['Frontal','Lateral 1','Lateral 2'][li]:'Cabezal de minería'}</strong><label class="switch"><input aria-label="Activar rayo ${li+1} de nave ${si+1}" type="checkbox" data-action="laser" data-si="${si}" data-li="${li}" ${l.on?'checked':''}><span>${l.on?'Encendido':'Apagado'}</span></label></div><div class="laser-body"><select aria-label="Cabezal ${li+1} de nave ${si+1}" data-action="head" data-si="${si}" data-li="${li}">${options(HEADS.filter(x=>spec.locked?x.id===spec.head:x.size===spec.size&&!['pitman','hyun'].includes(x.id)),l.head)}</select><div class="craft-power"><label for="craft-${si}-${li}">Potencia extra por crafteo (%) · 0 a 40</label><input id="craft-${si}-${li}" type="number" min="0" max="40" step="any" value="${l.craftPower||0}" data-action="craft" data-si="${si}" data-li="${li}"><p class="hint">0 % = sin mejora. Se aplica a la potencia base antes de los módulos. Si ya has incluido la mejora en una potencia personalizada, deja este valor en 0.</p></div><div class="module-grid">${l.mods.slice(0,h.slots).map((m,mi)=>{const mod=MODULES.find(x=>x.id===m.id);return `<div><label for="mod-${si}-${li}-${mi}">Módulo ${mi+1}</label><select id="mod-${si}-${li}-${mi}" data-action="module" data-si="${si}" data-li="${li}" data-mi="${mi}">${options(MODULES,m.id)}</select>${mod.active?`<label class="active-toggle"><input type="checkbox" data-action="module-on" data-si="${si}" data-li="${li}" data-mi="${mi}" ${m.on?'checked':''}>En uso · ${mod.duration} s</label>`:''}</div>`}).join('')}</div><div class="stats-line"><span>Potencia <b>${fmt(v.power)}</b></span><span>Res. <b>${signed((v.res-1)*100)}</b></span><span>Inest. <b>${signed((v.inst-1)*100)}</b></span><span>Ventana <b>${signed((v.win-1)*100)}</b></span></div>
 <details class="custom" ${l.custom?'open':''}><summary>Ajustar estadísticas del cabezal${l.custom?' · personalizado':''}</summary><p class="hint">Solo valores base del cabezal, sin módulos. Útil para piezas fabricadas.</p><div class="custom-grid">${[['power','Potencia máxima'],['res','Modificador resistencia (%)'],['inst','Modificador inestabilidad (%)'],['win','Modificador ventana (%)']].map(([key,label])=>`<div><label for="custom-${si}-${li}-${key}">${label}</label><input id="custom-${si}-${li}-${key}" type="number" min="${key==='power'?1:-100}" step="any" value="${h[key]}" data-action="custom" data-key="${key}" data-si="${si}" data-li="${li}"></div>`).join('')}</div>${l.custom?`<button class="quiet" data-action="restore-head" data-si="${si}" data-li="${li}">Restaurar valores base</button>`:''}</details></div></div>`}).join('')}</article>`
 }).join('');
 update();
}
function update(){
 const r=calculate(state);persist();$('fleet-count').textContent=`${state.ships.length} ${state.ships.length===1?'nave':'naves'} · ${r.count||0} rayos`;
 const box=$('result');
 if(r.invalid){box.className='result neutral';box.innerHTML='<h2>Revisa los datos</h2><p>Masa mayor que cero, resistencia entre 0 y 100 e inestabilidad mayor o igual a cero.</p>';$('advice').textContent='Completa los tres datos de la roca.';return}
 if(!r.count){box.className='result neutral';box.innerHTML='<h2>No hay rayos activos</h2><p>Enciende al menos un cabezal para evaluar la roca.</p>';$('advice').textContent='Usa los interruptores de tu flota. Un rayo necesita un operador.';return}
 const tight=r.breaks&&r.ratio<1.1;
 box.className='result '+(!r.breaks?'bad':tight?'caution':'');
 box.innerHTML=`<span class="tag">${r.count} ${r.count===1?'RAYO ACTIVO':'RAYOS ACTIVOS'} · ESTIMACIÓN</span><h2>${r.breaks?(tight?'Potencia suficiente, muy justa':'Potencia suficiente'):'Potencia insuficiente'}</h2><p class="subtitle">${r.breaks?`La potencia calculada cubre la roca${tight?' con menos del 10 % de margen':` con un ${fmt((r.ratio-1)*100)} % de margen`}. Falta comprobar el control de la ventana verde.`:`Te falta un ${fmt((1-r.ratio)*100)} % de la potencia necesaria con esta configuración.`}</p><div class="meter"><div style="width:${Math.min(100,r.ratio*100)}%"></div></div><div class="meter-caption"><span>${fmt(r.ratio*100,1)} % de la potencia necesaria</span><span>Objetivo: 100 %</span></div><div class="numbers"><div class="number"><span>TIENES</span><strong>${fmt(r.power)}</strong></div><div class="number"><span>HACE FALTA</span><strong>${fmt(r.required)}</strong></div><div class="number secondary"><span>RESISTENCIA EFECTIVA</span><strong>${fmt(r.resistance*100,1)} %</strong></div><div class="number secondary"><span>INESTABILIDAD EFECTIVA</span><strong>${fmt(r.instability,1)}</strong></div><div class="number secondary"><span>VENTANA · MODIFICADOR TEÓRICO</span><strong>${signed(r.window)}</strong></div><div class="number secondary"><span>MASA DE TU ROCA</span><strong>${fmt(state.rock.mass)} kg</strong></div></div><p class="capacity">Con esta resistencia, masa máxima estimada: <b>${fmt(r.capacity)} kg.</b></p>${r.temporary.length?`<p class="temporary">Incluye ${r.temporary.join(', ')} en uso. El resultado solo vale mientras estén activos; al agotarse, desmarca «En uso».</p>`:''}`;
 buildAdvice(r);
}
function buildAdvice(r){
 suggestions=[];const candidates=[];
 const propose=(s,title,desc)=>{const v=calculate(s);if(v.capacity>r.capacity*1.01||(v.breaks&&v.window>r.window+1))candidates.push({s,title,desc,v})};
 GADGETS.filter(g=>g.id!==state.gadget).forEach(g=>{const s=structuredClone(state);s.gadget=g.id;propose(s,`Gadget: ${g.name}`,'Sustituye el gadget actual; tiene que estar colocado en la roca.')});
 state.ships.forEach((ship,si)=>ship.lasers.forEach((l,li)=>{
 if(!l.on){const s=structuredClone(state);s.ships[si].lasers[li].on=true;propose(s,`Encender rayo ${li+1} · nave ${si+1}`,'Necesitas otro operador disparando sobre la misma roca.');return}
 const slots=headStats(l).slots;
 l.mods.slice(0,slots).forEach((m,mi)=>{MODULES.filter(mod=>!mod.active&&mod.win>0&&mod.id!==m.id).forEach(mod=>{const s=structuredClone(state);s.ships[si].lasers[li].mods[mi]={id:mod.id,on:true};propose(s,mod.name+' · módulo '+(mi+1)+' del rayo '+(li+1)+', nave '+(si+1),'Sustituye '+MODULES.find(x=>x.id===m.id).name+'. Módulo pasivo para ampliar la ventana; comprueba la potencia restante.')})});
 if(SHIPS[ship.type].locked||l.custom)return;
 HEADS.filter(h=>h.size===SHIPS[ship.type].size&&h.id!==l.head&&!['pitman','hyun'].includes(h.id)&&h.slots>=l.mods.filter(m=>m.id!=='none').length).forEach(h=>{const s=structuredClone(state);s.ships[si].lasers[li].head=h.id;s.ships[si].lasers[li].craftPower=0;propose(s,`${h.name} · rayo ${li+1}, nave ${si+1}`,'Mantiene los módulos que caben. Compara también inestabilidad y ventana.')});
 }));
 candidates.sort((a,b)=>Number(b.v.breaks)-Number(a.v.breaks)||(r.breaks?b.v.window-a.v.window:b.v.capacity-a.v.capacity));suggestions=candidates.slice(0,3);
 $('advice').innerHTML=(r.breaks?'<p class="muted">Ya hay potencia suficiente. No necesitas añadir más para alcanzar el umbral. Se priorizan alternativas que amplían la ventana manteniendo potencia suficiente; no garantizan una fractura.</p>':'<p class="muted">Cambios concretos sobre tu equipo actual. Puedes probarlos sin modificar la roca.</p>')+suggestions.map((x,i)=>`<div class="advice"><strong>${x.title}</strong><p>${x.desc}<br>${x.v.breaks?'Alcanza la potencia necesaria':'Todavía no alcanza'} · máximo ${fmt(x.v.capacity)} kg · inest. ${fmt(x.v.instability,1)} · ventana ${signed(x.v.window)} (${fmt((1+x.v.window/100)/(1+r.window/100),2)} × la actual).</p><button data-suggestion="${i}">Probar este cambio</button></div>`).join('')+(!suggestions.length?'<p class="muted">Prueba otros módulos o añade una nave con operador. Para reducir la inestabilidad, compara BoreMax o Stalwart, teniendo en cuenta sus otros efectos.</p>':'');
}
function render(){['mass','res','inst'].forEach(k=>$(k).value=state.rock[k]);$('gadget').innerHTML=options(GADGETS,state.gadget);renderFleet()}
$('ships').addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;const si=+b.dataset.si,li=+b.dataset.li;
 if(b.dataset.action==='duplicate'){if(state.ships.length>=30)return toast('Máximo de 30 naves por configuración.');state.ships.splice(si+1,0,structuredClone(state.ships[si]))}
 if(b.dataset.action==='remove'&&state.ships.length>1)state.ships.splice(si,1);
 if(b.dataset.action==='preset')state.ships[si].lasers.forEach((l,i)=>l.on=i<+b.dataset.n);
 if(b.dataset.action==='restore-head')state.ships[si].lasers[li].custom=null;
 renderFleet();
});
$('ships').addEventListener('change',e=>{const el=e.target,{action,si,li,mi,key}=el.dataset;if(!action)return;const l=state.ships[+si].lasers[+li];
 if(action==='craft'){const n=el.valueAsNumber;if(!Number.isFinite(n)||n<0||n>40){toast('La mejora de crafteo debe estar entre 0 y 40 %.');renderFleet();return}l.craftPower=n}
 if(action==='laser')l.on=el.checked;
 if(action==='head'){l.head=el.value;l.custom=null;l.craftPower=0;const slots=headStats(l).slots;l.mods=l.mods.map((m,i)=>i<slots?m:{id:'none',on:true})}
 if(action==='module')l.mods[+mi]={id:el.value,on:true};
 if(action==='module-on')l.mods[+mi].on=el.checked;
 if(action==='custom'){const n=el.valueAsNumber;if(!Number.isFinite(n)||(key==='power'?n<=0:n< -100)){toast('Introduce un valor válido.');renderFleet();return}const h=headStats(l);l.custom={power:h.power,res:h.res,inst:h.inst,win:h.win,[key]:n}}
 renderFleet();
});
['mass','res','inst'].forEach(k=>$(k).addEventListener('input',()=>{state.rock[k]=$(k).valueAsNumber;update()}));
$('gadget').addEventListener('change',()=>{state.gadget=$('gadget').value;update()});
$('add').addEventListener('click',()=>{if(state.ships.length>=30)return toast('Máximo de 30 naves por configuración.');state.ships.push(newShip($('add-type').value));renderFleet();toast('Nave añadida con un rayo activo.')});
$('advice').addEventListener('click',e=>{const b=e.target.closest('[data-suggestion]');if(!b)return;state=suggestions[+b.dataset.suggestion].s;render();toast('Cambio aplicado a la simulación.')});
$('save').addEventListener('click',()=>{if(!validState(state))return toast('Corrige los datos antes de guardar.');const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mi-flota-minera.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('Equipo exportado. Puedes cargarlo en otro navegador.')});
$('load').addEventListener('click',()=>$('file').click());$('file').addEventListener('change',async()=>{const f=$('file').files[0];if(!f)return;try{if(f.size>1000000)throw Error();const loaded=JSON.parse(await f.text());if(!validState(loaded))throw Error();state=loaded;render();toast('Equipo cargado.')}catch{toast('El archivo no contiene una configuración válida de esta calculadora.')}finally{$('file').value=''}});
$('reset').addEventListener('click',()=>{if(confirm('¿Restablecer la roca y dejar una MOLE con un rayo?')){state={rock:{mass:8000,res:30,inst:100},gadget:'none',ships:[newShip()]};render()}});
render();
