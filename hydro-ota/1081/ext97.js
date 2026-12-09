/* ===== v9.7 layer (ES5): KnowHow link.
   Hydro is the specialist farming app; KnowHow (com.aaa78jotech.jobs, same developer) teaches the basics of soil farming
   for free plus many other skills. A small home card at the bottom of the home screen opens KnowHow's Play page
   (Play shows «Open» when it is installed); the referrer lets Play Console count the installs that come from Hydro.
   Shown only in the languages KnowHow speaks (ar, en, fr, es). «×» hides it for 30 days. ===== */
(function(){
"use strict";
if(window.__x97Init)return;window.__x97Init=1;
var KH_LANGS=["ar","en","fr","es"];
function L(){return document.documentElement.getAttribute("lang")||"en";}
function el(t,a,x){var e=document.createElement(t);if(a)for(var k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e;}
function ls(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(_){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(_){}}
function track(n,o){try{var b=window.AndroidBridge;if(b&&b.track)b.track(n,JSON.stringify(o||{}));}catch(_){}}
var S={
 t:{ar:"📚 KnowHow — تعلّم الزراعة في التربة وأكثر، مجاناً",en:"📚 KnowHow — learn soil farming and more, free",fr:"📚 KnowHow — l'agriculture en pleine terre et bien plus, gratuit",es:"📚 KnowHow — agricultura en suelo y mucho más, gratis"},
 s:{ar:"من نفس المطوّر: دروس الزراعة كاملة ومجانية (التربة، الري، الآفات، التقويم، الحصاد)، ومهارات أخرى مثل الطبخ والكهرباء واللغات، بدروس خطوة بخطوة واختبارات.",
    en:"From the same developer: complete, free farming lessons (soil, irrigation, pests, calendar, harvest) and other skills like cooking, electrical work and languages — step-by-step lessons with quizzes.",
    fr:"Du même développeur : des leçons d'agriculture complètes et gratuites (sol, irrigation, ravageurs, calendrier, récolte) et d'autres compétences — cuisine, électricité, langues — pas à pas avec quiz.",
    es:"Del mismo desarrollador: lecciones de agricultura completas y gratis (suelo, riego, plagas, calendario, cosecha) y otras habilidades como cocina, electricidad e idiomas, paso a paso con preguntas."},
 b:{ar:"افتح KnowHow",en:"Open KnowHow",fr:"Ouvrir KnowHow",es:"Abrir KnowHow"},
 x:{ar:"إخفاء",en:"Hide",fr:"Masquer",es:"Ocultar"}
};
var CSS=".x97card{background:#fff;color:#132520;border:2px solid #2FA25E;border-radius:18px;padding:13px 15px;margin:12px 0;position:relative}[data-theme=\"dark\"] .x97card{background:#0f2f1f;color:#eaf7f1}"+
 ".x97card h3{margin:0 26px 4px 0;font-size:15.5px}[dir=\"rtl\"] .x97card h3,.x97card[dir=\"rtl\"] h3{margin:0 0 4px 26px}.x97card .s{font-size:13px;line-height:1.6;opacity:.9}"+
 ".x97card .b{display:block;width:100%;margin-top:10px;border:none;border-radius:12px;padding:11px;background:#2FA25E;color:#fff;font-weight:800;font-size:14.5px;cursor:pointer}"+
 ".x97card .x{position:absolute;top:8px;right:10px;border:none;background:transparent;color:inherit;opacity:.55;font-size:18px;cursor:pointer;padding:4px 6px}.x97card[dir=\"rtl\"] .x{right:auto;left:10px}";
function css(){if(document.getElementById("x97css"))return;var s=el("style",{id:"x97css"});s.textContent=CSS;document.head.appendChild(s);}
function hidden(){var h=+ls("hydro_kh_hide",0)||0;return h&&Date.now()-h<30*864e5;}
function openKH(){var ref=encodeURIComponent("utm_source=hydro&utm_medium=app&utm_campaign=home");track("kh_open",{l:L()});
 try{location.href="market://details?id=com.aaa78jotech.jobs&referrer="+ref;}catch(_){}}
function card(){var l=L();if(KH_LANGS.indexOf(l)<0||hidden())return null;css();
 var c=el("div",{"class":"x97card"});if(l==="ar")c.setAttribute("dir","rtl");
 var x=el("button",{"class":"x","aria-label":S.x[l]},"×");x.addEventListener("click",function(){lsSet("hydro_kh_hide",Date.now());track("kh_hide",{});if(c.parentNode)c.parentNode.removeChild(c);});c.appendChild(x);
 c.appendChild(el("h3",null,S.t[l]));c.appendChild(el("div",{"class":"s"},S.s[l]));
 var b=el("button",{"class":"b"},S.b[l]);b.addEventListener("click",openKH);c.appendChild(b);return c;}
/* v11.1: the card now sits at the bottom of the home screen (app.html calls window.__khCard() before the version line). */
window.__khCard=function(){try{return card();}catch(_){return null;}};
})();
