/* Emite el HTML de impresión (un módulo por página A4) para rev. J y 507. */
global.window={};
const RAIZ=require("path").resolve(__dirname,"../..");
["cableado.js","cableado-revj.js","cableado-fix.js","cableado507.js","comp-importar-datos.js","plc-croquis.js"].forEach(f=>require(RAIZ+"/"+f));
const fs=require("fs");
[["J","croquis_J_print.html"],["507","croquis_507_print.html"]].forEach(([v,f])=>{
  fs.writeFileSync(__dirname+"/"+f,window.plcCroqHTML(v,{print:true}));
  console.log("escrito",f);
});
