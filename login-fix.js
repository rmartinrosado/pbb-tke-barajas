/* ===== v1055: ENTRAR más robusto =====
   El 30/11 el servidor aceptaba el usuario y la contraseña (inicio de sesión correcto en Supabase) pero la app decía
   «Usuario o contraseña incorrectos»: el error era del propio teléfono al guardar la sesión (almacenamiento local lleno o
   bloqueo de sesión ocupado). Ahora:
   · solo se dice «incorrectos» cuando el servidor rechaza de verdad las credenciales; cualquier otro fallo se muestra tal cual;
   · si falla al guardar, se libera el almacenamiento local que la app puede volver a generar (copias del panel, cachés) y se reintenta;
   · el correo escrito no se borra al fallar. ===== */
(function(){"use strict";
/* solo lo que la app vuelve a generar sola: miniaturas de planos, copias del panel y el listado de revisiones */
function libera(){let n=0;try{Object.keys(localStorage).forEach(k=>{if(/^(th_|pfSnap|pbb_revcampo)/.test(k)){n+=(localStorage.getItem(k)||"").length;try{localStorage.removeItem(k)}catch(e){}}})}catch(e){}return n}
function cabe(){try{const k="__prueba";localStorage.setItem(k,"x".repeat(200000));localStorage.removeItem(k);return true}catch(e){try{localStorage.removeItem("__prueba")}catch(_){}return false}}
const malas=e=>e&&(e.status===400||/invalid login|invalid_grant|credentials|Email not confirmed/i.test(e.message||""));
/* v1056: en la pantalla de entrada, botón «Reparar y actualizar»: borra la caché y el service worker y recarga la última versión */
window.reparaApp=async function(){try{if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}}catch(e){}
 try{if(navigator.serviceWorker){const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()))}}catch(e){}
 try{sessionStorage.removeItem("pbb_vtry")}catch(e){}location.replace(location.pathname+"?v="+Date.now())};
try{const oL=pantallaLogin;pantallaLogin=function(){const r=oL.apply(this,arguments);try{const c=document.querySelector("#login .card");if(c&&!c.querySelector(".rep")){
 const b=document.createElement("button");b.type="button";b.className="sec rep";b.style.cssText="margin-top:8px;width:100%;font-size:14px";b.textContent="🔄 Reparar y actualizar la app";b.onclick=()=>window.reparaApp();c.appendChild(b)}}catch(e){}return r}}catch(e){}
window.entrar=async function(){const em=(document.getElementById("l_e")||{}).value||"",pw=(document.getElementById("l_p")||{}).value||"";
 if(!em.trim()||!pw){try{pantallaLogin("Escribe el correo y la contraseña")}catch(e){}const i=document.getElementById("l_e");if(i)i.value=em;return}
 const b=document.querySelector("#login button.pri");if(b){b.disabled=true;b.textContent="Entrando…"}
 if(!cabe())libera();
 let r;try{r=await sb.auth.signInWithPassword({email:em.trim(),password:pw})}catch(e){r={error:e}}
 if(r&&r.error&&!malas(r.error)){libera();await new Promise(z=>setTimeout(z,400));try{r=await sb.auth.signInWithPassword({email:em.trim(),password:pw})}catch(e){r={error:e}}}
 if(!r||r.error){const e=r&&r.error;try{pantallaLogin(malas(e)?"Usuario o contraseña incorrectos":"No se pudo entrar: "+((e&&e.message)||"error del teléfono")+". Comprueba la cobertura y vuelve a intentarlo.")}catch(x){}
  const i=document.getElementById("l_e");if(i)i.value=em;return}
 try{iniciar()}catch(e){location.reload()}};
})();
