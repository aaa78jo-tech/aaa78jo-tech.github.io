/* ===== v9.6 layer (ES5): step-by-step learning.
   (1) Home card + tile for the learning path (lessons live in the lazy module mod_learn.js -> window.__openLearn).
   (2) Guided tour of the calculator (coach marks): offered once the first time the calculator is open, and from lesson 10.
   (3) "Back to the lesson" pill after a lesson opens a tool.
   Hardware back: .lnov is in app.html's overlay list; window.__lnBack closes the tour first, then the module sub-view. ===== */
(function(){
"use strict";
if(window.__x96Init)return;window.__x96Init=1;
var LANGS=["ar","en","fr","es","zh","hi","pt","nl"];
function L(){var l=document.documentElement.getAttribute("lang")||"en";return LANGS.indexOf(l)>=0?l:"en";}
function M(ar,en,fr,es,zh,hi,pt,nl){return {ar:ar,en:en,fr:fr,es:es,zh:zh,hi:hi,pt:pt,nl:nl};}
function T(o){return (o&&(o[L()]||o.en))||"";}
function F(o,m){var s=T(o);for(var k in m)s=s.split("{"+k+"}").join(String(m[k]));return s;}
function el(t,a,x){var e=document.createElement(t);if(a)for(var k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e;}
function ls(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(_){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(_){}}
function track(n,o){try{var b=window.AndroidBridge;if(b&&b.track)b.track(n,JSON.stringify(o||{}));}catch(_){}}
var TOTAL=24;
var S={
 card:M("🎓 مسار التعلّم","🎓 Learning path","🎓 Parcours d'apprentissage","🎓 Ruta de aprendizaje","🎓 学习路径","🎓 सीखने का रास्ता","🎓 Trilha de aprendizado","🎓 Leerpad"),
 cardSub:M("تعلّم الزراعة المائية خطوة بخطوة: 8 مراحل، دروس قصيرة وأسئلة.","Learn hydroponics step by step: 8 stages, short lessons and quizzes.","Apprenez l'hydroponie pas à pas : 8 étapes, leçons courtes et quiz.","Aprende hidroponía paso a paso: 8 etapas, lecciones cortas y preguntas.","一步步学习水培：8 个阶段，短课程和小测验。","हाइड्रोपोनिक्स कदम-दर-कदम सीखें: 8 चरण, छोटे पाठ और प्रश्न।","Aprenda hidroponia passo a passo: 8 etapas, lições curtas e quiz.","Leer hydrocultuur stap voor stap: 8 fases, korte lessen en vragen."),
 prog:M("{d} من {t} درساً","{d} of {t} lessons","{d} leçons sur {t}","{d} de {t} lecciones","已完成 {d}/{t} 课","{t} में से {d} पाठ","{d} de {t} lições","{d} van {t} lessen"),
 start:M("▶️ ابدأ الدرس الأول","▶️ Start the first lesson","▶️ Commencer la 1re leçon","▶️ Empezar la primera lección","▶️ 开始第一课","▶️ पहला पाठ शुरू करें","▶️ Começar a primeira lição","▶️ Begin de eerste les"),
 cont:M("▶️ تابع: {n}","▶️ Continue: {n}","▶️ Continuer : {n}","▶️ Continuar: {n}","▶️ 继续：{n}","▶️ जारी रखें: {n}","▶️ Continuar: {n}","▶️ Verder: {n}"),
 contPlain:M("▶️ تابع التعلّم","▶️ Continue learning","▶️ Continuer","▶️ Continuar aprendiendo","▶️ 继续学习","▶️ सीखना जारी रखें","▶️ Continuar aprendendo","▶️ Verder leren"),
 doneAll:M("🎓 أكملت المسار كاملاً — أحسنت!","🎓 You finished the whole path — well done!","🎓 Parcours terminé — bravo !","🎓 ¡Completaste toda la ruta!","🎓 你已完成全部学习路径——太棒了！","🎓 आपने पूरा रास्ता पूरा किया — शाबाश!","🎓 Você concluiu a trilha toda — parabéns!","🎓 Je hebt het hele leerpad afgerond — top!"),
 cert:M("🎓 شهادتي","🎓 My certificate","🎓 Mon certificat","🎓 Mi certificado","🎓 我的证书","🎓 मेरा प्रमाणपत्र","🎓 Meu certificado","🎓 Mijn certificaat"),
 review:M("📚 راجع الدروس","📚 Review lessons","📚 Revoir les leçons","📚 Repasar lecciones","📚 复习课程","📚 पाठ दोहराएँ","📚 Revisar lições","📚 Lessen herhalen"),
 tour:M("🧭 جولة في الحاسبة","🧭 Calculator tour","🧭 Visite de la calculatrice","🧭 Recorrido por la calculadora","🧭 计算器导览","🧭 कैलकुलेटर का टूर","🧭 Tour pela calculadora","🧭 Rondleiding calculator"),
 back:M("🎓 عُد إلى الدرس","🎓 Back to the lesson","🎓 Retour à la leçon","🎓 Volver a la lección","🎓 返回课程","🎓 पाठ पर लौटें","🎓 Voltar à lição","🎓 Terug naar de les"),
 inv:M("👋 أول مرة في الحاسبة؟ جولة سريعة (30 ثانية) تريك كل قسم.","👋 First time in the calculator? A quick 30-second tour shows every part.","👋 Première fois ici ? Une visite de 30 s vous montre chaque partie.","👋 ¿Primera vez en la calculadora? Un recorrido de 30 s te muestra cada parte.","👋 第一次使用计算器？30 秒快速导览带你认识每个部分。","👋 कैलकुलेटर पहली बार? 30 सेकंड का टूर हर हिस्सा दिखाएगा।","👋 Primeira vez na calculadora? Um tour de 30 s mostra cada parte.","👋 Voor het eerst in de calculator? Een rondleiding van 30 s laat alles zien."),
 invGo:M("ابدأ الجولة","Start the tour","Commencer","Empezar","开始导览","टूर शुरू करें","Começar","Starten"),
 later:M("لاحقاً","Later","Plus tard","Más tarde","稍后","बाद में","Depois","Later"),
 next:M("التالي ›","Next ›","Suivant ›","Siguiente ›","下一步 ›","आगे ›","Próximo ›","Volgende ›"),
 prev:M("‹ السابق","‹ Back","‹ Précédent","‹ Anterior","‹ 上一步","‹ पीछे","‹ Anterior","‹ Vorige"),
 end:M("إنهاء","Finish","Terminer","Terminar","完成","समाप्त","Concluir","Klaar"),
 skip:M("تخطَّ الجولة","Skip tour","Passer","Saltar","跳过","टूर छोड़ें","Pular","Overslaan"),
 step:M("{i} من {n}","{i} of {n}","{i} / {n}","{i} de {n}","{i}/{n}","{n} में से {i}","{i} de {n}","{i} van {n}"),
 tourDone:M("انتهت الجولة. جرّب «احسب تلقائياً» الآن 👍","Tour finished. Try “Auto-calculate” now 👍","Visite terminée. Essayez « Calcul auto » 👍","Recorrido terminado. Prueba «Calcular automáticamente» 👍","导览结束。现在试试“自动计算”👍","टूर पूरा। अब “स्वतः गणना” आज़माएँ 👍","Tour concluído. Experimente “Calcular automaticamente” 👍","Rondleiding klaar. Probeer nu “Automatisch berekenen” 👍"),
 t1:M("اختر المحصول الذي تزرعه ومرحلة النمو. تحت القائمة تظهر القيم المستهدفة بالـ ppm مع EC وpH.","Pick the crop you grow and its growth stage. Below the list you see the target values in ppm with EC and pH.","Choisissez la culture et son stade. Sous la liste : les valeurs cibles en ppm, avec EC et pH.","Elige el cultivo y su etapa. Debajo verás los valores objetivo en ppm con EC y pH.","选择你种植的作物和生长阶段。列表下方显示目标值（ppm）以及 EC 和 pH。","अपनी फ़सल और उसकी अवस्था चुनें। नीचे लक्ष्य मान ppm में, EC और pH के साथ दिखते हैं।","Escolha a cultura e a fase. Abaixo aparecem as metas em ppm, com EC e pH.","Kies je gewas en groeifase. Daaronder staan de doelwaarden in ppm met EC en pH."),
 t2:M("«أفضل خلطة لأسمدتي» يختار الهدف الأنسب لما تملكه، و«احسب تلقائياً» يجد الجرعات فوراً.","“Best mix for my fertilizers” picks the target that suits what you own, and “Auto-calculate” finds the doses instantly.","« Meilleur mélange pour mes engrais » choisit la cible adaptée, et « Calcul auto » trouve les doses.","«Mejor mezcla para mis fertilizantes» elige el objetivo adecuado y «Calcular» halla las dosis al instante.","“最适合我的肥料”会选出最合适的目标，“自动计算”立即算出用量。","“मेरे उर्वरकों के लिए सबसे अच्छा मिश्रण” सही लक्ष्य चुनता है, और “स्वतः गणना” तुरंत मात्राएँ निकालता है।","“Melhor mistura para meus fertilizantes” escolhe a meta ideal e “Calcular” encontra as doses na hora.","“Beste mengsel voor mijn meststoffen” kiest het passende doel en “Automatisch berekenen” vindt meteen de doseringen."),
 t3:M("أدخل تحليل ماء الصنبور أو البئر إن كان عندك، فيخصمه التطبيق. اتركه فارغاً لماء RO.","Enter your tap or well water analysis if you have one and the app subtracts it. Leave it empty for RO water.","Saisissez l'analyse de votre eau si vous l'avez ; l'app la déduit. Laissez vide pour l'eau osmosée.","Introduce el análisis de tu agua si lo tienes y la app lo descuenta. Déjalo vacío para agua RO.","如有自来水或井水分析，请填写，应用会自动扣除。RO 水留空即可。","अगर नल या बोरवेल के पानी की जाँच है तो भरें, ऐप उसे घटा देगा। RO पानी के लिए खाली छोड़ें।","Informe a análise da água da torneira ou do poço, se tiver; o app desconta. Deixe vazio para água RO.","Vul je water­analyse in als je die hebt; de app trekt die af. Laat leeg bij RO-water."),
 t4:M("هنا جرعة كل سماد بالغرام لكل لتر. يمكنك تعديلها يدوياً، و↻ يعيد حسابها، و⊘ يستبعد السماد.","Here is each fertilizer's dose in grams per litre. You can edit it, ↻ recalculates and ⊘ leaves the fertilizer out.","Ici la dose de chaque engrais en g/L. Modifiable ; ↻ recalcule, ⊘ exclut l'engrais.","Aquí la dosis de cada fertilizante en g/L. Puedes editarla; ↻ recalcula y ⊘ lo excluye.","这里是每种肥料的用量（克/升）。可手动修改，↻ 重新计算，⊘ 排除该肥料。","यहाँ हर उर्वरक की मात्रा ग्राम/लीटर में है। बदल सकते हैं; ↻ दोबारा गणना, ⊘ उर्वरक हटाता है।","Aqui está a dose de cada fertilizante em g/L. Pode editar; ↻ recalcula e ⊘ exclui o fertilizante.","Hier staat de dosering per meststof in g/L. Aanpasbaar; ↻ herberekent, ⊘ sluit de meststof uit."),
 t5:M("النتيجة الفعلية مقارنةً بالمستهدف: ✓ مطابق، ↑ أعلى، ↓ أقل.","Actual result versus target: ✓ match, ↑ higher, ↓ lower.","Résultat réel vs cible : ✓ conforme, ↑ plus haut, ↓ plus bas.","Resultado real frente al objetivo: ✓ coincide, ↑ más alto, ↓ más bajo.","实际结果与目标对比：✓ 合适，↑ 偏高，↓ 偏低。","वास्तविक परिणाम बनाम लक्ष्य: ✓ ठीक, ↑ ज़्यादा, ↓ कम।","Resultado real vs meta: ✓ ok, ↑ acima, ↓ abaixo.","Werkelijk resultaat t.o.v. doel: ✓ goed, ↑ hoger, ↓ lager."),
 t6:M("ميزان الشحنة: فرق أقل من 1 ممتاز. البطاقة تحته تشرح السبب، و«حسّن التوازن» يقترح الحل.","Charge balance: a difference under 1 is excellent. The card below explains the cause and “Improve balance” suggests a fix.","Équilibre ionique : un écart < 1 est excellent. La carte dessous explique la cause et propose une solution.","Equilibrio iónico: una diferencia menor que 1 es excelente. La tarjeta de abajo explica la causa y propone una solución.","离子平衡：差值小于 1 为优秀。下方卡片说明原因，“改善平衡”给出方案。","आयन संतुलन: 1 से कम अंतर बढ़िया है। नीचे का कार्ड कारण बताता है और “संतुलन सुधारें” हल सुझाता है।","Equilíbrio iônico: diferença abaixo de 1 é excelente. O cartão abaixo explica a causa e sugere a solução.","Ionenbalans: een verschil onder 1 is uitstekend. De kaart eronder legt de oorzaak uit en stelt een oplossing voor."),
 t7:M("تحضير المركّز: اكتب حجم الخزان ونسبة التركيز (×100)، فتظهر كمية كل سماد بالغرام للخزانين A وB.","Stock preparation: enter the tank volume and concentration (×100) to see the grams of every fertilizer for tanks A and B.","Solution mère : volume du bac et concentration (×100) pour voir les grammes par bac A et B.","Concentrado: indica el volumen del tanque y la concentración (×100) para ver los gramos de los tanques A y B.","母液配制：输入桶容量和浓缩倍数（×100），即可看到 A、B 桶每种肥料的克数。","स्टॉक तैयारी: टंकी का आयतन और सांद्रता (×100) लिखें, A और B के लिए हर उर्वरक के ग्राम दिखेंगे।","Concentrado: informe o volume do tanque e a concentração (×100) para ver os gramas dos tanques A e B.","Stockoplossing: vul bakvolume en concentratie (×100) in voor de grammen per meststof in bak A en B."),
 t8:M("صدّر الخلطة PDF أو نصاً بالكميات لتحضّرها أو تشاركها مع غيرك.","Export the mix as a PDF or text with the amounts to prepare it or share it.","Exportez le mélange en PDF ou texte avec les quantités, pour le préparer ou le partager.","Exporta la mezcla en PDF o texto con las cantidades para prepararla o compartirla.","将配方连同用量导出为 PDF 或文本，便于配制或分享。","मिश्रण को मात्राओं के साथ PDF या टेक्स्ट में निर्यात करें, बनाने या साझा करने के लिए।","Exporte a mistura em PDF ou texto com as quantidades para preparar ou compartilhar.","Exporteer het mengsel als PDF of tekst met hoeveelheden om te maken of te delen.")
};
function prog(){var p=ls("hydro_learn",{});if(!p||typeof p!=="object")p={};if(!p.d)p.d={};return p;}
function doneN(p){var n=0;for(var k in p.d)if(p.d[k])n++;return n;}

/* ---------- home card ---------- */
var CSS=".x96card{background:linear-gradient(135deg,#2FA25E,#1F7A47);color:#fff;border-radius:18px;padding:14px 16px;margin:12px 0;box-shadow:0 4px 16px rgba(30,100,60,.25)}.x96card h3{margin:0 0 4px;font-size:16.5px}.x96card .s{font-size:13px;opacity:.92;line-height:1.55}.x96bar{height:8px;border-radius:8px;background:rgba(255,255,255,.25);margin:10px 0 4px;overflow:hidden}.x96bar i{display:block;height:100%;background:#FFD36A;border-radius:8px}.x96row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.x96b{flex:1 1 auto;border:none;border-radius:12px;padding:10px 12px;font-weight:800;font-size:13.5px;cursor:pointer;background:#fff;color:#1F7A47}.x96b.g{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.45)}"+
 ".x96pill{position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:100003;background:#2FA25E;color:#fff;border:none;border-radius:24px;padding:11px 18px;font-weight:800;font-size:14px;box-shadow:0 6px 20px rgba(0,0,0,.3);cursor:pointer;max-width:90vw}"+
 ".x96t{position:fixed;inset:0;z-index:100004}.x96ring{position:fixed;border-radius:14px;box-shadow:0 0 0 9999px rgba(4,16,12,.66);border:3px solid #FFD36A;transition:all .25s;pointer-events:none}.x96tip{position:fixed;left:12px;right:12px;max-width:440px;margin:0 auto;background:#fff;color:#132520;border-radius:16px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.35);font-size:14.5px;line-height:1.65}[data-theme=\"dark\"] .x96tip{background:#0f2f1f;color:#eaf7f1}.x96tip .n{font-size:12px;font-weight:800;opacity:.6;margin-bottom:4px}.x96tip .r{display:flex;gap:8px;margin-top:10px}.x96tip button{flex:1;border:none;border-radius:11px;padding:10px;font-weight:800;font-size:13.5px;cursor:pointer;background:#2FA25E;color:#fff}.x96tip button.g{background:transparent;border:1px solid #B9CDBB;color:inherit}"+
 ".x96inv{position:fixed;left:12px;right:12px;bottom:96px;max-width:440px;margin:0 auto;z-index:100003;background:#fff;color:#132520;border-radius:16px;padding:12px 14px;box-shadow:0 8px 26px rgba(0,0,0,.3);font-size:14px;line-height:1.6;border:2px solid #2FA25E}[data-theme=\"dark\"] .x96inv{background:#0f2f1f;color:#eaf7f1}.x96inv .r{display:flex;gap:8px;margin-top:8px}.x96inv button{flex:1;border:none;border-radius:11px;padding:9px;font-weight:800;cursor:pointer;background:#2FA25E;color:#fff}.x96inv button.g{background:transparent;border:1px solid #B9CDBB;color:inherit}";
function css(){if(document.getElementById("x96css"))return;var s=el("style",{id:"x96css"});s.textContent=CSS;document.head.appendChild(s);}
function openLearn(o){try{if(window.__openLearn)window.__openLearn(o||{});else if(window.__lazy)window.__lazy("learn",function(){window.__openLearn&&window.__openLearn(o||{});});}catch(_){}}
window.__learnCard=function(){try{css();var p=prog(),n=doneN(p),c=el("div",{"class":"x96card"});
 c.appendChild(el("h3",null,T(S.card)));
 if(n>=TOTAL){c.appendChild(el("div",{"class":"s"},T(S.doneAll)));var r0=el("div",{"class":"x96row"}),bc=el("button",{"class":"x96b"},T(S.cert));bc.addEventListener("click",function(){track("learn_card",{a:"cert"});var f=function(){window.__learnCert&&window.__learnCert();};if(window.__learnCert)f();else if(window.__lazy)window.__lazy("learn",f);});r0.appendChild(bc);var b0=el("button",{"class":"x96b g"},T(S.review));b0.addEventListener("click",function(){track("learn_card",{a:"review"});openLearn({});});r0.appendChild(b0);c.appendChild(r0);return c;}
 c.appendChild(el("div",{"class":"s"},T(S.cardSub)));
 var bar=el("div",{"class":"x96bar"}),i=el("i");i.style.width=Math.round(n/TOTAL*100)+"%";bar.appendChild(i);c.appendChild(bar);
 c.appendChild(el("div",{"class":"s",style:"font-weight:800"},F(S.prog,{d:n,t:TOTAL})));
 var r=el("div",{"class":"x96row"}),nt=p.nt&&p.nt.t?T(p.nt.t):"";
 var b=el("button",{"class":"x96b"},n===0?T(S.start):nt?F(S.cont,{n:nt}):T(S.contPlain));b.addEventListener("click",function(){track("learn_card",{a:"go",n:n});openLearn({next:1});});r.appendChild(b);
 var bt=el("button",{"class":"x96b g"},T(S.tour));bt.addEventListener("click",function(){track("learn_card",{a:"tour"});window.__x96tour(true);});r.appendChild(bt);
 c.appendChild(r);return c;}catch(_){return null;}};

/* ---------- "back to the lesson" pill ---------- */
var pill=null,pillT=null;
function hidePill(){try{if(pill&&pill.parentNode)pill.parentNode.removeChild(pill);}catch(_){}pill=null;clearTimeout(pillT);}
window.__lnReturn=function(id){css();hidePill();pill=el("button",{"class":"x96pill"},T(S.back));pill.addEventListener("click",function(){hidePill();openLearn({lesson:id});});document.body.appendChild(pill);pillT=setTimeout(hidePill,180000);};
window.__lnHidePill=hidePill;

/* ---------- calculator tour ---------- */
function vis(e){if(!e)return false;var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&e.offsetParent!==null;}
function first(sel,test){var a=document.querySelectorAll(sel);for(var i=0;i<a.length;i++){if(vis(a[i])&&(!test||test(a[i])))return a[i];}return null;}
function cardOf(e){return e?(e.closest?e.closest(".card"):e):null;}
var STEPS=[
 {k:"t1",f:function(){return cardOf(first(".wrap .card select"));}},
 {k:"t2",f:function(){return first(".wrap .card button",function(b){return String(b.getAttribute("style")||"").indexOf("linear-gradient")>=0;});}},
 {k:"t3",f:function(){return cardOf(first(".wrap .grid6"));}},
 {k:"t4",f:function(){return cardOf(first(".wrap .frow input.mono"));}},
 {k:"t5",f:function(){return cardOf(first(".wrap .card .scroll table"));}},
 {k:"t6",f:function(){return cardOf(first(".wrap .fulcrum"));}},
 {k:"t7",f:function(){return cardOf(first(".wrap .card .warnbox",function(w){var c=cardOf(w);return c&&c.querySelector("label.f");}));}},
 {k:"t8",f:function(){return first(".wrap .card button.btn.ghost",function(b){return !/\bsm\b/.test(b.className)&&/📤/.test(b.textContent)&&!b.closest(".exdlg");});}}
];
var tourEl=null,ring=null,tip=null,si=0,steps=[],cur=null;
function calcOpen(){if(!(first(".wrap .card select")&&!document.querySelector(".homeov.on")&&!document.querySelector(".lnov.on")))return false;
 /* v11.3: another module (plant doctor, weather, market...) can sit above the calculator; only count it as open when it is the visible screen */
 try{var R=document.getElementById("root"),y=Math.round(innerHeight*0.3),e=document.elementFromPoint(Math.round(innerWidth/2),y);if(R&&e&&!R.contains(e)&&!(tourEl&&tourEl.contains(e)))return false;}catch(_){}return true;}
function endTour(done){try{if(tourEl&&tourEl.parentNode)tourEl.parentNode.removeChild(tourEl);}catch(_){}tourEl=null;cur=null;window.removeEventListener("scroll",place,true);window.removeEventListener("resize",place);
 var f=ls("hydro_tour",{});f.mix=done?2:Math.max(1,+f.mix||0);lsSet("hydro_tour",f);if(done){try{window.__toast&&window.__toast(T(S.tourDone));}catch(_){}}track("tour_end",{done:done?1:0,step:si});}
function place(){if(!tourEl||!cur)return;var r=cur.getBoundingClientRect(),pad=6;ring.style.left=(r.left-pad)+"px";ring.style.top=(r.top-pad)+"px";ring.style.width=(r.width+2*pad)+"px";ring.style.height=(Math.min(r.height,window.innerHeight*.6)+2*pad)+"px";
 var below=r.top+Math.min(r.height,window.innerHeight*.6)+16,th=tip.offsetHeight||150;if(below+th<window.innerHeight-10){tip.style.top=below+"px";tip.style.bottom="";}else if(r.top-th-16>10){tip.style.top=(r.top-th-16)+"px";tip.style.bottom="";}else{tip.style.top="";tip.style.bottom="16px";}}
function show(i){si=i;cur=steps[i];try{cur.scrollIntoView({block:"center",behavior:"smooth"});}catch(_){try{cur.scrollIntoView();}catch(__){}}
 tip.innerHTML="";tip.appendChild(el("div",{"class":"n"},F(S.step,{i:i+1,n:steps.length})));tip.appendChild(el("div",null,T(S[cur.__k])));
 var r=el("div",{"class":"r"});
 if(i>0){var bp=el("button",{"class":"g"},T(S.prev));bp.addEventListener("click",function(){show(i-1);});r.appendChild(bp);}else{var bs=el("button",{"class":"g"},T(S.skip));bs.addEventListener("click",function(){endTour(false);});r.appendChild(bs);}
 var bn=el("button",null,i<steps.length-1?T(S.next):T(S.end));bn.addEventListener("click",function(){if(i<steps.length-1)show(i+1);else endTour(true);});r.appendChild(bn);tip.appendChild(r);
 place();setTimeout(place,350);setTimeout(place,700);}
function startTour(){steps=[];STEPS.forEach(function(s){var e=null;try{e=s.f();}catch(_){}if(e){e.__k=s.k;steps.push(e);}});if(!steps.length)return false;
 css();hideInv();tourEl=el("div",{"class":"x96t",role:"dialog","aria-modal":"true"});ring=el("div",{"class":"x96ring"});tip=el("div",{"class":"x96tip"});tourEl.appendChild(ring);tourEl.appendChild(tip);
 if(L()==="ar")tip.setAttribute("dir","rtl");document.body.appendChild(tourEl);window.addEventListener("scroll",place,true);window.addEventListener("resize",place);track("tour_start",{n:steps.length});show(0);return true;}
window.__x96tour=function(force){if(tourEl)return;if(calcOpen()){startTour();return;}
 try{window.__homeGo?window.__homeGo("mix"):(window.__navTo&&window.__navTo("mix"));}catch(_){}
 var tries=0;(function wait(){tries++;if(calcOpen()){setTimeout(startTour,500);return;}if(tries<20)setTimeout(wait,250);})();};
window.__x96tourOpen=function(){return !!tourEl;};
/* back button: tour first, then the learning module's sub-view */
window.__lnBack=function(){if(tourEl){endTour(false);return true;}if(inv){hideInv();return true;}try{return !!(window.__lnBack2&&window.__lnBack2());}catch(_){return false;}};

/* ---------- one-time invitation when the calculator is first open ---------- */
var inv=null;function hideInv(){try{if(inv&&inv.parentNode)inv.parentNode.removeChild(inv);}catch(_){}inv=null;}
function invite(){css();inv=el("div",{"class":"x96inv"});if(L()==="ar")inv.setAttribute("dir","rtl");inv.appendChild(el("div",null,T(S.inv)));var r=el("div",{"class":"r"});
 var a=el("button",null,T(S.invGo));a.addEventListener("click",function(){hideInv();startTour();});var b=el("button",{"class":"g"},T(S.later));b.addEventListener("click",function(){hideInv();var f=ls("hydro_tour",{});f.later=(+f.later||0)+1;lsSet("hydro_tour",f);track("tour_later",{});});
 r.appendChild(a);r.appendChild(b);inv.appendChild(r);document.body.appendChild(inv);track("tour_invite",{});
 /* v11.3: if the user leaves the calculator, take the invite away and let it come back next time they open it */
 var mine=inv;(function watch(){if(inv!==mine)return;if(!calcOpen()){hideInv();var f=ls("hydro_tour",{});f.shownAt=0;lsSet("hydro_tour",f);return;}setTimeout(watch,700);})();}
var polls=0;(function poll(){polls++;var f=ls("hydro_tour",{});if(f.mix||(+f.later||0)>=2||polls>900)return;
 if(f.shownAt&&Date.now()-f.shownAt<6*36e5){return;}
 if(calcOpen()&&!document.querySelector(".exdlg")&&!document.querySelector(".x94")&&!document.querySelector(".onbov.on")&&!inv&&!tourEl){f.shownAt=Date.now();lsSet("hydro_tour",f);setTimeout(function(){if(calcOpen()&&!tourEl)invite();},1500);return;}
 setTimeout(poll,2000);})();
})();
