function greenAssessment(s,r){
 const factor=Math.max(0,1+r.window/100),a=s.greenReference;
 const sameRock=!!a&&!!a.rock&&['mass','res','inst'].every(k=>a.rock[k]===s.rock[k]);
 const calibrated=sameRock&&Number.isFinite(a.width)&&a.width>0&&a.width<=100&&Number.isFinite(a.factor)&&a.factor>0;
 const raw=calibrated?a.width*factor/a.factor:null;
 const width=raw===null?null:Math.min(100,raw);
 const minimum=Number.isFinite(s.greenMinimum)&&s.greenMinimum>0&&s.greenMinimum<=100?s.greenMinimum:5;
 return {factor,width,raw,minimum,stale:!!a&&!sameRock,below:width!==null&&width<minimum};
}
if(typeof module!=='undefined')module.exports={greenAssessment};
if(typeof document!=='undefined')(()=>{
 const panel=document.createElement('section');panel.className='panel green-controls';
 panel.innerHTML=`<h2>Ventana verde de esta roca</h2><p class="hint">El equipo modifica el ancho, pero masa, resistencia e inestabilidad no bastan aquí para conocer su tamaño real. Puedes comparar el equipo o medir una referencia en el juego.</p><details><summary>Medir la ventana que veo en el juego</summary><p class="hint">Con esta misma configuración y estos rayos y gadgets aplicados a la roca, estima qué porcentaje de toda la barra de energía ocupa el tramo verde. Ejemplo: 6 píxeles verdes de una barra de 200 = 3 %. No introduzcas el porcentaje de potencia del láser.</p><label for="green-observed">Ancho verde observado (% de toda la barra)</label><input id="green-observed" type="number" min="0.01" max="100" step="any" placeholder="Ejemplo: 3"><button id="green-capture">Usar como referencia de esta configuración</button><button id="green-clear" class="quiet">Quitar referencia</button><p class="hint" id="green-reference-status" role="status"></p></details><label for="green-minimum">Ancho mínimo con el que quieres trabajar (%)</label><input id="green-minimum" type="number" min="0.1" max="100" step="any" value="5"><p class="hint">5 % es un aviso inicial ajustable a tu comodidad, no un límite del juego. Una ventana amplia tampoco garantiza control si hay mucha inestabilidad.</p>`;
 $('result').before(panel);
 const previousUpdate=update;
 update=function(){
  previousUpdate();const r=calculate(state);if(r.invalid||!r.count)return;
  const w=greenAssessment(state,r),a=state.greenReference;
  $('green-minimum').value=w.minimum;
  $('green-reference-status').textContent=w.stale?'La roca ha cambiado: mide una nueva referencia.':a&&w.width!==null?'Referencia guardada: '+fmt(a.width,2)+' % de la barra con el equipo de referencia. Se conserva al cambiar tu configuración.':'Sin referencia medida para esta roca.';
  const comparison=w.factor<1?`El equipo reduce el ancho un ${fmt((1-w.factor)*100,1)} % respecto a la roca sin modificadores.`:`El equipo multiplica el ancho original por ${fmt(w.factor,2)}.`;
  let detail=w.width===null?`<strong>Ancho real: sin medir</strong><p>No se puede confirmar si será un hilo o una ventana cómoda. ${comparison}</p>`:`<strong>Ancho estimado: ${fmt(w.width,2)} % de toda la barra</strong><div class="green-width-track" role="img" aria-label="Ancho verde estimado: ${fmt(w.width,2)} por ciento de la barra"><span style="width:${w.width}%"></span></div><p class="hint">Escala de ancho 0–100 %. No representa la posición de la zona verde ni la potencia del láser.</p><p>${w.below?'Por debajo de tu mínimo de '+fmt(w.minimum,1)+' %: margen de control pequeño.':'Supera tu mínimo de '+fmt(w.minimum,1)+' %. Aún debes controlar la inestabilidad.'} ${w.raw>100?'La estimación supera la escala: se dibuja como máximo el 100 %.':''}</p>`;
  const block=document.createElement('div');block.className='green-result';
  block.innerHTML=`<h3>¿Qué margen tengo para controlar?</h3>${detail}<p><b>Ventana del equipo: ${signed(r.window)}</b> · ${fmt(w.factor,3)} × el ancho original.</p><p>Inestabilidad efectiva: <b>${fmt(r.instability,1)}</b>. Cuanto mayor sea, más variará la energía; no es un porcentaje de anchura.</p><p class="hint">Estimación por modificadores: módulos de un rayo se suman; rayos y gadget se multiplican. La referencia solo sirve para esta misma roca. No simula oscilaciones ni garantiza que puedas mantenerte dentro. <a href="https://support.robertsspaceindustries.com/hc/en-us/articles/360007611573-Mining-Basics" target="_blank" rel="noopener">Guía de control de RSI</a>.</p>`;
  $('result').append(block);
  if(r.breaks){$('result').className='result caution';$('result').querySelector('h2').textContent=w.width===null?'Potencia suficiente · control sin comprobar':w.below?'Potencia suficiente · ventana demasiado estrecha para tu mínimo':'Potencia suficiente · revisa el control';}
 };
 $('green-capture').addEventListener('click',()=>{const r=calculate(state),width=$('green-observed').valueAsNumber,factor=1+r.window/100;if(r.invalid||!r.count||!Number.isFinite(width)||width<=0||width>100||factor<=0)return toast('Introduce un ancho entre 0 y 100 %, mayor que cero, y activa los rayos de la medición.');state.greenReference={width,factor,rock:{...state.rock}};update();});
 $('green-clear').addEventListener('click',()=>{delete state.greenReference;update();});
 $('green-minimum').addEventListener('change',()=>{const v=$('green-minimum').valueAsNumber;if(!Number.isFinite(v)||v<=0||v>100){toast('El mínimo debe estar entre 0 y 100 %, mayor que cero.');update();return}state.greenMinimum=v;update();});
 update();
})();
