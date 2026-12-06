/* Datos visibles en SCitizen, 06-12-2026, tabla 4.10.3-LIVE.13165946.
   Valores básicos; no variantes fabricadas. */
const HEADS = [
 ['arbor2','Arbor MH2',2,2,2900,5,25,-35,40],
 ['helix2','Helix II',2,3,4930,25,-30,0,-40],
 ['hofstede2','Hofstede-S2',2,2,4060,10,-30,10,60],
 ['impact2','Impact II',2,3,4060,25,10,-10,20],
 ['klein2','Klein-S2',2,1,4350,20,-45,35,20],
 ['lancet2','Lancet MH2',2,2,4350,25,0,-10,-60],
 ['arbor1','Arbor MH1',1,1,2340,5,25,-35,40],
 ['helix1','Helix I',1,2,3900,20,-30,0,-40],
 ['hofstede1','Hofstede-S1',1,1,2600,5,-30,10,60],
 ['impact1','Impact I',1,2,2600,20,10,-10,20],
 ['klein1','Klein-S1',1,0,3120,15,-45,35,20],
 ['lancet1','Lancet MH1',1,1,3120,20,0,-10,-60],
 ['pitman','Pitman',1,2,3900,20,25,35,40],
 ['hyun','Cabezal Gatac Hyun',1,2,3150,20,25,35,40]
].map(([id,name,size,slots,power,min,res,inst,win])=>({id,name,size,slots,power,min,res,inst,win}));
const MODULES = [
 ['none','Ninguno',0,0,0,0,0,0],
 ['rieger','Rieger',0,15,0,0,-10,0],['rieger2','Rieger-C2',0,20,0,0,-3,0],['rieger3','Rieger-C3',0,25,0,0,-1,0],
 ['focus','Focus',0,-15,0,0,30,0],['focus2','Focus II',0,-10,0,0,37,0],['focus3','Focus III',0,-5,0,0,40,0],
 ['deluge','Deluge',0,0,-15.5,0,0,0],['overrun','Overrun',0,0,-24.8,0,0,0],
 ['surge','Surge',1,50,-15.5,10,0,15],['lifeline','Lifeline',1,0,-15.5,-20,0,15],
 ['stampede','Stampede',1,35,0,-10,0,30],['brandt','Brandt',1,35,15.5,0,0,60],
 ['clearcut','Clearcut',1,0,0,0,30,30],['optimum','Optimum',1,-15,0,-10,0,60],
 ['rime','Rime',1,-15,-24.8,0,0,20],['forel','Forel',1,0,15.5,0,0,60],['torpid','Torpid',1,0,0,0,0,60],
 ['torrent','Torrent',0,0,0,0,-10,0],['torrent2','Torrent II',0,0,0,0,-3,0],['torrent3','Torrent III',0,0,0,0,-1,0],
 ['fltr','FLTR',0,0,0,0,0,0],['fltrl','FLTR-L',0,0,0,0,0,0],['fltrxl','FLTR-XL',0,0,0,0,0,0],
 ['vaux','Vaux',0,0,0,0,0,0],['vaux2','Vaux-C2',0,0,0,0,0,0],['vaux3','Vaux-C3',0,0,0,0,0,0],
 ['xtr','XTR',0,0,0,0,15,0],['xtrl','XTR-L',0,0,0,0,22,0],['xtrxl','XTR-XL',0,0,0,0,25,0]
].map(([id,name,active,power,res,inst,win,duration])=>({id,name,active:!!active,power,res,inst,win,duration}));
const GADGETS = [
 ['none','Ninguno',0,0,0],['sabir','Sabir',-50,15,50],['boremax','BoreMax',10,-70,0],
 ['optimax','OptiMax',-25,0,-30],['stalwart','Stalwart',0,-35,-30],['waveshift','Waveshift',0,-35,100],['okunis','Okunis',0,0,50]
].map(([id,name,res,inst,win])=>({id,name,res,inst,win}));
const SHIPS = {mole:{name:'Argo MOLE',size:2,count:3,head:'arbor2'},prospector:{name:'MISC Prospector',size:1,count:1,head:'arbor1'},golem:{name:'Drake Golem',size:1,count:1,head:'pitman',locked:true},hyun:{name:'Gatac Hyun',size:1,count:1,head:'hyun',locked:true}};
if(typeof module!=='undefined') module.exports={HEADS,MODULES,GADGETS,SHIPS};
