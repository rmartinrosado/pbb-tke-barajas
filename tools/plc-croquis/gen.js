/* Genera los PDFs del croquis del PLC (rev. J y PBB 507) usando el módulo plc-croquis.js del app. */
global.window={};
const RAIZ=require("path").resolve(__dirname,"../..");
require(RAIZ+"/cableado.js");
require(RAIZ+"/cableado-revj.js");   // correcciones rev. J (igual que carga la PWA)
require(RAIZ+"/cableado-fix.js");    // correcciones borna a borna
require(RAIZ+"/cableado507.js");
require(RAIZ+"/comp-importar-datos.js");
require(RAIZ+"/plc-croquis.js");
const fs=require("fs");
[["J","croquis_J.html"],["507","croquis_507.html"]].forEach(([v,f])=>{
  fs.writeFileSync(__dirname+"/"+f,window.plcCroqHTML(v,{mode:"pdf"}));
  console.log("escrito",f);
});
