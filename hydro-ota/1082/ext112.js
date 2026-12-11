/* ===== v11.2 layer (ES5): «First minute» — replaces the 5 first-run slides.
   After the language pick: ONE question «What do you grow?» (hydro / soil / greenhouse / home pots), then a crop, then ONE
   result on the spot, offline:
     hydro  -> a ready nutrient mix in grams per 100 L, from the calculator's own solver (window.__fmD.X with the popular
               fertilizers, crop's vegetative target, pure water);
     others -> the crop's basic feeding plan per plant + ideal temperature + days to harvest + a tip (mod_care data).
   No sign-in and no permission request before the result. «Skip» is always visible. Sets hydro_interest so Home puts the
   matching tools first. Funnel events: fm_open -> onboard_answer -> first_result -> fm_return_d1 (+ fm_skip, fm_share).
   app.html calls window.__fmStart(done) from the old onboarding; returning true means this layer took over. ===== */
(function(){
"use strict";
if(window.__x112Init)return;window.__x112Init=1;
var LANGS=["ar","en","fr","es","zh","hi","pt","nl","de","it","ru"];
function L(){return document.documentElement.getAttribute("lang")||"en";}
function M(){var o={};for(var i=0;i<LANGS.length;i++)o[LANGS[i]]=arguments[i];return o;}
function T(o){return o?(o[L()]||o.en):"";}
function el(t,a,x){var e=document.createElement(t);if(a)for(var k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e;}
function ls(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(_){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(_){}}
function track(n,o){try{var b=window.AndroidBridge;if(b&&b.track)b.track(n,JSON.stringify(o||{}));}catch(_){}}
function day(t){var d=new Date(t);return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/86400000);}
var SHARE_URL="https://jotech-hub.aaa78jo.workers.dev/go/hydro-share";
var S={
 q:M("ماذا تزرع؟","What do you grow?","Que cultivez-vous ?","¿Qué cultivas?","你种什么？","आप क्या उगाते हैं?","O que você cultiva?","Wat kweek je?","Was baust du an?","Cosa coltivi?","Что вы выращиваете?"),
 qs:M("اختر، وخلال دقيقة تحصل على أول نتيجة لزرعك.","Pick one and get your first result in under a minute.","Choisissez et obtenez un premier résultat en moins d'une minute.","Elige y obtén tu primer resultado en menos de un minuto.","选择一项，一分钟内得到第一个结果。","एक चुनें और एक मिनट में पहला नतीजा पाएँ।","Escolha e tenha seu primeiro resultado em menos de um minuto.","Kies en krijg binnen een minuut je eerste resultaat.","Wähle aus und erhalte in unter einer Minute dein erstes Ergebnis.","Scegli e ottieni il primo risultato in meno di un minuto.","Выберите — и получите первый результат меньше чем за минуту."),
 hydro:M("زراعة مائية","Hydroponics","Hydroponie","Hidroponía","水培","हाइड्रोपोनिक्स","Hidroponia","Hydrocultuur","Hydrokultur","Idroponica","Гидропоника"),
 soil:M("تربة وأرض مفتوحة","Soil / open field","Pleine terre","Suelo / campo","土壤/露地","मिट्टी / खुला खेत","Solo / campo","Grond / vollegrond","Erde / Freiland","Terra / pieno campo","Почва / открытый грунт"),
 gh:M("بيت بلاستيكي","Greenhouse","Serre","Invernadero","温室大棚","पॉलीहाउस","Estufa","Kas","Gewächshaus","Serra","Теплица"),
 home:M("أزرع في البيت (أصص)","At home (pots)","À la maison (pots)","En casa (macetas)","在家（盆栽）","घर पर (गमले)","Em casa (vasos)","Thuis (potten)","Zu Hause (Töpfe)","In casa (vasi)","Дома (горшки)"),
 crop:M("ماذا تريد أن تزرع؟","Which crop?","Quelle culture ?","¿Qué cultivo?","选择作物","कौन सी फसल?","Qual cultura?","Welk gewas?","Welche Kultur?","Quale coltura?","Какая культура?"),
 skip:M("تخطّي","Skip","Passer","Omitir","跳过","छोड़ें","Pular","Overslaan","Überspringen","Salta","Пропустить"),
 back:M("رجوع","Back","Retour","Atrás","返回","वापस","Voltar","Terug","Zurück","Indietro","Назад"),
 wait:M("جارٍ التحضير…","Preparing…","Préparation…","Preparando…","准备中…","तैयार हो रहा है…","Preparando…","Even geduld…","Wird vorbereitet…","Preparazione…","Готовим…"),
 mixT:M("🧪 خلطتك الجاهزة لـ 100 لتر","🧪 Your ready mix for 100 L","🧪 Votre mélange prêt pour 100 L","🧪 Tu mezcla lista para 100 L","🧪 100 升现成配方","🧪 100 लीटर के लिए तैयार मिश्रण","🧪 Sua mistura pronta para 100 L","🧪 Je kant-en-klare mix voor 100 L","🧪 Deine fertige Mischung für 100 L","🧪 La tua miscela pronta per 100 L","🧪 Готовый раствор на 100 л"),
 mixN:M("لمرحلة النمو الخضري وبماء نقي (RO أو مقطّر). ذوّب كل سماد وحده، ولا تخلط نترات الكالسيوم (خزان A) مع السلفات والفوسفات (خزان B) وهي مركّزة.","For the vegetative stage with pure water (RO or distilled). Dissolve each fertilizer on its own; never mix calcium nitrate (tank A) with sulfates or phosphates (tank B) while concentrated.","Pour le stade végétatif avec de l'eau pure (osmose ou distillée). Dissolvez chaque engrais séparément ; ne mélangez jamais le nitrate de calcium (bac A) avec sulfates ou phosphates (bac B) concentrés.","Para la etapa vegetativa con agua pura (ósmosis o destilada). Disuelve cada fertilizante por separado; no mezcles nitrato de calcio (tanque A) con sulfatos o fosfatos (tanque B) concentrados.","适用于营养生长期和纯净水（反渗透或蒸馏）。每种肥料分别溶解；浓缩时切勿将硝酸钙（A 罐）与硫酸盐或磷酸盐（B 罐）混合。","वानस्पतिक अवस्था और शुद्ध पानी (RO या आसुत) के लिए। हर उर्वरक अलग घोलें; गाढ़े रूप में कैल्शियम नाइट्रेट (टैंक A) को सल्फेट या फॉस्फेट (टैंक B) से न मिलाएँ।","Para a fase vegetativa com água pura (osmose ou destilada). Dissolva cada fertilizante separadamente; nunca misture nitrato de cálcio (tanque A) com sulfatos ou fosfatos (tanque B) concentrados.","Voor de groeifase met zuiver water (RO of gedestilleerd). Los elke meststof apart op; meng calciumnitraat (bak A) nooit geconcentreerd met sulfaten of fosfaten (bak B).","Für die Wachstumsphase mit reinem Wasser (Osmose oder destilliert). Jeden Dünger einzeln lösen; Calciumnitrat (Tank A) nie konzentriert mit Sulfaten oder Phosphaten (Tank B) mischen.","Per la fase vegetativa con acqua pura (osmosi o distillata). Sciogli ogni fertilizzante separatamente; non mescolare mai il nitrato di calcio (vasca A) con solfati o fosfati (vasca B) concentrati.","Для фазы вегетации на чистой воде (осмос или дистиллят). Растворяйте каждое удобрение отдельно; не смешивайте кальциевую селитру (бак A) с сульфатами или фосфатами (бак B) в концентрате."),
 tank:M("خزان","tank","bac","tanque","罐","टैंक","tanque","bak","Tank","vasca","бак"),
 openCalc:M("🧪 افتحها في الحاسبة وأضف تحليل مائك","🧪 Open in the calculator and add your water test","🧪 Ouvrir dans le calculateur et ajouter votre eau","🧪 Abrir en la calculadora y añadir tu agua","🧪 在计算器中打开并添加水质","🧪 कैलकुलेटर में खोलें और अपना पानी जोड़ें","🧪 Abrir na calculadora e adicionar sua água","🧪 Openen in de calculator en je water toevoegen","🧪 Im Rechner öffnen und Wasserwerte ergänzen","🧪 Apri nel calcolatore e aggiungi la tua acqua","🧪 Открыть в калькуляторе и добавить анализ воды"),
 planSub:M("خطة التسميد الأساسية لكل نبتة","Basic feeding plan per plant","Plan de fertilisation de base par plante","Plan básico de abonado por planta","每株基础施肥计划","प्रति पौधा बुनियादी खाद योजना","Plano básico de adubação por planta","Basis-bemestingsplan per plant","Grund-Düngeplan pro Pflanze","Piano base di concimazione per pianta","Базовый план подкормки на растение"),
 atPlant:M("عند الزراعة","At planting","À la plantation","Al plantar","定植时","रोपण पर","No plantio","Bij planten","Beim Pflanzen","All'impianto","При посадке"),
 compost:M("كمبوست أو سماد عضوي","Compost or manure","Compost ou fumier","Compost o estiércol","堆肥或有机肥","कम्पोस्ट या गोबर","Composto ou esterco","Compost of mest","Kompost oder Mist","Compost o letame","Компост или навоз"),
 npk:M("NPK متوازن 15-15-15","Balanced NPK 15-15-15","NPK équilibré 15-15-15","NPK equilibrado 15-15-15","平衡 NPK 15-15-15","संतुलित NPK 15-15-15","NPK equilibrado 15-15-15","Gebalanceerde NPK 15-15-15","Ausgewogener NPK 15-15-15","NPK bilanciato 15-15-15","Сбалансированный NPK 15-15-15"),
 side:M("بعد 3 و6 أسابيع: يوريا","After 3 and 6 weeks: urea","Après 3 et 6 semaines : urée","A las 3 y 6 semanas: urea","第 3 和第 6 周：尿素","3 और 6 हफ़्ते बाद: यूरिया","Após 3 e 6 semanas: ureia","Na 3 en 6 weken: ureum","Nach 3 und 6 Wochen: Harnstoff","Dopo 3 e 6 settimane: urea","Через 3 и 6 недель: мочевина"),
 kf:M("عند الإثمار: سلفات البوتاسيوم","At fruiting: potassium sulfate","À la fructification : sulfate de potassium","En fructificación: sulfato potásico","结果期：硫酸钾","फलन पर: पोटैशियम सल्फेट","Na frutificação: sulfato de potássio","Bij vruchtzetting: kaliumsulfaat","Bei Fruchtansatz: Kaliumsulfat","In fruttificazione: solfato di potassio","При плодоношении: сульфат калия"),
 temp:M("حرارة النهار المثالية","Ideal day temperature","Température de jour idéale","Temperatura diurna ideal","理想白天温度","आदर्श दिन का तापमान","Temperatura diurna ideal","Ideale dagtemperatuur","Ideale Tagestemperatur","Temperatura diurna ideale","Идеальная дневная температура"),
 harv:M("أيام حتى الحصاد","Days to harvest","Jours jusqu'à la récolte","Días hasta la cosecha","收获天数","कटाई तक दिन","Dias até a colheita","Dagen tot oogst","Tage bis zur Ernte","Giorni al raccolto","Дней до урожая"),
 pot:M("حجم الأصيص المناسب","Suitable pot size","Taille de pot conseillée","Tamaño de maceta adecuado","合适的盆容量","उपयुक्त गमले का आकार","Tamanho de vaso adequado","Geschikte potmaat","Passende Topfgröße","Vaso adatto","Подходящий объём горшка"),
 tip:M("💡 نصيحة","💡 Tip","💡 Astuce","💡 Consejo","💡 提示","💡 सुझाव","💡 Dica","💡 Tip","💡 Tipp","💡 Consiglio","💡 Совет"),
 guide:M("📖 الدليل الكامل: ري وآفات ونصائح","📖 Full guide: watering, pests & tips","📖 Guide complet : arrosage, ravageurs, conseils","📖 Guía completa: riego, plagas y consejos","📖 完整指南：灌溉、病虫害与建议","📖 पूरी गाइड: सिंचाई, कीट व सुझाव","📖 Guia completo: rega, pragas e dicas","📖 Volledige gids: water, plagen & tips","📖 Komplette Anleitung: Gießen, Schädlinge, Tipps","📖 Guida completa: irrigazione, parassiti e consigli","📖 Полное руководство: полив, вредители, советы"),
 share:M("📤 شارك","📤 Share","📤 Partager","📤 Compartir","📤 分享","📤 साझा करें","📤 Compartilhar","📤 Delen","📤 Teilen","📤 Condividi","📤 Поделиться"),
 start:M("✅ ابدأ استخدام التطبيق","✅ Start using the app","✅ Commencer","✅ Empezar","✅ 开始使用","✅ शुरू करें","✅ Começar","✅ Beginnen","✅ Loslegen","✅ Inizia","✅ Начать"),
 getApp:M("التطبيق مجاني:","Free app:","Appli gratuite :","App gratis:","免费应用：","मुफ़्त ऐप:","App grátis:","Gratis app:","Kostenlose App:","App gratuita:","Бесплатное приложение:"),
 fail:M("تعذّر تجهيز النتيجة الآن.","Couldn't prepare the result right now.","Impossible de préparer le résultat.","No se pudo preparar el resultado.","暂时无法生成结果。","अभी नतीजा तैयार नहीं हो सका।","Não foi possível preparar o resultado.","Het resultaat kon nu niet worden gemaakt.","Das Ergebnis konnte gerade nicht erstellt werden.","Impossibile preparare il risultato ora.","Не удалось подготовить результат."),
 g:M("غ","g","g","g","g","ग्रा.","g","g","g","g","г"),kg:M("كغ","kg","kg","kg","kg","किग्रा","kg","kg","kg","kg","кг"),lt:M("لتر","L","L","L","升","ली.","L","L","L","L","л"),
 per100:M("لكل 100 لتر","per 100 L","pour 100 L","por 100 L","每 100 升","प्रति 100 ली.","por 100 L","per 100 L","pro 100 L","per 100 L","на 100 л")
};
/* crops per answer: hydro uses the calculator's crop table (English key), the others use mod_care ids */
var HYDRO=[["Lettuce","🥬"],["Tomato","🍅"],["Cucumber","🥒"],["Strawberry","🍓"],["Sweet pepper","🫑"],["Herbs","🌿"]];
var CARE={soil:["tomato","potato","onion","zucchini","watermelon","beans"],gh:["tomato","cucumber","pepper","strawberry","eggplant","zucchini"],home:["mint","basil","tomato","pepper","strawberry","lettuce"]};
var INTEREST={hydro:"hydro",soil:"soil",gh:"soil",home:"soil"};
var CSS=".onbov.fmov.on{justify-content:flex-start;align-items:center}.fmbox{margin:auto 0;width:100%;display:flex;justify-content:center;padding:12px 0 24px}.fmw{max-width:520px;width:100%;padding:22px 20px 26px;text-align:center;box-sizing:border-box}.fmw .ic{font-size:54px;margin-bottom:8px}.fmw h2{font-size:22px;margin:0 0 8px}.fmw .sub{font-size:14.5px;line-height:1.6;opacity:.92;margin:0 0 16px}"+
 ".fmopts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}.fmopt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:96px;padding:12px 8px;border-radius:16px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12);color:#fff;font-weight:800;font-size:15px;line-height:1.35;cursor:pointer}.fmopt b{font-size:34px;line-height:1}"+
 ".fmcard{background:#fff;color:#132520;border-radius:18px;padding:14px 15px;margin:0 0 12px;text-align:start;box-shadow:0 6px 22px rgba(0,0,0,.18)}.fmcard h3{margin:0 0 6px;font-size:17px}.fmrow{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #DCE8DC;font-size:14px;line-height:1.45}.fmrow:last-of-type{border-bottom:none}.fmrow .v{font-weight:900;white-space:nowrap;direction:ltr;unicode-bidi:isolate;color:#14532D}.fmrow .n small{display:block;opacity:.65;font-size:12px;direction:ltr;text-align:start;unicode-bidi:isolate}"+
 ".fmsec{font-weight:800;font-size:13px;color:#1E7A45;margin:10px 0 2px}.fmnote{font-size:12.5px;line-height:1.6;color:#4A5F55;margin-top:8px}.fmtip{background:#F1F8EE;border-radius:12px;padding:9px 11px;font-size:13px;line-height:1.6;margin-top:10px}"+
 ".fmbtn{width:100%;padding:13px;border:none;border-radius:14px;background:#fff;color:#0E4D2A;font-weight:900;font-size:15.5px;cursor:pointer;margin-top:8px}.fmbtn.g{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.45)}.fmbtn.y{background:#FDE68A;color:#3F2D00}"+
 ".fmlinks{display:flex;justify-content:space-between;gap:10px;margin-top:6px}.fmlink{flex:1;background:none;border:none;color:#fff;opacity:.85;font-weight:700;font-size:14px;padding:10px 4px;cursor:pointer;text-decoration:underline}";
function css(){if(document.getElementById("fmcss"))return;var s=el("style",{id:"fmcss"});s.textContent=CSS;document.head.appendChild(s);}
function XL(t){try{return window.__xlate?window.__xlate(t):t;}catch(_){return t;}}
function fd(v){v=+v||0;return v>=100?String(Math.round(v)):v>=10?String(Math.round(v*10)/10):v>=1?v.toFixed(1):v.toFixed(2);}
var ov=null,box=null,step=0,ans="",crop=null,done=null,t0=0,lastShare="";
function close(how){if(!ov)return;try{done&&done();}catch(_){}lsSet("hydro_onb",true);lsSet("hydro_onb2",true);var o=ov;ov=null;o.classList.remove("on");setTimeout(function(){try{o.parentNode.removeChild(o);}catch(_){}},300);
 try{window.__goHome&&window.__goHome();}catch(_){}if(how)setTimeout(how,120);}
function skip(){track("fm_skip",{step:step,a:ans});close();}
function links(withBack){var r=el("div",{"class":"fmlinks"});if(withBack){var b=el("button",{"class":"fmlink",type:"button"},T(S.back));b.addEventListener("click",function(){goBack();});r.appendChild(b);}
 var s=el("button",{"class":"fmlink",type:"button"},T(S.skip));s.addEventListener("click",skip);r.appendChild(s);return r;}
function frame(){box.innerHTML="";var w=el("div",{"class":"fmw"});box.appendChild(w);return w;}
function goBack(){if(step===2){step=1;drawCrops();}else if(step===1){step=0;drawAsk();}}
window.__fmBack=function(){if(!ov)return false;goBack();return true;};
function drawAsk(){step=0;var w=frame();w.appendChild(el("div",{"class":"ic","aria-hidden":"true"},"🌱"));w.appendChild(el("h2",null,T(S.q)));w.appendChild(el("p",{"class":"sub"},T(S.qs)));
 var g=el("div",{"class":"fmopts"});[["hydro","💧"],["soil","🌾"],["gh","🏡"],["home","🪴"]].forEach(function(o){var b=el("button",{"class":"fmopt",type:"button"});b.appendChild(el("b",{"aria-hidden":"true"},o[1]));b.appendChild(el("span",null,T(S[o[0]])));
  b.addEventListener("click",function(){ans=o[0];try{localStorage.setItem("hydro_interest",INTEREST[ans]);}catch(_){}lsSet("hydro_fm_a",ans);if(!ls("hydro_fm_t",0))lsSet("hydro_fm_t",Date.now());track("onboard_answer",{v:ans,l:L()});step=1;drawCrops();});g.appendChild(b);});
 w.appendChild(g);w.appendChild(links(false));}
function careCrop(id){var d=window.__careData;if(!d||!d.CROPS)return null;for(var i=0;i<d.CROPS.length;i++)if(d.CROPS[i].id===id)return d.CROPS[i];return null;}
function hydroCrop(en){var d=window.__fmD;if(!d||!d.crops)return null;for(var i=0;i<d.crops.length;i++){var c=d.crops[i];if(c&&c.key&&c.key.en===en&&!c.custom)return c;}return null;}
function chip(icon,label,fn){var b=el("button",{"class":"fmopt",type:"button",style:"min-height:84px"});b.appendChild(el("b",{"aria-hidden":"true"},icon));b.appendChild(el("span",null,label));b.addEventListener("click",fn);return b;}
function drawCrops(){step=1;var w=frame();w.appendChild(el("div",{"class":"ic","aria-hidden":"true"},ans==="hydro"?"💧":ans==="soil"?"🌾":ans==="gh"?"🏡":"🪴"));w.appendChild(el("h2",null,T(S.crop)));
 var g=el("div",{"class":"fmopts"});w.appendChild(g);
 if(ans==="hydro"){HYDRO.forEach(function(h){var c=hydroCrop(h[0]);var nm=c?(c.key[L()]||c.key.en):h[0];g.appendChild(chip(h[1],nm,function(){crop={k:"hydro",id:h[0]};result();}));});}
 else{var wait=el("p",{"class":"sub"},T(S.wait));w.insertBefore(wait,g);
  var fill=function(){try{wait.parentNode&&wait.parentNode.removeChild(wait);}catch(_){}if(!ov||step!==1)return;CARE[ans].forEach(function(id){var c=careCrop(id);if(!c)return;g.appendChild(chip(c.icon||"🌱",T(c.name),function(){crop={k:"care",id:id};result();}));});if(!g.children.length)g.appendChild(el("p",{"class":"sub"},T(S.fail)));};
  if(window.__careData)fill();else if(window.__lazy)window.__lazy("care",fill);else fill();}
 w.appendChild(links(true));}
function row(card,name,val,small){var r=el("div",{"class":"fmrow"});var n=el("div",{"class":"n"},name);if(small)n.appendChild(el("small",null,small));r.appendChild(n);r.appendChild(el("div",{"class":"v"},val));card.appendChild(r);}
function buttons(w,primary){var sh=el("button",{"class":"fmbtn y",type:"button"},T(S.share));sh.addEventListener("click",share);w.appendChild(sh);
 if(primary){var p=el("button",{"class":"fmbtn",type:"button"},primary[0]);p.addEventListener("click",primary[1]);w.appendChild(p);}
 var st=el("button",{"class":"fmbtn g",type:"button"},T(S.start));st.addEventListener("click",function(){track("fm_start",{a:ans});close();});w.appendChild(st);}
function share(){var txt=lastShare+"\n\n"+T(S.getApp)+" "+SHARE_URL;track("fm_share",{a:ans,c:crop&&crop.id});
 try{var b=window.AndroidBridge;if(b&&b.shareText){b.shareText(txt);return;}}catch(_){}
 try{if(navigator.share){navigator.share({text:txt});return;}}catch(_){}try{navigator.clipboard&&navigator.clipboard.writeText(txt);}catch(_){}}
function result(){step=2;var w=frame();var ok=crop.k==="hydro"?hydroResult(w):careResult(w);
 track("first_result",{a:ans,c:crop.id,ok:ok?1:0,s:Math.round((Date.now()-t0)/1000)});
 if(!ok){w.appendChild(el("p",{"class":"sub"},T(S.fail)));buttons(w,null);}
 w.appendChild(links(true));try{ov.scrollTop=0;}catch(_){}}
function hydroResult(w){var d=window.__fmD,c=hydroCrop(crop.id);if(!d||!c||!d.X)return false;var E=c.veg||c.gen,raw=null;try{raw=d.X(E,d.pop,{});}catch(_){raw=null;}if(!raw||!raw.length)return false;
 var card=el("div",{"class":"fmcard"});var nm=XL(c.key[L()]||c.key.en);card.appendChild(el("h3",null,T(S.mixT)));card.appendChild(el("div",{"class":"fmsec"},nm));
 var lines=[T(S.mixT)+" — "+nm],n=0;
 raw.forEach(function(r){var dose=parseFloat(String(r.dose).replace(",","."))||0;if(dose<=0)return;var p=null;for(var i=0;i<d.pop.length;i++)if(d.pop[i].id===r.fid)p=d.pop[i];if(!p)return;
  var name=XL(p.t?(p.t[L()]||p.t.en):p.name),g100=fd(dose*100)+" "+T(S.g);row(card,name,g100,p.formula+" · "+T(S.tank)+" "+(p.tank||"B"));lines.push("• "+name+": "+g100+" ("+T(S.tank)+" "+(p.tank||"B")+")");n++;});
 if(!n)return false;card.appendChild(el("div",{"class":"fmnote"},T(S.mixN)));w.appendChild(card);lastShare=lines.join("\n");
 buttons(w,[T(S.openCalc),function(){track("fm_open_calc",{c:crop.id});close(function(){try{window.__homeGo&&window.__homeGo("mix");}catch(_){}});}]);return true;}
function careResult(w){var c=careCrop(crop.id);if(!c)return false;var card=el("div",{"class":"fmcard"}),nm=XL(T(c.name));
 card.appendChild(el("h3",null,(c.icon||"🌱")+" "+nm));card.appendChild(el("div",{"class":"fmsec"},T(S.planSub)));var lines=[(c.icon||"🌱")+" "+nm+" — "+T(S.planSub)];
 function add(a,b){row(card,a,b);lines.push("• "+a+": "+b);}
 if(ans==="home"&&c.pot)add(T(S.pot),c.pot+" "+T(S.lt));
 if(c.base){add(T(S.atPlant)+" · "+T(S.compost),c.base[0]+" "+T(S.kg));add(T(S.atPlant)+" · "+T(S.npk),c.base[1]+" "+T(S.g));}
 var leg=["beans","peas"].indexOf(c.id)>=0;if(c.side&&!leg)add(T(S.side),c.side+" "+T(S.g));if(c.kf)add(T(S.kf),c.kf+" "+T(S.g));
 if(c.day)add(T(S.temp),c.day[0]+"–"+c.day[1]+" °C");if(c.days)add(T(S.harv),String(c.days));
 if(c.tips&&c.tips[0]){var tp=T(c.tips[0]),own=!!c.tips[0][L()];if(!own){var tx=XL(tp);own=tx!==tp;tp=tx;}if(own)card.appendChild(el("div",{"class":"fmtip"},T(S.tip)+": "+tp));}
 w.appendChild(card);lastShare=lines.join("\n");
 buttons(w,[T(S.guide),function(){track("fm_open_care",{c:c.id});close(function(){try{window.__openCare&&window.__openCare(null,c.id);}catch(_){}});}]);return true;}
window.__fmStart=function(cb){if(ov)return true;if(ls("hydro_onb2",false))return false;done=cb||null;css();t0=Date.now();
 ov=el("div",{"class":"onbov fmov",role:"dialog","aria-modal":"true"});box=el("div",{"class":"fmbox"});ov.appendChild(box);document.body.appendChild(ov);
 window.__onbBack=function(){return window.__fmBack();};
 drawAsk();ov.classList.add("on");track("fm_open",{l:L()});return true;};
/* «returned next day» for the funnel: once, on the first launch of the following local day */
try{var ft=ls("hydro_fm_t",0);if(ft&&!ls("hydro_fm_d1",false)){var dd=day(Date.now())-day(ft);if(dd>=1){lsSet("hydro_fm_d1",true);if(dd===1)track("fm_return_d1",{a:ls("hydro_fm_a","")});else track("fm_return_late",{d:dd});}}}catch(_){}
/* v11.3: bigger tap targets for small chips across modules (audit found 17–29 px buttons; Android asks for ~48 dp, 36 px is the floor here) */
(function(){try{var st=document.createElement("style");st.id="x113tap";st.textContent=".mkch button,.gdchip,.mhchip,.seamini,.agsg button{min-height:36px}.lnsmall button{min-height:36px;padding:6px 10px}"+
 /* home tiles: long words (German, Russian) pushed the 2nd column off-screen */
 ".dtiles{grid-template-columns:repeat(2,minmax(0,1fr))!important}.dtile{min-width:0}.dtile .dlb{min-width:0;overflow-wrap:anywhere;hyphens:auto}"+
 /* calculator doses: show the full fertilizer name (was cut to «Calcium Nitrat…») */
 ".frow .fn{min-width:0}.frow .fn b{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:anywhere;line-height:1.3}"+
 /* calculator: the floating ↩/🏠 buttons covered content while scrolling; shrink them once the page is scrolled */
 ".hometb button{transition:width .15s,height .15s,opacity .15s}.hometb.x113s button{width:40px;height:40px;font-size:18px;opacity:.8}";(document.head||document.documentElement).appendChild(st);}catch(_){}
 try{window.addEventListener("scroll",function(){var t=document.querySelector(".hometb");if(!t)return;var y=(document.scrollingElement||document.documentElement).scrollTop||0;t.classList.toggle("x113s",y>60);},{passive:true});}catch(_){}})();
})();
