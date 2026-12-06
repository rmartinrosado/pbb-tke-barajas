// node tools/agente/conocimiento.js > /tmp/kb.json · genera los registros de la fuente verificada con la misma función que la app
const R=process.argv[2]||require('path').resolve(__dirname,'../..');
global.window=global;const st=()=>({style:{},setAttribute(){},appendChild(){},addEventListener(){},classList:{add(){},remove(){},toggle(){},contains(){return false}}});
global.document={addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},getElementById(){return null},createElement:st,head:st(),body:st(),documentElement:st()};
global.localStorage={getItem(){return null},setItem(){}};global.MutationObserver=class{observe(){}};global.navigator={};global.location={search:""};
for(const f of ['cableado.js','cableado-revj.js','cableado-fix.js','borneros-st.js','nombres.js','componentes.js','alarmas-rcs.js','magelis-eventos.js']){try{require(R+'/'+f)}catch(e){console.error('aviso',f,e.message)}}
if(!global.COMP_CAMPO&&global.COMP)global.COMP_CAMPO=global.COMP;
const doc=global.document;delete global.document;require(R+'/agente-conocimiento.js');global.document=doc;
const revs=JSON.parse(require('fs').readFileSync(R+'/docs/revisiones-campo.json','utf8'));
process.stdout.write(JSON.stringify(window.pbbConocimientoRegistros(revs)));
