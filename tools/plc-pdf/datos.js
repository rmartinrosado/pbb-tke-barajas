/* Saca de la PWA los datos del croquis del PLC (PLC de index.html, CABLEADO rev. J, puentes-lista y puentePlanos) → datos.json */
const fs=require("fs"),path=require("path"),R=path.join(__dirname,"..","..");
global.window={};require(R+"/cableado.js");require(R+"/cableado-revj.js");require(R+"/puentes-planos.js");
const h=fs.readFileSync(R+"/index.html","utf8");const i=h.indexOf("const PLC=[");let j=i+10,d=0;
for(;j<h.length;j++){const c=h[j];if(c=="[")d++;else if(c=="]"){d--;if(!d)break}}
const PLC=eval(h.slice(i+10,j+1)).filter(M=>/^[EP]-/.test(M.id));
const cab={};for(const k in window.CABLEADO){const v=window.CABLEADO[k];if(!/^[EP]-A/.test(v.m))continue;const n=(v.n||[]).find(x=>x.v&&x.v[0]&&x.v[0].h);cab[k]={m:v.m,b:v.b,f:v.f,c:v.c,k:v.k,d:v.d,h:n?n.v[0].h:""}}
const t=fs.readFileSync(R+"/puentes-lista.js","utf8");const pl={};
for(const n of ["SOL","V24","UT"]){const a=t.indexOf("const "+n+"=[");const b=t.indexOf("];",a);pl[n]=eval(t.slice(a+("const "+n+"=").length,b+1))}
const pp={};PLC.filter(M=>M.t=="SDI").forEach(M=>{for(let n=1;n<=8;n++){const b=n+".1";pp[M.id+"|"+b]=window.puentePlanos(M.id,b)}});
fs.writeFileSync(path.join(__dirname,"datos.json"),JSON.stringify({PLC,cab,pl,pp}));console.log("datos ok",PLC.length,Object.keys(cab).length);
