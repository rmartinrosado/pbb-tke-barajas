/* Emite los HTML de impresión: "print" (apaisado, un módulo por página) y "compact" (vertical, varios módulos por página), rev. J y 507. */
global.window={};
const RAIZ=require("path").resolve(__dirname,"../..");
["cableado.js","cableado-revj.js","cableado-fix.js","cableado507.js","comp-importar-datos.js","plc-croquis.js"].forEach(f=>require(RAIZ+"/"+f));
const fs=require("fs");
[["J",{print:true},"croquis_J_print.html"],
 ["507",{print:true},"croquis_507_print.html"],
 ["J",{compact:true},"croquis_J_vert.html"],
 ["507",{compact:true},"croquis_507_vert.html"]].forEach(([v,opt,f])=>{
  fs.writeFileSync(__dirname+"/"+f,window.plcCroqHTML(v,opt));
  console.log("escrito",f);
});
