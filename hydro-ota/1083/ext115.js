/* ===== v11.5 layer (ES5): «Smart adjust» card inside the nutrient calculator, placed right after «Source water analysis».
   1) Iron chelate picker: from source-water pH (+ whether the grower acidifies) -> EDTA / DTPA / EDDHA, with the correct
      dose for 2.5 mg/L Fe per 100 L, and a warning if the mix's chelate does not match.
   2) EC by temperature: today's max from the weather cache (hydro_wx) or a manual choice -> recommended EC vs the mix EC.
   3) Tank C (acid): optional bicarbonate (HCO3 mg/L) -> mL of phosphoric 85% or nitric 60% per 100 L, P/N added, rules.
   Inputs are saved in hydro_wq. The card lives outside React state (inserted as a sibling DOM node) and re-inserts itself
   if React re-renders. Marked data-noxl: it carries its own 11 languages. ===== */
(function(){
"use strict";
if(window.__x115Init)return;window.__x115Init=1;
var LANGS=["ar","en","fr","es","zh","hi","pt","nl","de","it","ru"];
function L(){return document.documentElement.getAttribute("lang")||"en";}
function M(){var o={};for(var i=0;i<LANGS.length;i++)o[LANGS[i]]=arguments[i];return o;}
function T(o){return o?(o[L()]||o.en):"";}
function el(t,a,x){var e=document.createElement(t);if(a)for(var k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e;}
function ls(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(_){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(_){}}
function track(n,o){try{var b=window.AndroidBridge;if(b&&b.track)b.track(n,JSON.stringify(o||{}));}catch(_){}}
function num(v){var n=parseFloat(String(v==null?"":v).replace(",","."));return isFinite(n)?n:null;}
function r1(n){return (Math.round(n*10)/10).toString();}
function r2(n){return (Math.round(n*100)/100).toString();}
function fmt(s,o){return s.replace(/\{(\w+)\}/g,function(_,k){return o[k]!=null?o[k]:"";});}

var S={
 title:M("🧠 ضبط ذكي للمحلول","🧠 Smart adjust","🧠 Réglage intelligent","🧠 Ajuste inteligente","🧠 智能调整","🧠 स्मार्ट समायोजन","🧠 Ajuste inteligente","🧠 Slim bijstellen","🧠 Intelligente Anpassung","🧠 Regolazione intelligente","🧠 Умная настройка"),
 sub:M("نوع الحديد، EC حسب الحرارة، وخزان الحمض C — من ماء مصدرك.","Iron type, EC by temperature and acid tank C — from your source water.","Type de fer, EC selon la température et cuve d'acide C — d'après votre eau.","Tipo de hierro, EC según temperatura y tanque de ácido C — según tu agua.","根据水源：铁螯合物类型、按温度调整EC、酸罐C。","आपके पानी से: आयरन का प्रकार, तापमान अनुसार EC और एसिड टैंक C।","Tipo de ferro, EC pela temperatura e tanque de ácido C — a partir da sua água.","IJzertype, EC naar temperatuur en zuurtank C — op basis van je water.","Eisentyp, EC nach Temperatur und Säuretank C — aus deinem Ausgangswasser.","Tipo di ferro, EC secondo la temperatura e serbatoio acido C — dalla tua acqua.","Тип железа, EC по температуре и кислотный бак C — по вашей исходной воде."),
 wph:M("pH الماء","Water pH","pH de l'eau","pH del agua","水 pH","पानी pH","pH da água","pH water","Wasser-pH","pH dell'acqua","pH воды"),
 wec:M("EC الماء","Water EC","EC de l'eau","EC del agua","水 EC","पानी EC","EC da água","EC water","Wasser-EC","EC dell'acqua","EC воды"),
 hco:M("بيكربونات HCO₃ (اختياري)","Bicarbonate HCO₃ (optional)","Bicarbonate HCO₃ (facultatif)","Bicarbonato HCO₃ (opcional)","碳酸氢盐 HCO₃（可选）","बाइकार्बोनेट HCO₃ (वैकल्पिक)","Bicarbonato HCO₃ (opcional)","Bicarbonaat HCO₃ (optioneel)","Hydrogencarbonat HCO₃ (optional)","Bicarbonato HCO₃ (facoltativo)","Гидрокарбонат HCO₃ (необяз.)"),
 acid:M("أضبط pH المحلول بالحمض","I adjust solution pH with acid","J'ajuste le pH avec un acide","Ajusto el pH con ácido","我用酸调节pH","मैं एसिड से pH ठीक करता हूँ","Ajusto o pH com ácido","Ik stel de pH bij met zuur","Ich stelle den pH mit Säure ein","Regolo il pH con acido","Я корректирую pH кислотой"),
 feH:M("🧲 نوع الحديد المناسب","🧲 Right iron chelate","🧲 Bon chélate de fer","🧲 Quelato de hierro adecuado","🧲 合适的铁螯合物","🧲 सही आयरन केलेट","🧲 Quelato de ferro certo","🧲 Juiste ijzerchelaat","🧲 Passendes Eisenchelat","🧲 Chelato di ferro adatto","🧲 Подходящий хелат железа"),
 feWhy:M({EDTA:"الماء/المحلول تحت pH 6.5 — EDTA يكفي وهو الأرخص.",DTPA:"pH بين 6.5 و7.5 أو قد يرتفع — DTPA يبقى ثابتاً حتى نحو 7.5.",EDDHA:"pH فوق 7.5 بلا تحميض — EDDHA وحده يبقى متاحاً حتى pH 9."},
  {EDTA:"Solution stays below pH 6.5 — EDTA is enough and cheapest.",DTPA:"pH 6.5–7.5 or may drift up — DTPA stays available up to about 7.5.",EDDHA:"pH above 7.5 without acid — only EDDHA stays available up to pH 9."},
  {EDTA:"Solution sous pH 6,5 — l'EDTA suffit et coûte le moins.",DTPA:"pH 6,5–7,5 ou qui peut monter — le DTPA reste disponible jusqu'à ~7,5.",EDDHA:"pH au-dessus de 7,5 sans acide — seul l'EDDHA reste disponible jusqu'à pH 9."},
  {EDTA:"La solución queda bajo pH 6,5 — EDTA basta y es el más barato.",DTPA:"pH 6,5–7,5 o puede subir — DTPA sigue disponible hasta ~7,5.",EDDHA:"pH sobre 7,5 sin ácido — solo EDDHA sigue disponible hasta pH 9."},
  {EDTA:"溶液pH低于6.5 — EDTA即可，最便宜。",DTPA:"pH 6.5–7.5或可能上升 — DTPA在约7.5以下保持有效。",EDDHA:"不加酸且pH高于7.5 — 只有EDDHA在pH 9以下仍有效。"},
  {EDTA:"घोल pH 6.5 से नीचे — EDTA काफ़ी है और सबसे सस्ता।",DTPA:"pH 6.5–7.5 या बढ़ सकता है — DTPA लगभग 7.5 तक उपलब्ध रहता है।",EDDHA:"बिना एसिड pH 7.5 से ऊपर — केवल EDDHA pH 9 तक उपलब्ध रहता है।"},
  {EDTA:"Solução abaixo de pH 6,5 — EDTA basta e é o mais barato.",DTPA:"pH 6,5–7,5 ou pode subir — DTPA continua disponível até ~7,5.",EDDHA:"pH acima de 7,5 sem ácido — só EDDHA continua disponível até pH 9."},
  {EDTA:"Oplossing blijft onder pH 6,5 — EDTA volstaat en is het goedkoopst.",DTPA:"pH 6,5–7,5 of kan stijgen — DTPA blijft beschikbaar tot ~7,5.",EDDHA:"pH boven 7,5 zonder zuur — alleen EDDHA blijft beschikbaar tot pH 9."},
  {EDTA:"Lösung bleibt unter pH 6,5 — EDTA reicht und ist am günstigsten.",DTPA:"pH 6,5–7,5 oder kann steigen — DTPA bleibt bis etwa 7,5 verfügbar.",EDDHA:"pH über 7,5 ohne Säure — nur EDDHA bleibt bis pH 9 verfügbar."},
  {EDTA:"Soluzione sotto pH 6,5 — l'EDTA basta ed è il più economico.",DTPA:"pH 6,5–7,5 o può salire — il DTPA resta disponibile fino a ~7,5.",EDDHA:"pH sopra 7,5 senza acido — solo l'EDDHA resta disponibile fino a pH 9."},
  {EDTA:"Раствор ниже pH 6,5 — хватит EDTA, он дешевле всего.",DTPA:"pH 6,5–7,5 или может расти — DTPA доступен примерно до 7,5.",EDDHA:"pH выше 7,5 без кислоты — только EDDHA доступен до pH 9."}),
 feDose:M("الجرعة لـ 2.5 ملغ/لتر حديد: {g} غ لكل 100 لتر محلول جاهز ({p}% Fe).","Dose for 2.5 mg/L Fe: {g} g per 100 L of ready solution ({p}% Fe).","Dose pour 2,5 mg/L de Fe : {g} g pour 100 L de solution prête ({p} % Fe).","Dosis para 2,5 mg/L de Fe: {g} g por 100 L de solución lista ({p}% Fe).","铁2.5 mg/L的用量：每100 L成品溶液{g} g（含铁{p}%）。","2.5 mg/L Fe के लिए: तैयार घोल के प्रति 100 L में {g} g ({p}% Fe)।","Dose para 2,5 mg/L de Fe: {g} g por 100 L de solução pronta ({p}% Fe).","Dosis voor 2,5 mg/L Fe: {g} g per 100 L kant-en-klare oplossing ({p}% Fe).","Dosis für 2,5 mg/L Fe: {g} g pro 100 L fertiger Lösung ({p} % Fe).","Dose per 2,5 mg/L di Fe: {g} g ogni 100 L di soluzione pronta ({p}% Fe).","Доза для 2,5 мг/л Fe: {g} г на 100 л готового раствора ({p}% Fe)."),
 feMis:M("⚠️ في خلطتك {x} — الأنسب هنا {y}.","⚠️ Your mix uses {x} — {y} fits better here.","⚠️ Votre mélange utilise {x} — {y} convient mieux ici.","⚠️ Tu mezcla usa {x} — aquí conviene más {y}.","⚠️ 你的配方用的是{x} — 这里{y}更合适。","⚠️ आपके मिश्रण में {x} है — यहाँ {y} बेहतर है।","⚠️ Sua mistura usa {x} — aqui {y} é melhor.","⚠️ Je mengsel gebruikt {x} — hier past {y} beter.","⚠️ Deine Mischung nutzt {x} — hier passt {y} besser.","⚠️ La tua miscela usa {x} — qui è più adatto {y}.","⚠️ В вашей смеси {x} — здесь лучше подходит {y}."),
 feOk:M("✓ الحديد في خلطتك مناسب ({x}).","✓ The iron in your mix fits ({x}).","✓ Le fer de votre mélange convient ({x}).","✓ El hierro de tu mezcla es adecuado ({x}).","✓ 配方中的铁合适（{x}）。","✓ आपके मिश्रण का आयरन सही है ({x})।","✓ O ferro da sua mistura é adequado ({x}).","✓ Het ijzer in je mengsel past ({x}).","✓ Das Eisen in deiner Mischung passt ({x}).","✓ Il ferro della tua miscela va bene ({x}).","✓ Железо в вашей смеси подходит ({x})."),
 feOne:M("نوع حديد واحد فقط في المحلول، ويوضع في الخزان A.","Use only one iron type in the solution, in tank A.","Un seul type de fer dans la solution, en cuve A.","Solo un tipo de hierro en la solución, en el tanque A.","溶液中只用一种铁，放在A罐。","घोल में एक ही प्रकार का आयरन, टैंक A में।","Só um tipo de ferro na solução, no tanque A.","Slechts één ijzertype in de oplossing, in tank A.","Nur eine Eisenart in der Lösung, in Tank A.","Un solo tipo di ferro nella soluzione, nel serbatoio A.","Только один тип железа в растворе, в баке A."),
 ecH:M("🌡️ EC حسب حرارة اليوم","🌡️ EC for today's heat","🌡️ EC selon la chaleur du jour","🌡️ EC según el calor de hoy","🌡️ 按今日气温的EC","🌡️ आज की गर्मी अनुसार EC","🌡️ EC pelo calor de hoje","🌡️ EC voor de warmte van vandaag","🌡️ EC nach heutiger Hitze","🌡️ EC secondo il caldo di oggi","🌡️ EC по сегодняшней жаре"),
 ecSrc:M("العظمى اليوم من الطقس: {t}°","Today's max from weather: {t}°","Max du jour (météo) : {t}°","Máxima de hoy (clima): {t}°","天气预报今日最高：{t}°","मौसम से आज का अधिकतम: {t}°","Máxima de hoje (tempo): {t}°","Maximum vandaag (weer): {t}°","Heutiges Maximum (Wetter): {t}°","Massima di oggi (meteo): {t}°","Максимум сегодня (погода): {t}°"),
 ecPick:M("اختر حرارة المكان (أو حدّد مدينتك في الطقس):","Pick the place's heat (or set your city in Weather):","Choisissez la chaleur (ou réglez votre ville dans Météo) :","Elige el calor (o fija tu ciudad en Clima):","选择当地气温（或在天气中设置城市）：","जगह की गर्मी चुनें (या मौसम में शहर सेट करें):","Escolha o calor (ou defina sua cidade no Tempo):","Kies de warmte (of stel je stad in bij Weer):","Wähle die Hitze (oder lege deine Stadt im Wetter fest):","Scegli il caldo (o imposta la città nel Meteo):","Выберите жару (или укажите город в Погоде):"),
 c1:M("❄️ تحت 18°","❄️ under 18°","❄️ < 18°","❄️ < 18°","❄️ 18°以下","❄️ 18° से कम","❄️ < 18°","❄️ < 18°","❄️ unter 18°","❄️ sotto 18°","❄️ ниже 18°"),
 c2:M("🌤 18–28°","🌤 18–28°","🌤 18–28°","🌤 18–28°","🌤 18–28°","🌤 18–28°","🌤 18–28°","🌤 18–28°","🌤 18–28°","🌤 18–28°","🌤 18–28°"),
 c3:M("🔥 28–33°","🔥 28–33°","🔥 28–33°","🔥 28–33°","🔥 28–33°","🔥 28–33°","🔥 28–33°","🔥 28–33°","🔥 28–33°","🔥 28–33°","🔥 28–33°"),
 c4:M("🥵 فوق 33°","🥵 over 33°","🥵 > 33°","🥵 > 33°","🥵 33°以上","🥵 33° से अधिक","🥵 > 33°","🥵 > 33°","🥵 über 33°","🥵 sopra 33°","🥵 выше 33°"),
 ecRes:M("EC خلطتك {a} ← المقترح اليوم {b} ({p}).","Your mix EC {a} → suggested today {b} ({p}).","EC du mélange {a} → conseillée aujourd'hui {b} ({p}).","EC de tu mezcla {a} → sugerida hoy {b} ({p}).","配方EC {a} → 今日建议 {b}（{p}）。","आपके मिश्रण का EC {a} → आज सुझाया {b} ({p})।","EC da mistura {a} → sugerida hoje {b} ({p}).","EC van je mengsel {a} → vandaag aangeraden {b} ({p}).","EC deiner Mischung {a} → heute empfohlen {b} ({p}).","EC della miscela {a} → consigliata oggi {b} ({p}).","EC смеси {a} → рекомендуется сегодня {b} ({p})."),
 ecWhy:M({c1:"البرد يبطئ امتصاص الماء، فيمكن رفع EC قليلاً.",c2:"حرارة معتدلة — اترك EC كما هو.",c3:"النبات يشرب ماء أكثر من الأملاح في الحر — خفّض EC.",c4:"حر شديد: خفّض EC، وزد الري، وراقب حرق أطراف الأوراق."},
  {c1:"Cold slows water uptake — EC can go slightly higher.",c2:"Mild heat — keep EC as is.",c3:"In heat plants drink more water than salts — lower EC.",c4:"Strong heat: lower EC, water more often, watch for tip burn."},
  {c1:"Le froid ralentit l'absorption d'eau — l'EC peut monter un peu.",c2:"Chaleur modérée — gardez l'EC.",c3:"À la chaleur, la plante boit plus d'eau que de sels — baissez l'EC.",c4:"Forte chaleur : baissez l'EC, arrosez plus souvent, surveillez la brûlure des pointes."},
  {c1:"El frío frena la absorción de agua — la EC puede subir un poco.",c2:"Calor moderado — mantén la EC.",c3:"Con calor la planta bebe más agua que sales — baja la EC.",c4:"Calor fuerte: baja la EC, riega más a menudo, vigila la quemadura de puntas."},
  {c1:"低温减缓吸水 — EC可略高。",c2:"温度适中 — EC保持不变。",c3:"高温时植物吸水多于吸盐 — 降低EC。",c4:"酷热：降低EC，增加灌溉，注意叶尖灼伤。"},
  {c1:"ठंड में पानी कम लिया जाता है — EC थोड़ा बढ़ा सकते हैं।",c2:"मध्यम गर्मी — EC वैसा ही रखें।",c3:"गर्मी में पौधा लवण से ज़्यादा पानी पीता है — EC घटाएँ।",c4:"तेज़ गर्मी: EC घटाएँ, सिंचाई बढ़ाएँ, पत्तियों के सिरे जलने पर नज़र रखें।"},
  {c1:"O frio reduz a absorção de água — a EC pode subir um pouco.",c2:"Calor moderado — mantenha a EC.",c3:"No calor a planta bebe mais água que sais — baixe a EC.",c4:"Calor forte: baixe a EC, regue mais vezes, observe queima das pontas."},
  {c1:"Kou remt de wateropname — EC mag iets hoger.",c2:"Matige warmte — houd de EC zo.",c3:"Bij warmte drinkt de plant meer water dan zouten — verlaag de EC.",c4:"Sterke hitze: verlaag de EC, geef vaker water, let op randverbranding."},
  {c1:"Kälte bremst die Wasseraufnahme — EC darf etwas höher sein.",c2:"Mäßige Wärme — EC beibehalten.",c3:"Bei Hitze trinkt die Pflanze mehr Wasser als Salze — EC senken.",c4:"Starke Hitze: EC senken, öfter gießen, auf Spitzenbrand achten."},
  {c1:"Il freddo rallenta l'assorbimento d'acqua — l'EC può salire un po'.",c2:"Caldo moderato — mantieni l'EC.",c3:"Col caldo la pianta beve più acqua che sali — abbassa l'EC.",c4:"Caldo forte: abbassa l'EC, irriga più spesso, controlla le punte bruciate."},
  {c1:"Холод замедляет поглощение воды — EC можно чуть повысить.",c2:"Умеренная жара — EC без изменений.",c3:"В жару растение пьёт больше воды, чем солей — снизьте EC.",c4:"Сильная жара: снизьте EC, поливайте чаще, следите за ожогом кончиков."}),
 ecNoMix:M("احسب خلطة أولاً ليظهر EC المقترح.","Calculate a mix first to see the suggested EC.","Calculez d'abord un mélange pour voir l'EC conseillée.","Calcula primero una mezcla para ver la EC sugerida.","先计算配方以查看建议EC。","सुझाया EC देखने के लिए पहले मिश्रण गणना करें।","Calcule primeiro uma mistura para ver a EC sugerida.","Bereken eerst een mengsel om de aanbevolen EC te zien.","Berechne zuerst eine Mischung, um die empfohlene EC zu sehen.","Calcola prima una miscela per vedere l'EC consigliata.","Сначала рассчитайте смесь, чтобы увидеть рекомендуемую EC."),
 wecHi:M("⚠️ EC الماء {v} مرتفع — يدخل في EC المحلول؛ فكّر بالتحلية أو خلط ماء أنقى.","⚠️ Water EC {v} is high — it counts inside the solution EC; consider RO or blending with purer water.","⚠️ EC de l'eau {v} élevée — elle compte dans l'EC de la solution ; pensez à l'osmose ou au mélange.","⚠️ EC del agua {v} alta — cuenta dentro de la EC de la solución; considera ósmosis o mezclar con agua más pura.","⚠️ 水EC {v}偏高 — 计入溶液EC；考虑反渗透或掺纯水。","⚠️ पानी का EC {v} अधिक है — यह घोल के EC में गिना जाता है; RO या शुद्ध पानी मिलाने पर विचार करें।","⚠️ EC da água {v} alta — conta na EC da solução; considere osmose ou misturar água mais pura.","⚠️ EC van het water {v} is hoog — telt mee in de EC van de oplossing; overweeg RO of mengen met zuiverder water.","⚠️ Wasser-EC {v} ist hoch — zählt in die Lösungs-EC; Umkehrosmose oder Verschneiden mit reinerem Wasser erwägen.","⚠️ EC dell'acqua {v} alta — rientra nell'EC della soluzione; valuta osmosi o miscela con acqua più pura.","⚠️ EC воды {v} высокая — входит в EC раствора; рассмотрите обратный осмос или смешивание с более чистой водой."),
 cH:M("🧪 خزان الحمض C","🧪 Acid tank C","🧪 Cuve d'acide C","🧪 Tanque de ácido C","🧪 酸罐C","🧪 एसिड टैंक C","🧪 Tanque de ácido C","🧪 Zuurtank C","🧪 Säuretank C","🧪 Serbatoio acido C","🧪 Кислотный бак C"),
 cRule:M("الحمض في خزان ثالث منفصل، يُضاف للمحلول النهائي آخر شيء مع القياس — لا يُخلط مع مركّز A أو B. أضف الحمض للماء وليس العكس، وارتدِ قفازات ونظارات.","Keep acid in a separate third tank, added last to the final solution while measuring — never into concentrate A or B. Add acid to water, not water to acid; wear gloves and goggles.","Acide dans une 3e cuve séparée, ajouté en dernier à la solution finale en mesurant — jamais dans les concentrés A ou B. Versez l'acide dans l'eau, pas l'inverse ; gants et lunettes.","Ácido en un tercer tanque aparte, añadido al final a la solución midiendo — nunca en el concentrado A o B. Añade el ácido al agua, no al revés; guantes y gafas.","酸放在单独的第三个罐中，最后边测边加入成品溶液 — 不要加入A或B浓缩液。把酸加入水中，而非反之；戴手套和护目镜。","एसिड अलग तीसरे टैंक में, मापते हुए अंतिम घोल में सबसे आख़िर में — A या B सांद्र में कभी नहीं। एसिड पानी में डालें, उल्टा नहीं; दस्ताने और चश्मा पहनें।","Ácido num terceiro tanque separado, adicionado por último à solução final medindo — nunca no concentrado A ou B. Ácido na água, não o contrário; luvas e óculos.","Zuur in een aparte derde tank, als laatste aan de eindoplossing toevoegen tijdens meten — nooit in concentraat A of B. Zuur bij water, niet omgekeerd; handschoenen en bril.","Säure in einem separaten dritten Tank, zuletzt unter Messen zur fertigen Lösung — nie ins Konzentrat A oder B. Säure ins Wasser, nicht umgekehrt; Handschuhe und Schutzbrille.","Acido in un terzo serbatoio separato, aggiunto per ultimo alla soluzione finale misurando — mai nel concentrato A o B. Acido nell'acqua, non il contrario; guanti e occhiali.","Кислота — в отдельном третьем баке, добавляется в готовый раствор последней с измерением — никогда в концентрат A или B. Лейте кислоту в воду, а не наоборот; перчатки и очки."),
 cNeed:M("لخفض البيكربونات إلى نحو 30 ملغ/لتر (pH قرابة 5.8): {m} ممول/لتر حمض.","To bring bicarbonate down to about 30 mg/L (pH near 5.8): {m} mmol/L of acid.","Pour ramener les bicarbonates à ~30 mg/L (pH ~5,8) : {m} mmol/L d'acide.","Para bajar el bicarbonato a ~30 mg/L (pH ~5,8): {m} mmol/L de ácido.","将碳酸氢盐降至约30 mg/L（pH约5.8）：需酸{m} mmol/L。","बाइकार्बोनेट ~30 mg/L (pH ~5.8) तक लाने के लिए: {m} mmol/L एसिड।","Para baixar o bicarbonato a ~30 mg/L (pH ~5,8): {m} mmol/L de ácido.","Om bicarbonaat naar ~30 mg/L te brengen (pH ~5,8): {m} mmol/L zuur.","Um Hydrogencarbonat auf ~30 mg/L zu senken (pH ~5,8): {m} mmol/L Säure.","Per portare il bicarbonato a ~30 mg/L (pH ~5,8): {m} mmol/L di acido.","Чтобы снизить гидрокарбонат до ~30 мг/л (pH ~5,8): {m} ммоль/л кислоты."),
 cP:M("فوسفوريك 85%: {v} مل لكل 100 لتر (يضيف {x} ملغ/لتر P — اطرحها من الفوسفور).","Phosphoric 85%: {v} mL per 100 L (adds {x} mg/L P — subtract it from P).","Phosphorique 85 % : {v} mL pour 100 L (apporte {x} mg/L de P — à déduire).","Fosfórico 85%: {v} mL por 100 L (aporta {x} mg/L de P — réstalo del P).","磷酸85%：每100 L {v} mL（带入P {x} mg/L — 从P中扣除）。","फॉस्फोरिक 85%: प्रति 100 L {v} mL ({x} mg/L P जोड़ता है — P से घटाएँ)।","Fosfórico 85%: {v} mL por 100 L (adiciona {x} mg/L de P — desconte do P).","Fosforzuur 85%: {v} mL per 100 L (voegt {x} mg/L P toe — trek af van P).","Phosphorsäure 85 %: {v} mL pro 100 L (bringt {x} mg/L P — vom P abziehen).","Fosforico 85%: {v} mL ogni 100 L (apporta {x} mg/L di P — sottrailo dal P).","Фосфорная 85%: {v} мл на 100 л (добавляет {x} мг/л P — вычтите из P)."),
 cN:M("أو نيتريك 60%: {v} مل لكل 100 لتر (يضيف {x} ملغ/لتر N).","or Nitric 60%: {v} mL per 100 L (adds {x} mg/L N).","ou nitrique 60 % : {v} mL pour 100 L (apporte {x} mg/L de N).","o nítrico 60%: {v} mL por 100 L (aporta {x} mg/L de N).","或硝酸60%：每100 L {v} mL（带入N {x} mg/L）。","या नाइट्रिक 60%: प्रति 100 L {v} mL ({x} mg/L N जोड़ता है)।","ou nítrico 60%: {v} mL por 100 L (adiciona {x} mg/L de N).","of salpeterzuur 60%: {v} mL per 100 L (voegt {x} mg/L N toe).","oder Salpetersäure 60 %: {v} mL pro 100 L (bringt {x} mg/L N).","oppure nitrico 60%: {v} mL ogni 100 L (apporta {x} mg/L di N).","или азотная 60%: {v} мл на 100 л (добавляет {x} мг/л N)."),
 cPhi:M("⚠️ الفوسفور المضاف كثير — استخدم النيتريك أو اقسم الحمض بينهما.","⚠️ That much P is a lot — use nitric or split the acid between both.","⚠️ Beaucoup de P — utilisez le nitrique ou partagez entre les deux.","⚠️ Demasiado P — usa nítrico o reparte el ácido entre ambos.","⚠️ P过多 — 改用硝酸或两种酸分配使用。","⚠️ P बहुत अधिक — नाइट्रिक लें या दोनों में बाँटें।","⚠️ Muito P — use nítrico ou divida o ácido entre os dois.","⚠️ Veel P — gebruik salpeterzuur of verdeel over beide.","⚠️ Viel P — Salpetersäure nehmen oder die Säure aufteilen.","⚠️ Troppo P — usa il nitrico o dividi l'acido tra i due.","⚠️ Много P — используйте азотную или разделите кислоту между обеими."),
 cNone:M("بيكربونات منخفضة — حمض قليل جداً، أضفه بالتنقيط مع القياس.","Low bicarbonate — very little acid; add drop by drop while measuring.","Peu de bicarbonates — très peu d'acide ; ajoutez goutte à goutte en mesurant.","Bicarbonato bajo — muy poco ácido; añade gota a gota midiendo.","碳酸氢盐低 — 只需很少酸；边测边逐滴加入。","बाइकार्बोनेट कम — बहुत कम एसिड; मापते हुए बूँद-बूँद डालें।","Bicarbonato baixo — muito pouco ácido; adicione gota a gota medindo.","Weinig bicarbonaat — heel weinig zuur; druppelsgewijs toevoegen tijdens meten.","Wenig Hydrogencarbonat — sehr wenig Säure; tropfenweise unter Messen zugeben.","Poco bicarbonato — pochissimo acido; aggiungi goccia a goccia misurando.","Мало гидрокарбоната — кислоты нужно очень мало; добавляйте по каплям с измерением."),
 cAsk:M("أدخل البيكربونات من تحليل الماء لحساب كمية الحمض. بدونها: أضف الحمض تدريجياً حتى pH 5.8–6.2.","Enter bicarbonate from your water test to compute the acid. Without it: add acid gradually to pH 5.8–6.2.","Saisissez les bicarbonates de l'analyse pour calculer l'acide. Sinon : ajoutez l'acide peu à peu jusqu'à pH 5,8–6,2.","Introduce el bicarbonato del análisis para calcular el ácido. Si no: añade ácido poco a poco hasta pH 5,8–6,2.","输入水质报告中的碳酸氢盐以计算用酸量。没有的话：逐步加酸至pH 5.8–6.2。","एसिड गणना के लिए पानी जाँच से बाइकार्बोनेट डालें। बिना इसके: pH 5.8–6.2 तक धीरे-धीरे एसिड डालें।","Informe o bicarbonato da análise para calcular o ácido. Sem ele: adicione ácido aos poucos até pH 5,8–6,2.","Vul bicarbonaat uit je wateranalyse in om het zuur te berekenen. Zonder: zuur geleidelijk toevoegen tot pH 5,8–6,2.","Gib Hydrogencarbonat aus der Wasseranalyse ein, um die Säure zu berechnen. Ohne: Säure schrittweise bis pH 5,8–6,2 zugeben.","Inserisci il bicarbonato dall'analisi dell'acqua per calcolare l'acido. Senza: aggiungi acido gradualmente fino a pH 5,8–6,2.","Введите гидрокарбонат из анализа воды, чтобы рассчитать кислоту. Без него: добавляйте кислоту постепенно до pH 5,8–6,2."),
 note:M("تقديرات عامة — قِس pH وEC بعد الخلط دائماً.","General estimates — always measure pH and EC after mixing.","Estimations générales — mesurez toujours pH et EC après mélange.","Estimaciones generales — mide siempre pH y EC tras mezclar.","一般估算 — 混合后务必测量pH和EC。","सामान्य अनुमान — मिलाने के बाद हमेशा pH और EC मापें।","Estimativas gerais — meça sempre pH e EC após misturar.","Algemene schattingen — meet altijd pH en EC na het mengen.","Allgemeine Schätzungen — nach dem Mischen immer pH und EC messen.","Stime generali — misura sempre pH ed EC dopo la miscelazione.","Общие оценки — всегда измеряйте pH и EC после смешивания.")
};
var FE={EDTA:13,DTPA:11,EDDHA:6};
var CLS=[{k:"c1",f:1.1,lab:"+10%"},{k:"c2",f:1,lab:"±0"},{k:"c3",f:0.9,lab:"−10%"},{k:"c4",f:0.8,lab:"−20%"}];

function st(){var o=ls("hydro_wq",null);if(!o||typeof o!=="object")o={};if(o.acid==null)o.acid=true;return o;}
function save(o){lsSet("hydro_wq",o);}
function todayMax(){var c=ls("hydro_wx",null);if(!c||!c.days||!c.t||Date.now()-c.t>3*86400000)return null;
 var d=new Date(),t=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);
 for(var i=0;i<c.days.length;i++){var x=c.days[i];if(x&&x.d===t&&x.tmax!=null&&isFinite(+x.tmax))return +x.tmax;}return null;}
function clsOf(t){return t<18?0:t<28?1:t<33?2:3;}
function pickFe(o){var p=num(o.ph),h=num(o.hco3);
 if(o.acid){ if((h!=null&&h>250)||(p!=null&&p>7.8))return "DTPA"; return "EDTA"; }
 if(p==null)return "DTPA"; return p<6.5?"EDTA":p<=7.5?"DTPA":"EDDHA";}
var FEW=/Fe[\s\-]|Fe$|iron|حديد|\bfer\b|hierro|ferro|铁|आयरन|ijzer|eisen|желез|ferveg|sequestrene/i;
function mixFe(root){var f=[];var bs=root.querySelectorAll(".frow .fn b, .frow .fn span");for(var i=0;i<bs.length;i++){var t=bs[i].textContent||"";
 if(!FEW.test(t))continue;var k=/EDDHA|EDDHSA|HBED/i.test(t)?"EDDHA":/DTPA/i.test(t)?"DTPA":/EDTA/i.test(t)?"EDTA":null;if(k&&f.indexOf(k)<0)f.push(k);}return f;}
function mixEC(){try{var m=window.__mix;var e=m&&+m.ec;return (e&&isFinite(e)&&e>0)?e:null;}catch(_){return null;}}

function field(lab,key,o,ph,cb){var w=el("div",{"class":"gcell"});w.appendChild(el("label",null,lab));
 var i=el("input",{"class":"mono",inputMode:"decimal",placeholder:ph||""});i.value=o[key]!=null?o[key]:"";
 i.addEventListener("input",function(){var v=i.value.replace(",",".");if(v!==""&&!/^\d*\.?\d*$/.test(v))return;o[key]=v;save(o);cb(false);});
 i.addEventListener("change",function(){track("smart_wq_set",{k:key});});
 w.appendChild(i);return w;}

function build(){
 var o=st();var card=el("div",{"class":"card x115","data-noxl":"1"});
 card.appendChild(el("h2",null,T(S.title)));card.appendChild(el("p",{"class":"note",style:"margin-bottom:10px"},T(S.sub)));
 var out=el("div");
 function render(){out.textContent="";var root=card.parentNode||document;
  /* iron */
  var fe=pickFe(o);var b=el("div",{"class":"x115b"});b.appendChild(el("h3",null,T(S.feH)));
  var big=el("div",{"class":"x115big"},"Fe-"+fe);b.appendChild(big);
  b.appendChild(el("p",{"class":"note"},T(S.feWhy)[fe]));
  b.appendChild(el("p",{"class":"note"},fmt(T(S.feDose),{g:r1(2.5*100/(FE[fe]*10)),p:FE[fe]})));
  var have=mixFe(root);
  if(have.length){var ok=have.indexOf(fe)>=0||(fe==="EDTA"&&have.indexOf("DTPA")>=0)||(fe!=="EDDHA"&&have.indexOf("EDDHA")>=0);
   b.appendChild(el("p",{"class":"note x115"+(ok?"ok":"warn")},ok?fmt(T(S.feOk),{x:have.join(" + ")}):fmt(T(S.feMis),{x:have.join(" + "),y:fe})));
   if(have.length>1)b.appendChild(el("p",{"class":"note x115warn"},"⚠️ "+T(S.feOne)));}
  else b.appendChild(el("p",{"class":"note"},T(S.feOne)));
  var wec=num(o.ec);if(wec!=null&&wec>1)b.appendChild(el("p",{"class":"note x115warn"},fmt(T(S.wecHi),{v:r2(wec)})));
  out.appendChild(b);
  /* EC by temperature */
  var e=el("div",{"class":"x115b"});e.appendChild(el("h3",null,T(S.ecH)));
  var tm=todayMax(),ci;
  if(tm!=null){ci=clsOf(tm);e.appendChild(el("p",{"class":"note"},fmt(T(S.ecSrc),{t:Math.round(tm)})));}
  else{ci=(o.cls!=null&&o.cls>=0&&o.cls<4)?o.cls:1;e.appendChild(el("p",{"class":"note"},T(S.ecPick)));
   var row=el("div",{"class":"x115chips"});CLS.forEach(function(c,i){var bt=el("button",{"class":"btn sm"+(i===ci?"":" ghost"),type:"button"},T(S[c.k]));
    bt.addEventListener("click",function(){o.cls=i;save(o);track("smart_ec_cls",{c:i});render();});row.appendChild(bt);});e.appendChild(row);}
  var c=CLS[ci],ec=mixEC();
  if(ec!=null)e.appendChild(el("p",{"class":"x115res"},fmt(T(S.ecRes),{a:r2(ec),b:r2(ec*c.f),p:c.lab})));
  else e.appendChild(el("p",{"class":"note"},T(S.ecNoMix)));
  e.appendChild(el("p",{"class":"note"},T(S.ecWhy)[c.k]));out.appendChild(e);
  /* acid tank C */
  var a=el("div",{"class":"x115b"});a.appendChild(el("h3",null,T(S.cH)));
  var h=num(o.hco3);
  if(h==null)a.appendChild(el("p",{"class":"note"},T(S.cAsk)));
  else{var mm=Math.max(0,h/61-0.5);
   if(mm<0.3)a.appendChild(el("p",{"class":"note"},T(S.cNone)));
   else{a.appendChild(el("p",{"class":"x115res"},fmt(T(S.cNeed),{m:r2(mm)})));
    a.appendChild(el("p",{"class":"note"},fmt(T(S.cP),{v:r1(mm*100/14.7),x:Math.round(mm*31)})));
    a.appendChild(el("p",{"class":"note"},fmt(T(S.cN),{v:r1(mm*100/13.3),x:Math.round(mm*14)})));
    if(mm*31>50)a.appendChild(el("p",{"class":"note x115warn"},T(S.cPhi)));}}
  a.appendChild(el("p",{"class":"note"},T(S.cRule)));out.appendChild(a);
  out.appendChild(el("p",{"class":"note",style:"opacity:.75"},T(S.note)));
 }
 var g=el("div",{"class":"grid6 x115g"});
 g.appendChild(field(T(S.wph),"ph",o,"7.2",render));g.appendChild(field(T(S.wec),"ec",o,"0.6",render));g.appendChild(field(T(S.hco),"hco3",o,"mg/L",render));
 card.appendChild(g);
 var lb=el("label",{"class":"x115chk"});var cb=el("input",{type:"checkbox"});cb.checked=!!o.acid;
 cb.addEventListener("change",function(){o.acid=cb.checked;save(o);track("smart_acid",{v:o.acid?1:0});render();});
 lb.appendChild(cb);lb.appendChild(document.createTextNode(" "+T(S.acid)));card.appendChild(lb);
 card.appendChild(out);card.__l=L();card.__r=render;render();return card;}

function css(){if(document.getElementById("x115css"))return;var s=el("style",{id:"x115css"});
 s.textContent=".x115 h3{font-size:15px;margin:2px 0 6px}.x115b{border-top:1px solid var(--line,rgba(0,0,0,.08));padding-top:10px;margin-top:10px}"+
 ".x115big{font-size:20px;font-weight:800;color:var(--good,#2e7d32);margin:2px 0 6px;direction:ltr;unicode-bidi:isolate}"+
 ".x115res{font-weight:700;margin:4px 0}.x115warn{color:var(--warn,#c62828)!important}.x115ok{color:var(--good,#2e7d32)!important}"+
 ".x115chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px}.x115chips .btn{width:auto;flex:none;min-height:36px}"+
 ".x115g{grid-template-columns:repeat(3,minmax(0,1fr))!important}.x115g label{white-space:normal;line-height:1.25;min-height:2.5em;display:flex;align-items:flex-end}"+
 ".x115chk{display:flex;align-items:center;gap:6px;margin:10px 0 2px;font-size:14px}.x115chk input{width:20px;height:20px}";
 document.head.appendChild(s);}

/* find the water card: a .grid6 whose labels are exactly Ca Mg S N K P */
function waterCard(){var gs=document.querySelectorAll(".grid6");for(var i=0;i<gs.length;i++){var g=gs[i];if(g.classList.contains("x115g"))continue;
 var ls_=g.querySelectorAll("label");if(ls_.length!==6)continue;var t="";for(var j=0;j<6;j++)t+=ls_[j].textContent.trim()+",";
 if(t==="Ca,Mg,S,N,K,P,"){var c=g.closest?g.closest(".card"):g.parentNode;return c;}}return null;}
var seen=0,lastEc=null,lastFe="";
function tick(){try{var w=waterCard();if(!w||!w.parentNode)return;var nx=w.nextElementSibling;var mine=document.querySelector(".card.x115");
 if(mine&&mine.__l!==L()){if(mine.parentNode)mine.parentNode.removeChild(mine);mine=null;}
 if(!mine||mine.previousElementSibling!==w){if(mine&&mine.parentNode)mine.parentNode.removeChild(mine);css();mine=build();w.parentNode.insertBefore(mine,nx);
  if(!seen){seen=1;track("smart_card_view",{l:L()});}}
 /* refresh when the mix changes (EC or chelate) */
 var ec=mixEC(),fe=mixFe(w.parentNode).join("+");if(ec!==lastEc||fe!==lastFe){lastEc=ec;lastFe=fe;mine.__r&&mine.__r();}}catch(_){}}
var pend=0;function sched(){if(pend)return;pend=1;setTimeout(function(){pend=0;tick();},250);}
function start(){try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});}catch(_){}setInterval(tick,2000);tick();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
window.__x115={pickFe:pickFe,clsOf:clsOf};
})();
