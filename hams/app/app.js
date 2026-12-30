/* همس للويب — الواجهة + المحرك (الحفظ، الصندوق الأعمى، الرسائل) */
(function () {
  "use strict";
  const H = window.HamsCore;
  const { enc, dec, cat, b64, unb64, hex, sha256 } = H;
  const RELAY = "https://hams-mail.aaa78jo.workers.dev";
  const PLAY = "https://play.google.com/store/apps/details?id=com.aaa78jotech.hams";
  const CHUNK = 32000, MAX_CHUNKS = 400, MAX_TEXT = 4000;
  // v0.11: الفيديو والملفات (مطابق لأندرويد)
  const CHUNK_FILE = 50000, MAX_PARTS = 1100, MAX_FILE = 12000000;
  const isFile = (k) => k === "VIDEO" || k === "FILE";
  const chunkOf = (k) => (isFile(k) ? CHUNK_FILE : CHUNK);
  const okMedia = (k, n) => n >= 1 && (isFile(k) ? n <= MAX_PARTS : (k === "IMAGE" || k === "VOICE") && n <= MAX_CHUNKS);
  const cleanName = (raw) => {
    const s = String(raw || "").split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f"*:<>?|\u061c\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, "").trim().replace(/^\.+/, "");
    if (!s) return "file";
    if (s.length <= 100) return s;
    const e = s.includes(".") ? s.split(".").pop().slice(0, 10) : "";
    return s.slice(0, 88) + (e ? "." + e : "");
  };
  const sizeText = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + " MB" : n >= 1000 ? Math.floor(n / 1000) + " KB" : n + " B");
  const isProgram = (n) => /\.(apk|apks|xapk|apkm|aab|exe|msi|bat|cmd|scr|ps1|vbs|js|jar|sh|com|dex|dmg|pkg)$/i.test(n);
  const TTLS = [0, 300, 3600, 86400, 604800];

  // ---------- اللغة ----------
  const T = {
    ar: {
      app: "همس", tagline: "محادثة مشفّرة من طرف لطرف، بلا رقم هاتف ولا حساب.",
      yourName: "اسمك (يظهر لأصدقائك فقط)", start: "ابدأ",
      installTitle: "ثبّته على الشاشة الرئيسية",
      installIos: "في Safari: زر المشاركة ⬆︎ ثم «إضافة إلى الشاشة الرئيسية». هكذا يعمل كتطبيق وتبقى بياناتك محفوظة.",
      myLink: "رابطي", addLink: "إضافة برابط", settings: "الإعدادات",
      noChats: "لا محادثات بعد.\nأرسل «رابطي» لصديق، أو الصق رابط صديقك في «إضافة برابط».",
      reqTitle: (n) => `${n} يريد التواصل معك`, reqSub: "وصل عبر رابطك الشخصي. اقبل فقط إذا كنت تعرفه.",
      accept: "قبول", ignore: "تجاهل", cancel: "إلغاء", add: "إضافة", del: "حذف", close: "إغلاق",
      pasteLink: "الصق رابط صديقك (يبدأ بـ aaa78jo-tech.github.io/hams)", badLink: "الرابط غير صالح",
      addConfirm: (n) => `إضافة «${n}» إلى أصدقائك؟`, added: (n) => `تمت إضافة ${n}. أرسل له رسالة.`,
      self: "هذا رابطك أنت 🙂", exists: "هذا الصديق موجود عندك",
      shareText: (l) => `تواصل معي بأمان على «همس» (محادثة مشفّرة بلا رقم هاتف):\n${l}\n\nأندرويد: ${PLAY}\nآيفون: افتح الرابط في Safari`,
      copied: "تم نسخ الرابط", linkWarn: "أي شخص يحصل على هذا الرابط يستطيع إرسال طلب صداقة لك (وأنت تقرر القبول). أرسله لمن تعرفه فقط.",
      share: "مشاركة", copy: "نسخ",
      typeMsg: "اكتب رسالة…", sending: "قيد الإرسال", sent: "أُرسلت", delivered: "وصلت",
      photo: "صورة", voice: "رسالة صوتية", recording: "جارٍ التسجيل… اضغط للإيقاف والإرسال",
      micDenied: "لا يمكن استخدام الميكروفون", tooBig: "الملف كبير جداً", tooBigMax: (m) => `الملف كبير جداً. الحد هنا ${m} ميجا`, attach: "إرفاق", video: "فيديو", file: "ملف", photoNew: "صورة", videoBig: (m) => `الفيديو كبير جداً. الحد هنا ${m} ميجا. قصّه أو صغّره أولاً`, videoBad: "تعذّر تجهيز هذا الفيديو. جرّب إرساله كملف",
      fileQ: "إرسال هذا الملف؟", fileNote: "يُشفَّر الملف ويُرسل كما هو، مع أي بيانات مخفية داخله (مثل موقع التقاط الصورة).", fileSave: "حفظ", fileOpenNote: "افتح الملفات ممن تثق بهم فقط. بعد حفظه يصبح خارج حماية همس.", fileProgram: "هذا تطبيق أو برنامج وقد يكون ضاراً. احفظه فقط إذا كنت تثق بالمرسل.", waitUpdate: "ينتظر أن يحدّث صديقك همس", videoNoPlay: "هذا المتصفح لا يستطيع تشغيل الفيديو. يمكنك حفظه", send: "إرسال",
      callVoice: "مكالمة صوتية", callDo: "اتصال", callAnswer: "رد", callDecline: "رفض", callEnd: "إنهاء", callMute: "كتم صوتي", callUnmute: "تشغيل صوتي", callBack: "العودة إلى المحادثات",
      callPhase: { calling: "جارٍ الاتصال…", ringing: "يرن الآن…", incoming: "مكالمة صوتية واردة", connecting: "جارٍ الربط…", weak: "الاتصال ضعيف، نحاول من جديد…" },
      callEndText: { ended: "انتهت المكالمة", missed: "مكالمة فائتة", declined: "رُفضت المكالمة", busy: "صديقك في مكالمة أخرى", noanswer: "لا يوجد رد", fail: "تعذّر ربط المكالمة", lost: "انقطع الاتصال", mic: "المكالمات تحتاج إذن الميكروفون. اسمح به من إعدادات المتصفح" },
      callLog: { missed: "مكالمة فائتة", declined: "رُفضت المكالمة", busy: "صديقك في مكالمة أخرى", cancel: "أُلغيت المكالمة", noanswer: "لا يوجد رد", fail: "تعذّر ربط المكالمة" },
      callOut: (d) => "مكالمة صادرة · " + d, callIn: (d) => "مكالمة واردة · " + d, callE2e: "الصوت مشفّر ولا يسمعه غيركما", callNo: "هذا المتصفح لا يدعم المكالمات",
      callExplain: "الصوت مشفّر وينتقل مباشرة بين جهازك وجهاز صديقك. ولأنه مباشر، يستطيع جهاز صديقك معرفة عنوانك على الإنترنت (IP) وأنت كذلك. يحتاج صديقك على أندرويد النسخة 0.10 أو أحدث، وتبقى هذه الصفحة مفتوحة أثناء المكالمة.",
      reactTitle: "تفاعل", animTab: "متحركة (أرسلها وحدها لتتحرك)", restTab: "ثابتة", animCredit: "الإيموجي المتحرك: Noto Emoji من Google، برخصة CC BY 4.0", emojiOpen: "إيموجي وعبارات", emojiTab: "إيموجي", phrTab: "عبارات", phrAdd: "إضافة عبارة", phrHint: "اكتب عبارة تستخدمها كثيراً", save: "حفظ",
      phrases: ["السلام عليكم", "وعليكم السلام ورحمة الله", "كيف حالك؟", "أنا في الطريق", "أتصل بك لاحقاً", "مشغول الآن، أرد عليك قريباً", "أين أنت؟", "شكراً جزيلاً", "تمام، اتفقنا", "إن شاء الله", "صباح الخير", "تصبح على خير"],
      muteTitle: "إشعارات المحادثة", muteOn: "كتم", muteOff: "إلغاء الكتم",
      muteQ: (n) => `لن يصلك إشعار من ${n} على هذا المتصفح، ولا من رسائله في الجروبات. الرسائل تصل كالعادة، ولن يعرف بذلك.`,
      muteIsOn: (n) => `${n} مكتوم على هذا المتصفح. هل تعيد الإشعارات؟`,
      ttl: "الرسائل المختفية", ttlNames: { 0: "إيقاف", 300: "5 دقائق", 3600: "ساعة", 86400: "يوم", 604800: "أسبوع" },
      ttlBanner: (x) => `تختفي الرسائل بعد ${x}`,
      delContact: "حذف الصديق والمحادثة", delContactQ: "حذف هذا الصديق وكل الرسائل من هذا الجهاز؟",
      offline: "لا اتصال بالإنترنت — ستُرسل الرسائل عند عودة الاتصال",
      name: "الاسم", myId: "معرّفي", lang: "اللغة",
      about: "النسخة للويب تعمل عبر الإنترنت فقط (صندوق البريد الأعمى). الرسائل مشفّرة على جهازك قبل خروجها، والخادم لا يرى إلا بيانات مشفّرة تُحذف بعد الاستلام أو 14 يوماً.",
      notes: "ملاحظات مهمة:\n• تُستلم الرسائل عند فتح التطبيق. فعّل الإشعارات لتعرف بوصولها.\n• حذف بيانات Safari يحذف حسابك ورسائلك نهائياً.\n• صديقك على أندرويد يجب أن يفعّل «التواصل عبر الإنترنت» في همس.",
      wipe: "حذف حسابي من هذا الجهاز", wipeQ: "سيُحذف حسابك وكل الأصدقاء والرسائل نهائياً. متأكد؟",
      privacy: "سياسة الخصوصية", unsupported: "متصفحك لا يدعم التشفير المطلوب. استخدم Safari أو Chrome حديثاً.",
      newMsg: "رسالة جديدة", unverified: "أُضيف برابط", resetNote: "",
      newGroup: "جروب جديد", newList: "قائمة بث جديدة", editGroup: "تعديل الجروب", editList: "تعديل القائمة",
      groupName: "اسم الجروب", listName: "اسم القائمة", chooseFriends: (n) => `اختر الأصدقاء (${n})`,
      pickNoFriends: "أضف أصدقاء أولاً، ثم أنشئ جروباً أو قائمة.", create: "إنشاء", save: "حفظ",
      groupNote: "كل رسالة تُشفَّر لكل عضو على حدة. الأعضاء الذين لا تعرفهم يستطيعون المراسلة في الجروب.",
      listNote: "يستلم كل صديق رسالتك بشكل خاص كمحادثة عادية، وردّه يصلك في محادثتك الخاصة معه.",
      groupInfo: "معلومات الجروب", listInfo: "معلومات القائمة", members: (n) => `${n} أعضاء`, recipients: (n) => `${n} مستلمين`,
      leftNote: "لم تعد عضواً في هذا الجروب", admin: "مشرف", you: "أنت", notFriend: "ليس من أصدقائك",
      leave: "الخروج من الجروب", leaveQ: "الخروج من هذا الجروب؟ لن تصلك رسائله بعد الآن.",
      delChat: "حذف المحادثة", delList: "حذف القائمة", delConvQ: "حذفها مع كل رسائلها من هذا الجهاز؟",
      friends: "الأصدقاء", noFriends: "لا أصدقاء بعد.", removeFriend: "إزالة الصديق",
      removeFriendQ: (n) => `إزالة ${n} من أصدقائك؟ ستُحذف محادثته من هذا الجهاز ولن تصلك رسائله. يمكنك إضافته من جديد برابطه.`,
      delChatQ: "حذف هذه المحادثة وكل رسائلها من هذا الجهاز؟ يبقى الصديق في «الأصدقاء».",
      delForAll: "حذف لدى الجميع", delForAllQ: "حذف هذه الرسالة لديك ولدى صديقك؟", msgDeleted: "حُذفت هذه الرسالة",
      imgQuality: "جودة الصورة", imgNormal: "عادية (أسرع)", imgHd: "الجودة الأصلية (HD)", imgNote: "في الحالتين نحذف موقعك وبيانات الصورة المخفية.",
      reply: "رد", edit: "تعديل", edited: "معدّلة", editingMsg: "تعديل الرسالة", voiceShort: "🎤 رسالة صوتية", msgActions: "الرسالة",
      onlineNow: "متصل الآن", lastSeen: (x) => `آخر ظهور ${x}`, today: "اليوم", yesterday: "أمس",
      presTitle: "إظهار حالة الاتصال", presOn: "أصدقاؤك يرون متى تكون متصلاً، وأنت ترى حالتهم",
      presOff: "مخفية — ولن ترى حالة أصدقائك أيضاً", on: "مفعّل", off: "متوقف",
      nTitle: "الإشعارات", nOn: "مفعّلة: يصلك تنبيه عند وصول رسالة، بلا اسم ولا نص", nOff: "متوقفة: لن تعرف بوصول رسالة والصفحة مغلقة",
      nBlocked: "منعها المتصفح. اسمح بها من إعدادات الموقع", nIos: "على آيفون: أضف همس إلى الشاشة الرئيسية أولاً، ثم فعّلها من هنا",
      nNone: "متصفحك لا يدعم الإشعارات", nFail: "تعذّر تفعيل الإشعارات الآن. حاول مرة أخرى", nDone: "تم تفعيل الإشعارات",
      nCard: "فعّل الإشعارات لتعرف بوصول الرسائل حتى والصفحة مغلقة.", enable: "تفعيل", hide: "إخفاء",
    },
    en: {
      app: "Whispers", tagline: "End-to-end encrypted chat. No phone number, no account.",
      yourName: "Your name (only your friends see it)", start: "Start",
      installTitle: "Add it to your Home Screen",
      installIos: "In Safari: tap Share ⬆︎ then “Add to Home Screen”. It then works like an app and keeps your data.",
      myLink: "My link", addLink: "Add by link", settings: "Settings",
      noChats: "No chats yet.\nSend “My link” to a friend, or paste your friend’s link in “Add by link”.",
      reqTitle: (n) => `${n} wants to connect`, reqSub: "Came through your personal link. Accept only if you know them.",
      accept: "Accept", ignore: "Ignore", cancel: "Cancel", add: "Add", del: "Delete", close: "Close",
      pasteLink: "Paste your friend’s link (aaa78jo-tech.github.io/hams…)", badLink: "Invalid link",
      addConfirm: (n) => `Add “${n}” to your friends?`, added: (n) => `${n} added. Say hi!`,
      self: "That’s your own link 🙂", exists: "This friend is already added",
      shareText: (l) => `Chat with me securely on Whispers (encrypted, no phone number):\n${l}\n\nAndroid: ${PLAY}\niPhone: open the link in Safari`,
      copied: "Link copied", linkWarn: "Anyone with this link can send you a friend request (you decide whether to accept). Share it only with people you know.",
      share: "Share", copy: "Copy",
      typeMsg: "Message…", sending: "Sending", sent: "Sent", delivered: "Delivered",
      photo: "Photo", voice: "Voice message", recording: "Recording… tap to stop and send",
      micDenied: "Can’t use the microphone", tooBig: "File is too large", tooBigMax: (m) => `The file is too large. The limit here is ${m} MB`, attach: "Attach", video: "Video", file: "File", photoNew: "Photo", videoBig: (m) => `The video is too large. The limit here is ${m} MB. Trim or shrink it first`, videoBad: "Could not prepare this video. Try sending it as a file",
      fileQ: "Send this file?", fileNote: "The file is encrypted and sent exactly as it is, including any hidden data inside it (such as a photo’s location).", fileSave: "Save", fileOpenNote: "Open files only from people you trust. Once saved, it is outside Whispers’ protection.", fileProgram: "This is an app or program and could be harmful. Save it only if you trust the sender.", waitUpdate: "waiting for your friend to update Whispers", videoNoPlay: "This browser cannot play the video. You can save it", send: "Send",
      callVoice: "Voice call", callDo: "Call", callAnswer: "Answer", callDecline: "Decline", callEnd: "End", callMute: "Mute", callUnmute: "Unmute", callBack: "Back to chats",
      callPhase: { calling: "Calling…", ringing: "Ringing…", incoming: "Incoming voice call", connecting: "Connecting…", weak: "Weak connection, reconnecting…" },
      callEndText: { ended: "Call ended", missed: "Missed call", declined: "Call declined", busy: "Your friend is on another call", noanswer: "No answer", fail: "Could not connect the call", lost: "The connection was lost", mic: "Calls need the microphone. Allow it in the browser settings" },
      callLog: { missed: "Missed call", declined: "Call declined", busy: "Your friend is on another call", cancel: "Call canceled", noanswer: "No answer", fail: "Could not connect the call" },
      callOut: (d) => "Outgoing call · " + d, callIn: (d) => "Incoming call · " + d, callE2e: "The audio is encrypted and goes only between the two of you", callNo: "This browser doesn’t support calls",
      callExplain: "The audio is encrypted and goes directly between your device and your friend’s. Because it is direct, your friend’s device can learn your internet address (IP), and you can learn theirs. A friend on Android needs version 0.10 or later, and this page must stay open during the call.",
      reactTitle: "React", animTab: "Animated (send them alone to see them move)", restTab: "Still", animCredit: "Animated emoji: Noto Emoji by Google, licensed CC BY 4.0", emojiOpen: "Emoji and phrases", emojiTab: "Emoji", phrTab: "Phrases", phrAdd: "Add a phrase", phrHint: "Write a phrase you use often", save: "Save",
      phrases: ["Hello!", "How are you?", "I’m on my way", "I’ll call you later", "I’m busy, I’ll reply soon", "Where are you?", "Thank you very much", "Okay, agreed", "Good morning", "Good night"],
      muteTitle: "Chat notifications", muteOn: "Mute", muteOff: "Unmute",
      muteQ: (n) => `You won't get notifications from ${n} in this browser, including for their group messages. Messages still arrive and they won't be told.`,
      muteIsOn: (n) => `${n} is muted in this browser. Turn notifications back on?`,
      ttl: "Disappearing messages", ttlNames: { 0: "Off", 300: "5 minutes", 3600: "1 hour", 86400: "1 day", 604800: "1 week" },
      ttlBanner: (x) => `Messages disappear after ${x}`,
      delContact: "Delete friend and chat", delContactQ: "Delete this friend and all messages from this device?",
      offline: "Offline — messages will be sent when you’re back online",
      name: "Name", myId: "My ID", lang: "Language",
      about: "The web version works online only (blind mailbox). Messages are encrypted on your device before they leave; the server only sees encrypted data, deleted on delivery or after 14 days.",
      notes: "Good to know:\n• Messages are received when you open the app. Turn on notifications to know when they arrive.\n• Clearing Safari data deletes your account and messages for good.\n• Your Android friend must turn on “Online messaging” in Whispers.",
      wipe: "Delete my account from this device", wipeQ: "Your account, friends and messages will be deleted for good. Sure?",
      privacy: "Privacy policy", unsupported: "Your browser lacks the required encryption. Use a recent Safari or Chrome.",
      newMsg: "New message", unverified: "Added by link", resetNote: "",
      newGroup: "New group", newList: "New broadcast list", editGroup: "Edit group", editList: "Edit list",
      groupName: "Group name", listName: "List name", chooseFriends: (n) => `Choose friends (${n})`,
      pickNoFriends: "Add friends first, then create a group or list.", create: "Create", save: "Save",
      groupNote: "Each message is encrypted separately for every member. Members you don’t know can still message the group.",
      listNote: "Each friend receives your message privately, as a normal chat. Their replies come to your private chat with them.",
      groupInfo: "Group info", listInfo: "List info", members: (n) => `${n} members`, recipients: (n) => `${n} recipients`,
      leftNote: "You’re no longer in this group", admin: "Admin", you: "You", notFriend: "Not in your friends",
      leave: "Leave group", leaveQ: "Leave this group? You’ll stop receiving its messages.",
      delChat: "Delete chat", delList: "Delete list", delConvQ: "Delete it and all its messages from this device?",
      friends: "Friends", noFriends: "No friends yet.", removeFriend: "Remove friend",
      removeFriendQ: (n) => `Remove ${n} from your friends? Their chat will be deleted from this device and you will no longer receive their messages. You can add them again with their link.`,
      delChatQ: "Delete this chat and all its messages from this device? The friend stays in “Friends”.",
      delForAll: "Delete for everyone", delForAllQ: "Delete this message for you and your friend?", msgDeleted: "This message was deleted",
      imgQuality: "Photo quality", imgNormal: "Standard (faster)", imgHd: "Original quality (HD)", imgNote: "Either way we remove your location and the photo’s hidden data.",
      reply: "Reply", edit: "Edit", edited: "edited", editingMsg: "Edit message", voiceShort: "🎤 Voice message", msgActions: "Message",
      onlineNow: "Online now", lastSeen: (x) => `Last seen ${x}`, today: "today", yesterday: "yesterday",
      presTitle: "Show when I’m online", presOn: "Friends see when you’re online, and you see theirs",
      presOff: "Hidden — you won’t see your friends’ status either", on: "On", off: "Off",
      nTitle: "Notifications", nOn: "On: you’re alerted when a message arrives, with no name or text", nOff: "Off: you won’t know when a message arrives while the page is closed",
      nBlocked: "Blocked by the browser. Allow them in the site settings", nIos: "On iPhone: add Whispers to your Home Screen first, then turn them on here",
      nNone: "Your browser doesn’t support notifications", nFail: "Couldn’t turn on notifications right now. Try again", nDone: "Notifications are on",
      nCard: "Turn on notifications to know when messages arrive, even when the page is closed.", enable: "Turn on", hide: "Hide",
    },
  };
  let lang = (localStorage.getItem("lang") || (navigator.language || "en").slice(0, 2)) === "ar" ? "ar" : "en";
  let t = T[lang];
  function applyLang() {
    t = T[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t.app;
    put("lang", lang).catch(() => {}); // يقرؤها sw.js لنص الإشعار
  }

  // ---------- التخزين (IndexedDB) ----------
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => {
      const r = indexedDB.open("hams-web", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("kv");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function idb(mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const tx = d.transaction("kv", mode);
      const req = fn(tx.objectStore("kv"));
      tx.oncomplete = () => res(req && req.result);
      tx.onerror = () => rej(tx.error);
    });
  }
  const get = (k) => idb("readonly", (s) => s.get(k));
  const put = (k, v) => idb("readwrite", (s) => s.put(v, k));
  const delKey = (k) => idb("readwrite", (s) => s.delete(k));
  const clearAll = () => idb("readwrite", (s) => s.clear());

  // ---------- الحالة ----------
  let me = null;            // {name, priv, pub, introSecret}
  let contacts = {};        // id -> {id, name, pub(b64), intro, ttl, read}
  let msgs = [];            // {id, peer, out, body, ts, st, kind, dur, exp}
  let ratchets = {};        // id -> state
  let meta = {};            // id -> {e, t, q}
  let requests = [];        // {id, name, pub, ts}
  let groups = {};          // "G:hex" -> {id, name, admin, members:[{id,name,pub}], v, left}
  let lists = {};           // "L:hex" -> {id, name, members:[ids]}
  let gout = [];            // [{m: msgId, to, s: sent, p: payload}]
  const statics = {};       // id -> Uint8Array
  const incoming = {};      // "peer:id" -> {kind, ts, dur, ttl, parts, got}
  const inFlight = new Set();
  const lastResetAsk = {};
  let online = navigator.onLine;
  // حالة الاتصال (مثل أندرويد 0.8.2): رمز عشوائي يُرسل مشفّراً للأصدقاء فقط
  let showPresence = localStorage.getItem("presence") !== "0";
  let presToken = "";        // 64 hex
  let presSent = [];         // أصدقاء استلموا رمزنا الحالي
  const netSeen = {};        // id -> وقت آخر ظهور (ساعة هذا الجهاز)
  let lastSendAt = 0;

  const saveContacts = () => put("contacts", contacts);
  const saveMsgs = () => put("msgs", msgs);
  const saveRatchets = () => put("ratchets", { s: ratchets, m: meta });
  const saveRequests = () => put("requests", requests);
  const saveGroups = () => put("groups", { g: groups, l: lists });
  const saveGout = () => put("gout", gout);
  const savePres = () => put("pres", { t: presToken, s: presSent, v: 1 });

  // طابور واحد لكل عمليات التشفير حتى لا تتداخل حالات الـRatchet
  let queue = Promise.resolve();
  const run = (f) => (queue = queue.then(f).catch((e) => console.error(e)));

  // ---------- الصندوق الأعمى ----------
  async function post(path, body) {
    try {
      const r = await fetch(RELAY + path, {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
        cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
      });
      online = true;
      return r.ok ? await r.json() : null;
    } catch (e) { online = false; return null; }
  }
  // cancel: حُذفت الرسالة أثناء رفعها، فنوقف بقية القطع
  async function relaySend(items, cancel) {
    let batch = [], size = 0;
    const flush = async () => {
      if (!batch.length) return true;
      if (cancel && cancel()) return false;
      const r = await post("/v1/send", { items: batch });
      batch = []; size = 0;
      return !!(r && r.ok);
    };
    for (const it of items) {
      if (batch.length >= 24 || size + it.data.length > 1500000) if (!(await flush())) return false;
      batch.push(it); size += it.data.length;
    }
    return flush();
  }
  // مساران خارج طابور التشفير (v0.9.3): الرسائل بالترتيب، والصور الكبيرة وحدها.
  // فلا ينتظر استلام الرسائل ولا كتابتها حتى ينتهي رفع صورة.
  const lanes = { s: Promise.resolve(), b: Promise.resolve() };
  function netSend(items, cancel, lane) {
    const k = lane || (items.length > 24 ? "b" : "s");
    const p = lanes[k].then(() => relaySend(items, cancel)).catch(() => false);
    lanes[k] = p;
    return p;
  }
  const cancelled = new Set(); // رسائل حُذفت أثناء رفعها
  // صورة فشل إرسالها: مهلة تكبر مع كل محاولة، حتى لا نعيد رفع ملف كبير كل ثوانٍ
  const retryAt = {};
  const mayRetry = (k) => !retryAt[k] || Date.now() >= retryAt[k].at;
  function noteResult(k, ok) {
    if (ok) { delete retryAt[k]; return; }
    const n = ((retryAt[k] || {}).n || 0) + 1;
    retryAt[k] = { n, at: Date.now() + Math.min(300000, 5000 * 2 ** Math.min(n, 6)) };
  }

  // ---------- المفاتيح والصناديق ----------
  function peerPub(id) {
    if (contacts[id]) return unb64(contacts[id].pub);
    for (const g of Object.values(groups)) { const mm = g.members.find((x) => x.id === id); if (mm) return unb64(mm.pub); }
    throw new Error("unknown peer");
  }
  // من نفحص صناديقه: الأصدقاء + أعضاء الجروبات + من ننتظر منه تأكيداً
  function knownPeers() {
    const s = new Set(Object.keys(contacts));
    for (const g of Object.values(groups)) if (!g.left) g.members.forEach((x) => x.id !== me.id && s.add(x.id));
    gout.forEach((o) => s.add(o.to));
    return [...s];
  }
  const isKnown = (id) => !!contacts[id] || gout.some((o) => o.to === id) ||
    Object.values(groups).some((g) => !g.left && g.members.some((x) => x.id === id));
  const convName = (id) => (contacts[id] || groups[id] || lists[id] || {}).name || "";
  const memberName = (gid, mid) => (contacts[mid] && contacts[mid].name) ||
    ((groups[gid] && groups[gid].members.find((x) => x.id === mid)) || {}).name || "?";
  async function staticKey(id) {
    if (!statics[id]) statics[id] = await H.staticKey(me.priv, me.pub, peerPub(id));
    return statics[id];
  }
  async function boxSecret(id, outgoing) {
    const p = peerPub(id);
    const [from, to] = outgoing ? [me.pub, p] : [p, me.pub];
    return H.hmac(await staticKey(id), cat(enc.encode("hams-box-v1"), from, to));
  }
  const boxId = async (secret) => hex(await sha256(secret));
  const myIntroBox = () => boxId(me.introSecret);
  const iAmA = (id) => H.cmp(me.pub, peerPub(id)) < 0;
  const m = (id) => meta[id] || (meta[id] = {});
  const ad = (s, r) => sha256(enc.encode("hams-r1-ad"), s, r);
  const epochTag = async (id) => hex(await sha256(enc.encode("hams-epoch" + (m(id).e || "")))).slice(0, 8);

  async function ratchetFor(id) {
    if (!ratchets[id]) ratchets[id] = await H.rInit(me.priv, me.pub, peerPub(id), m(id).e || "");
    return ratchets[id];
  }

  async function sealFrame(id, inner) {
    const st = await ratchetFor(id);
    const r = await H.rEncrypt(st, enc.encode(JSON.stringify(inner)), await ad(me.pub, peerPub(id)));
    return JSON.stringify({
      t: "msg", e: await epochTag(id), h: { d: b64(r.h.dh), p: r.h.pn, n: r.h.n }, iv: b64(r.iv), ct: b64(r.ct),
    });
  }

  async function openFrame(id, j) {
    let iv, ct;
    try { iv = unb64(j.iv); ct = unb64(j.ct); } catch (e) { return null; }
    if (!j.h) { // نسخ أندرويد القديمة: مفتاح ثابت
      try { return await H.openStatic(await staticKey(id), j.iv, j.ct); } catch (e) { return null; }
    }
    let h;
    try { h = { dh: unb64(j.h.d), pn: j.h.p | 0, n: j.h.n | 0 }; } catch (e) { return null; }
    if (j.e !== (await epochTag(id))) { await onDecryptFail(id); return null; }
    const st = await ratchetFor(id);
    const r = await H.rDecrypt(st, h, iv, ct, await ad(peerPub(id), me.pub));
    if (!r) { if (!(await H.isStale(st, h))) await onDecryptFail(id); return null; }
    ratchets[id] = r[1];
    try { return JSON.parse(dec.decode(r[0])); } catch (e) { return null; }
  }

  // ---------- إعادة ضبط الجلسة (مثل أندرويد تماماً) ----------
  async function onDecryptFail(id) {
    const now = Date.now();
    if (now - (lastResetAsk[id] || 0) < 60000) return;
    lastResetAsk[id] = now;
    if (iAmA(id)) await resetSession(id);
    else await sendControl(id, { k: "rstq", ts: now });
  }
  async function resetSession(id) {
    const ts = Date.now(), e = b64(H.rand(16));
    await sendControl(id, { k: "rst", e, ts });
    await applyReset(id, e, ts);
  }
  async function applyReset(id, e, ts) {
    Object.assign(m(id), { e, t: ts });
    lastResetAsk[id] = Date.now();
    delete ratchets[id];
    await saveRatchets();
    msgs.filter((x) => x.peer === id && x.out && x.st === "S").forEach((x) => (x.st = "P"));
    await saveMsgs();
    flushSoon();
  }
  async function sendControl(id, inner) {
    const s = await H.sealStatic(await staticKey(id), inner);
    await netSend([{ box: await boxId(await boxSecret(id, true)), data: JSON.stringify({ t: "ctl", ...s }) }], null, "s");
  }
  async function handleControl(id, j) {
    let inner;
    try { inner = await H.openStatic(await staticKey(id), j.iv, j.ct); } catch (e) { return; }
    const ts = +inner.ts || 0, mm = m(id);
    if (inner.k === "rst" && !iAmA(id) && ts > (mm.t || 0)) await applyReset(id, String(inner.e || ""), ts);
    else if (inner.k === "rstq" && iAmA(id) && ts > (mm.q || 0)) { mm.q = ts; await saveRatchets(); await resetSession(id); }
  }

  // ---------- المكالمات (v0.10) ----------
  const callText = (x) => x.body === "ok" ? (x.out ? t.callOut : t.callIn)(fmtDur(x.dur)).replace(x.dur ? "" : /\s·.*$/, "") : t.callLog[x.body] || t.callLog.fail;
  const fmtDur = (ms) => { const s = Math.max(0, Math.floor((ms || 0) / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const calls = window.HamsCalls({
    turn: () => post("/v1/turn", {}),
    // إشارة المكالمة رسالة عادية داخل القناة المشفّرة. n:1 يوقظ هاتف الصديق
    send: (id, o, wake) => new Promise((ok) => run(async () => {
      if (!contacts[id]) return ok(false);
      const f = await sealFrame(id, { k: "call", ...o });
      await saveRatchets();
      netSend([{ box: await boxId(await boxSecret(id, true)), data: f, ...(wake ? { n: 1 } : {}) }], null, "s").then(ok);
    })),
    log: (id, out, body, dur, ts, cid) => run(async () => {
      if (!contacts[id]) return;
      const mid = "call-" + cid, old = msgs.find((x) => x.id === mid);
      if (old) Object.assign(old, { body, dur });
      else msgs.push({ id: mid, peer: id, out, body, ts, st: out ? "D" : "R", kind: "CALL", dur, exp: expiryFor(contacts[id].ttl || 0) });
      await saveMsgs(); lastSig = ""; refresh(); notify(id);
    }),
    first: (id) => iAmA(id), muted: (id) => !!(contacts[id] || {}).mute,
    changed: () => callUi(), pollSoon: () => schedulePoll(500),
  });
  let callMin = false, callTick = 0;
  function callUi() {
    const c = calls.state, old = $("#call"); clearInterval(callTick);
    if (!c) { if (old) old.remove(); callMin = false; document.body.classList.remove("in-call"); return; }
    if (c.phase === "incoming") callMin = false;
    const name = convName(c.peer);
    const text = () => c.phase === "ended" ? t.callEndText[c.end] || t.callEndText.ended : c.phase === "active" ? (c.weak ? t.callPhase.weak : fmtDur(Date.now() - c.since)) : t.callPhase[c.phase];
    const line = el("div", { class: "call-line", role: "status" }, text());
    const btn = (cls, label, icon, f) => el("div", { class: "call-b" }, el("button", { class: cls, "aria-label": label, onclick: f }, icon), el("span", {}, label));
    const node = callMin
      ? el("button", { id: "call", class: "call-bar", onclick: () => { callMin = false; callUi(); } }, el("b", { class: "ellip grow" }, "📞 " + name), line)
      : el("div", { id: "call", class: "call-full", role: "dialog", "aria-label": t.callVoice },
        el("div", { class: "grow" }), el("div", { class: "call-av" }, initial(name)), el("h2", { class: "ellip2" }, name), line, el("p", { class: "small" }, t.callE2e), el("div", { class: "grow" }),
        c.phase === "ended" ? el("div", { class: "call-row" }) : c.phase === "incoming"
          ? el("div", { class: "call-row" }, btn("ok", t.callAnswer, "📞", () => calls.answer()), btn("no", t.callDecline, "✕", () => calls.hangup()))
          : el("div", { class: "call-row" }, btn(c.muted ? "on" : "", c.muted ? t.callUnmute : t.callMute, c.muted ? "🔇" : "🎙️", () => calls.mute()), btn("no", t.callEnd, "✕", () => calls.hangup())),
        c.phase === "ended" || c.phase === "incoming" ? el("div", { class: "call-min" }) : el("button", { class: "call-min", onclick: () => { callMin = true; callUi(); } }, t.callBack));
    if (old) old.replaceWith(node); else document.body.append(node);
    document.body.classList.toggle("in-call", callMin);
    if (c.phase === "active") callTick = setInterval(() => { line.textContent = text(); }, 500);
  }
  function askCall(id) {
    if (!calls.supported) return toast(t.callNo);
    if (calls.busy()) { callMin = false; return callUi(); }
    if (rec) return;
    let ok = false; try { ok = localStorage.getItem("hams-call") === "1"; } catch (e) {}
    if (ok) return calls.start(id);
    dialog(t.callVoice, el("p", { class: "muted" }, t.callExplain), [[t.cancel], [t.callDo, () => { try { localStorage.setItem("hams-call", "1"); } catch (e) {} calls.start(id); }, "primary"]]);
  }

  // ---------- الاستلام ----------
  const expiryFor = (ttl) => (ttl > 0 ? Date.now() + ttl * 1000 : 0);
  function adoptTtl(id, s) {
    if (s < 0 || !contacts[id] || contacts[id].ttl === s) return;
    contacts[id].ttl = s; saveContacts();
  }
  // التأكيدات وأشباهها تخرج معاً في طلب واحد بدل طلب لكل رسالة. إن فشل الطلب تبقى للمحاولة التالية
  let outbox = [], outTimer = 0;
  async function sendInner(id, inner) {
    const f = await sealFrame(id, inner);
    await saveRatchets();
    outbox.push({ box: await boxId(await boxSecret(id, true)), data: f });
    clearTimeout(outTimer); outTimer = setTimeout(flushOutbox, 30);
    return true;
  }
  async function flushOutbox() {
    clearTimeout(outTimer);
    const items = outbox; outbox = [];
    if (items.length && !(await netSend(items, null, "s"))) outbox = items.concat(outbox).slice(-500);
  }

  // ---------- استلام الصور قطعةً قطعة ----------
  // ما نستلمه يُحذف من الصندوق، فنحفظ كل قطعة هنا: لو أُغلقت الصفحة في منتصف صورة نكمل من حيث توقفنا (v0.9.3)
  const partRange = (key) => IDBKeyRange.bound("q:" + key + "#", "q:" + key + "#\uffff");
  async function beginIncoming(key, inc) {
    const old = incoming[key];
    if (old && old.kind === inc.kind && old.parts.length === inc.parts.length) return; // أُعيد إرسالها: نكمل الناقص فقط
    incoming[key] = inc;
    await idb("readwrite", (st) => {
      st.delete(partRange(key));
      return st.put({ kind: inc.kind, ts: inc.ts, dur: inc.dur, ttl: inc.ttl, n: inc.parts.length, nm: inc.name || "", at: Date.now() }, "p:" + key);
    });
  }
  // تعيد الملف كاملاً عند وصول آخر قطعة، وإلا null
  async function addPart(key, i, d) {
    const inc = incoming[key];
    if (!inc || !(i >= 0 && i < inc.parts.length) || inc.parts[i]) return null;
    let b; try { b = unb64(d); } catch (e) { return null; }
    if (b.length > CHUNK_FILE) return null;
    inc.parts[i] = b; inc.got++;
    if (inc.got === inc.parts.length) return cat(...inc.parts);
    await put("q:" + key + "#" + i, b);
    return null;
  }
  async function dropPartial(key) {
    delete incoming[key];
    await idb("readwrite", (st) => { st.delete(partRange(key)); return st.delete("p:" + key); });
  }
  async function loadPartials() {
    for (const k of await idb("readonly", (st) => st.getAllKeys(IDBKeyRange.bound("p:", "p:\uffff")))) {
      const key = k.slice(2), p = await get(k);
      if (!p || Date.now() - p.at > 14 * 86400000) { await dropPartial(key); continue; }
      const parts = new Array(p.n); let got = 0;
      for (let i = 0; i < p.n; i++) { const b = await get("q:" + key + "#" + i); if (b) { parts[i] = b; got++; } }
      incoming[key] = { kind: p.kind, ts: p.ts, dur: p.dur, ttl: p.ttl, parts, got, name: p.nm || "" };
    }
  }

  async function handleFrame(id, j) {
    if (j.t === "ctl") return handleControl(id, j);
    if (j.t !== "msg") return;
    const inner = await openFrame(id, j);
    // الرسالة تُحفظ أولاً ثم حالة التشفير: لو أُغلقت الصفحة بينهما تُستلم من جديد ولا تضيع
    try { if (inner) await handleInner(id, inner); } finally { await saveRatchets(); }
  }

  async function handleInner(id, inner) {
    if (inner.g !== undefined) return handleGroupInner(id, inner);
    if (!contacts[id]) return; // عضو جروب ليس صديقاً: لا رسائل خاصة
    if (inner.k === "call") { calls.signal(id, inner); return; } // v0.10 (لا ننتظر: إشاراتها تمر من هذا الطابور)
    const ttl = inner.ttl === undefined ? -1 : +inner.ttl;
    switch (inner.k) {
      case "text": {
        adoptTtl(id, ttl);
        if (!msgs.some((x) => x.id === inner.id)) {
          msgs.push({ id: String(inner.id), peer: id, out: false, body: String(inner.body || "").slice(0, MAX_TEXT),
            ts: +inner.ts || Date.now(), st: "R", kind: "TEXT", dur: 0, exp: expiryFor(Math.max(0, ttl)), re: readRe(inner.re) });
          await saveMsgs(); notify(id);
        }
        await sendInner(id, { k: "ack", id: inner.id });
        break;
      }
      case "media": {
        const n = +inner.n;
        if (!okMedia(inner.kind, n)) return;
        if (msgs.some((x) => x.id === inner.id)) { await sendInner(id, { k: "ack", id: inner.id }); return; }
        await beginIncoming(id + ":" + inner.id, { kind: inner.kind, ts: +inner.ts, dur: +inner.dur || 0, ttl, parts: new Array(n), got: 0, name: inner.kind === "FILE" ? cleanName(inner.nm) : "" });
        break;
      }
      case "chunk": {
        const key = id + ":" + inner.id, inc = incoming[key];
        if (!inc) return;
        const all = await addPart(key, +inner.i, inner.d);
        if (all) {
          await put("m:" + inner.id, all);
          adoptTtl(id, inc.ttl);
          msgs.push({ id: String(inner.id), peer: id, out: false, body: inc.name || "", ts: inc.ts || Date.now(), st: "R",
            kind: inc.kind, dur: inc.dur, ...(isFile(inc.kind) ? { sz: all.length } : {}), exp: expiryFor(Math.max(0, inc.ttl)) });
          await saveMsgs(); notify(id);
          await dropPartial(key);
          await sendInner(id, { k: "ack", id: inner.id });
        }
        break;
      }
      case "ttl": adoptTtl(id, +inner.s); break;
      case "del": { // صديقك حذف رسالته لدى الجميع
        const mid = String(inner.id || "");
        if (!mid || mid.length > 64) return;
        if (incoming[id + ":" + mid]) await dropPartial(id + ":" + mid);
        await markDeleted(id, mid, null);
        await sendInner(id, { k: "dack", id: "del:" + mid });
        break;
      }
      case "edit": { // صديقك عدّل رسالته
        const mid = String(inner.id || "");
        if (!mid || mid.length > 64) return;
        await markEdited(id, mid, null, String(inner.body || "").trim());
        await sendInner(id, { k: "dack", id: "edit:" + mid });
        break;
      }
      case "react": { // صديقك تفاعل مع رسالة (إيموجي فارغ = أزال تفاعله)
        const mid = String(inner.id || "");
        if (!mid || mid.length > 64) return;
        await markReact(id, mid, id, String(inner.e || ""));
        await sendInner(id, { k: "dack", id: "react:" + mid });
        break;
      }
      case "dack": await onGroupAck(id, String(inner.id || "")); break;
      case "pres": { // رمز حالة الاتصال («» = أخفى حالته)
        const pp = String(inner.p || "");
        if (pp && !/^[0-9a-f]{64}$/.test(pp)) return;
        const c = contacts[id];
        const files = +inner.v >= 1;
        if ((c.pres || "") !== pp || !!c.files !== files) {
          if (files && !c.files) flushSoon(); // ملفات كانت تنتظر تحديثه
          c.pres = pp || null; c.files = files; await saveContacts();
          presSent = presSent.filter((x) => x !== id); await savePres(); // ربما لم يستلم رمزنا
        }
        delete netSeen[id];
        break;
      }
      case "ack": {
        const x = msgs.find((y) => y.id === inner.id);
        if (x && x.st !== "D") { x.st = "D"; await saveMsgs(); }
        break;
      }
    }
  }

  async function handleIntro(j) {
    let pub;
    try { pub = unb64(j.pub); await H.importPub(pub); } catch (e) { return; }
    const id = await H.fingerprint(pub);
    if (id === me.id || contacts[id] || requests.length >= 50) return;
    let inner;
    try {
      const key = await H.staticKey(me.priv, me.pub, pub);
      inner = await H.openStatic(key, j.iv, j.ct);
    } catch (e) { return; }
    const name = String(inner.n || "").replace(/\|/g, "").trim().slice(0, 30) || "?";
    requests = requests.filter((r) => r.id !== id);
    requests.push({ id, name, pub: b64(pub), ts: Date.now() });
    await saveRequests();
    notify(null);
  }

  // ---------- الإرسال ----------
  // نسخة صديقنا لا تعرف الملفات بعد: ننتظر تحديثه بدل أن يضيع الملف
  const waitsUpdate = (x) => x.out && x.st === "P" && isFile(x.kind) && !!contacts[x.peer] && !contacts[x.peer].files;
  async function transmit(x) {
    if (x.st !== "P" || x.deleted || inFlight.has(x.id) || !contacts[x.peer] || !mayRetry(x.id) || waitsUpdate(x)) return; // الجروبات عبر flushGroupOut
    const id = x.peer, ttl = contacts[id].ttl || 0;
    let inners;
    if (x.kind === "TEXT") inners = [{ k: "text", id: x.id, body: x.body, ts: x.ts, ttl, ...(x.re ? { re: x.re } : {}) }];
    else {
      const bytes = await get("m:" + x.id);
      if (!bytes) return;
      const n = Math.ceil(bytes.length / chunkOf(x.kind));
      inners = [{ k: "media", id: x.id, kind: x.kind, ts: x.ts, n, dur: x.dur || 0, ttl, ...(x.kind === "FILE" ? { nm: x.body } : {}) }];
      for (let i = 0; i < n; i++) inners.push({ k: "chunk", id: x.id, i, d: b64(bytes.subarray(i * chunkOf(x.kind), (i + 1) * chunkOf(x.kind))) });
    }
    inFlight.add(x.id);
    const frames = [];
    for (const inner of inners) frames.push(await sealFrame(id, inner));
    await saveRatchets();
    const box = await boxId(await boxSecret(id, true)), e = await epochTag(id);
    // n:1 ← رسالة حقيقية: الصندوق يوقظ هاتف الصديق (إن فعّل التنبيه الفوري)
    netSend(frames.map((f) => ({ box, data: f, n: 1 })), () => cancelled.has(x.id)).then((ok) => run(async () => {
      inFlight.delete(x.id);
      // حُذفت وهي في الطريق: يخرج طلب الحذف الآن. أو أُعيد ضبط الجلسة: نرسلها بالجلسة الجديدة
      if (x.deleted || !contacts[id] || e !== (await epochTag(id))) return flushSoon();
      if (x.kind !== "TEXT") noteResult(x.id, ok);
      if (ok && x.st === "P") { x.st = "S"; await saveMsgs(); }
      refresh();
    }));
  }

  async function sendIntro(id) {
    const c = contacts[id];
    if (!c || !c.intro || inFlight.has("intro:" + id)) return;
    inFlight.add("intro:" + id);
    const s = await H.sealStatic(await staticKey(id), { n: me.name });
    const ok = await netSend([{ box: c.intro, data: JSON.stringify({ t: "intro", pub: b64(me.pub), ...s }), n: 1 }], null, "s");
    inFlight.delete("intro:" + id);
    if (ok && contacts[id]) { contacts[id].intro = null; await saveContacts(); }
  }

  async function flushOnline() {
    for (const id of Object.keys(contacts)) if (contacts[id].intro) await sendIntro(id);
    for (const x of msgs.filter((y) => y.out && y.st === "P")) await transmit(x);
    await flushGroupOut();
    await sharePresence();
    if (outbox.length) flushOutbox();
  }

  // ---------- حذف لدى الجميع (مطابق لأندرويد 0.8.2) ----------
  const canDeleteForAll = (x) => x.out && !x.deleted && x.kind !== "CALL" &&
    (!!contacts[x.peer] || (x.peer.startsWith("G:") && groups[x.peer] && !groups[x.peer].left));
  async function deleteForAll(mid) {
    const x = msgs.find((y) => y.id === mid);
    if (!x || !canDeleteForAll(x)) return;
    if (x.kind !== "TEXT") await delKey("m:" + x.id);
    Object.assign(x, { body: "", kind: "TEXT", dur: 0, deleted: true }); delete x.rx;
    cancelled.add(mid); // صورة كبيرة قيد الرفع: نوقف بقيتها
    gout = gout.filter((o) => o.m !== mid && o.m !== "edit:" + mid && o.m !== "react:" + mid); // ما لم يخرج بعد لا يخرج أبداً
    await saveMsgs();
    let to, payload;
    if (x.peer.startsWith("G:")) {
      to = groups[x.peer].members.map((y) => y.id).filter((i) => i !== me.id);
      payload = { k: "gdel", g: x.peer.slice(2), id: mid };
    } else { to = [x.peer]; payload = { k: "del", id: mid }; }
    if (to.length) await queueOut("del:" + mid, to, JSON.stringify(payload)); else await saveGout();
  }
  // ---------- الرد والتعديل (مطابق لأندرويد 0.9.1) ----------
  const canReply = (x) => !x.deleted && x.kind !== "CALL" && !x.peer.startsWith("L:") && (!!contacts[x.peer] || (groups[x.peer] && !groups[x.peer].left));
  const canEdit = (x) => x.out && x.kind === "TEXT" && canReply(x);
  const authorOf = (q) => (q.out ? me.id : q.peer.startsWith("G:") ? q.from : q.peer);
  const quoteOf = (q) => (q ? { i: q.id, f: authorOf(q), k: q.kind, t: q.kind === "TEXT" || q.kind === "FILE" ? q.body.slice(0, 160) : q.kind === "VIDEO" ? "🎥" : "" } : null);
  function readRe(re) {
    if (!re || typeof re !== "object") return null;
    const i = String(re.i || ""); if (!i || i.length > 64) return null;
    const k = ["TEXT", "IMAGE", "VOICE", "VIDEO", "FILE"].includes(re.k) ? re.k : "TEXT";
    return { i, f: String(re.f || "").slice(0, 64), k, t: String(re.t || "").slice(0, 160) };
  }
  async function editMessage(mid, text) {
    const body = text.trim().slice(0, MAX_TEXT);
    const x = msgs.find((y) => y.id === mid);
    if (!x || !body || !canEdit(x) || x.body === body) return;
    const notOut = x.st === "P" && !x.peer.startsWith("G:") && !inFlight.has(x.id);
    x.body = body; if (!notOut) x.ed = (x.ed || 0) + 1;
    await saveMsgs();
    if (notOut) return flushSoon(); // لم تخرج بعد: تخرج بنصها الجديد
    let to, payload;
    if (x.peer.startsWith("G:")) {
      to = groups[x.peer].members.map((y) => y.id).filter((i) => i !== me.id);
      payload = { k: "gedit", g: x.peer.slice(2), id: mid, body };
    } else { to = [x.peer]; payload = { k: "edit", id: mid, body }; }
    if (to.length) await queueOut("edit:" + mid, to, JSON.stringify(payload));
  }
  // ---------- التفاعل على الرسائل (v0.10.1) ----------
  // تفاعل واحد لكل شخص على كل رسالة: x.rx = { معرّف الشخص: إيموجي }
  const REACTS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
  const okReact = (e) => e.length <= 16 && emojiParts(e).length === 1;
  async function setReact(mid, e) {
    const x = msgs.find((y) => y.id === mid);
    if (!x || !canReply(x)) return;
    const mine = (x.rx || {})[me.id] || "";
    if (mine === e) e = ""; // الضغط على التفاعل نفسه يزيله
    applyReact(x, me.id, e); await saveMsgs();
    const grp = x.peer.startsWith("G:");
    const to = grp ? groups[x.peer].members.map((y) => y.id).filter((i) => i !== me.id) : [x.peer];
    if (to.length) await queueOut("react:" + mid, to, JSON.stringify(grp ? { k: "greact", g: x.peer.slice(2), id: mid, e } : { k: "react", id: mid, e }));
  }
  function applyReact(x, who, e) { const rx = { ...(x.rx || {}) }; if (e) rx[who] = e; else delete rx[who]; if (Object.keys(rx).length) x.rx = rx; else delete x.rx; }
  async function markReact(conv, mid, who, e) {
    const x = msgs.find((y) => y.id === mid && y.peer === conv);
    if (!x || x.deleted || x.kind === "CALL" || (e && !okReact(e))) return;
    applyReact(x, who, e); await saveMsgs();
  }
  async function markEdited(conv, mid, sender, body) {
    const x = msgs.find((y) => y.id === mid && y.peer === conv && !y.out && (sender == null || y.from === sender));
    if (!x || x.deleted || x.kind !== "TEXT" || !body) return;
    x.body = body.slice(0, MAX_TEXT); x.ed = (x.ed || 0) + 1;
    await saveMsgs();
  }
  async function markDeleted(conv, mid, sender) {
    const x = msgs.find((y) => y.id === mid && y.peer === conv && !y.out && (sender == null || y.from === sender));
    if (!x) return;
    if (x.kind !== "TEXT") await delKey("m:" + x.id);
    Object.assign(x, { body: "", kind: "TEXT", dur: 0, deleted: true }); delete x.rx;
    await saveMsgs();
  }

  // ---------- حالة الاتصال ----------
  async function sharePresence() {
    if (!me) return;
    const p = showPresence ? presToken : "";
    let changed = false;
    for (const id of Object.keys(contacts)) {
      if (presSent.includes(id) || contacts[id].intro) continue;
      if (await sendInner(id, { k: "pres", p, v: 1 })) { presSent.push(id); changed = true; }
    }
    if (changed) await savePres();
  }
  let hbTimer = 0;
  function heartbeat() {
    clearTimeout(hbTimer);
    if (!me || !showPresence || document.visibilityState !== "visible") return;
    post("/v1/here", { p: presToken });
    hbTimer = setTimeout(heartbeat, 120000);
  }
  async function refreshSeen(id) {
    const c = contacts[id];
    if (!c || !c.pres || !showPresence) return;
    const r = await post("/v1/seen", { ps: [c.pres] });
    if (r && r.seen && r.now && r.seen[c.pres]) netSeen[id] = Date.now() - Math.max(0, r.now - r.seen[c.pres]);
    showPresenceLine(id);
  }
  function presenceText(id) {
    const c = contacts[id], at = netSeen[id];
    if (!c || !c.pres || !showPresence || !at) return "";
    if (Date.now() - at < 150000) return t.onlineNow;
    const d = new Date(at), today = new Date(); today.setHours(0, 0, 0, 0);
    const when = at >= +today ? t.today + " " + fmtTime(at) : at >= +today - 86400000 ? t.yesterday + " " + fmtTime(at)
      : d.toLocaleDateString(lang, { day: "2-digit", month: "2-digit" }) + " " + fmtTime(at);
    return t.lastSeen(when);
  }
  function showPresenceLine(id) {
    const e = document.querySelector(".chat .pres-line");
    if (!e || !(view.name === "chat" && view.id === id)) return;
    const txt = presenceText(id);
    e.textContent = txt; e.hidden = !txt;
  }
  let seenTimer = 0;
  function seenLoop() {
    clearTimeout(seenTimer);
    if (view.name !== "chat" || !contacts[view.id] || document.visibilityState !== "visible") return;
    const id = view.id;
    refreshSeen(id).finally(() => { seenTimer = setTimeout(seenLoop, 30000); });
  }
  async function setPresence(on) {
    showPresence = on;
    localStorage.setItem("presence", on ? "1" : "0");
    presSent = []; await savePres();
    for (const k of Object.keys(netSeen)) delete netSeen[k];
    flushSoon(); heartbeat();
  }
  let flushTimer = 0;
  function flushSoon() { clearTimeout(flushTimer); flushTimer = setTimeout(() => run(async () => { await flushOnline(); refresh(); }), 50); }


  // ---------- الإشعارات (v0.9.4) ----------
  // المتصفح يعطينا عنوان تنبيه من خدمته (Google أو Apple أو Mozilla)، ونسجّله لصناديقنا لدى الصندوق.
  // عند وصول رسالة تصل نبضة فارغة بلا محتوى، ويُظهر sw.js «لديك رسالة جديدة» بلا اسم ولا نص.
  let pushOn = localStorage.getItem("push") === "1", pushAt = 0;
  const pushState = () => !("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)
    ? (isIos() && !standalone() ? "ios" : "none")
    : Notification.permission === "denied" ? "blocked" : pushOn && Notification.permission === "granted" ? "on" : "off";
  const swReg = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(() => no(new Error("sw")), 8000))]);
  async function enablePush() { // يُستدعى مباشرة من ضغطة الزر (شرط المتصفحات لطلب الإذن)
    let perm = "denied";
    try { perm = await Notification.requestPermission(); } catch (e) {}
    toast(perm !== "granted" ? t.nBlocked : (await subscribePush()) ? t.nDone : t.nFail);
    render();
  }
  async function subscribePush() {
    try {
      const reg = await swReg();
      const r = await fetch(RELAY + "/v1/vapid", { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
      if (!r.ok) return false;
      const key = H.unb64url((await r.json()).k);
      let sub = await reg.pushManager.getSubscription();
      const old = sub && sub.options && sub.options.applicationServerKey;
      if (old && hex(new Uint8Array(old)) !== hex(key)) { await sub.unsubscribe(); sub = null; } // مفتاح الخادم تغيّر
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
      if (!(await registerPush(sub, true))) return false;
      pushOn = true; localStorage.setItem("push", "1");
      return true;
    } catch (e) { console.error(e); return false; }
  }
  // يسجّل إن تغيّر العنوان أو قائمة الأصدقاء، أو مرّ يوم
  async function registerPush(sub, force) {
    const secrets = [];
    for (const id of knownPeers()) if (!(contacts[id] || {}).mute) secrets.push( // v0.9.5: صديق مكتوم لا نسجّل صندوقه، فلا تصل نبضة له
      hex(await boxSecret(id, false)));
    secrets.push(hex(me.introSecret));
    const s = hex(await sha256(enc.encode(sub.endpoint + "|" + secrets.slice().sort().join())));
    const last = (await get("push")) || {};
    if (!force && last.sig === s && Date.now() - last.at < 86400000) return true;
    const r = await post("/v1/push", { secrets: secrets.slice(-400), t: sub.endpoint, old: last.ep && last.ep !== sub.endpoint ? last.ep : "" });
    if (!r || !r.ok) return false;
    await put("push", { sig: s, at: Date.now(), ep: sub.endpoint });
    return true;
  }
  async function syncPush() {
    if (!me || pushState() !== "on" || Date.now() - pushAt < 10000) return;
    pushAt = Date.now();
    try {
      const sub = await (await swReg()).pushManager.getSubscription();
      // ألغاه المتصفح والإذن ما زال موجوداً: نشترك من جديد (وإن فشل نحاول بعد 10 دقائق)
      if (!(sub ? await registerPush(sub, false) : await subscribePush())) pushAt = Date.now() + 600000;
    } catch (e) { pushAt = Date.now() + 600000; }
  }
  async function disablePush() {
    pushOn = false; localStorage.removeItem("push");
    let ep = ((await get("push")) || {}).ep || "";
    try { const sub = await (await swReg()).pushManager.getSubscription(); if (sub) { ep = ep || sub.endpoint; await sub.unsubscribe(); } } catch (e) {}
    if (ep) await post("/v1/push", { secrets: [], t: "", old: ep });
    await delKey("push");
  }

  // ---------- الجروبات وقوائم البث (مطابق لأندرويد 0.7) ----------
  const newConvId = (p) => p + hex(H.rand(16));
  const memberOfContact = (c) => ({ id: c.id, name: c.name, pub: c.pub });

  async function createGroup(name, ids) {
    const clean = name.trim().slice(0, 40);
    const mem = [{ id: me.id, name: me.name, pub: b64(me.pub) }, ...ids.filter((i) => contacts[i]).map((i) => memberOfContact(contacts[i]))];
    if (!clean || mem.length < 2) return;
    const g = { id: newConvId("G:"), name: clean, admin: me.id, members: mem, v: 1, left: false };
    groups[g.id] = g; await saveGroups();
    await queueInfo(g);
    openChat(g.id);
  }
  async function updateGroup(gid, name, ids) {
    const g = groups[gid];
    if (!g || g.admin !== me.id || g.left) return;
    const keep = g.members.filter((x) => x.id === me.id || ids.includes(x.id));
    const added = ids.filter((i) => !keep.some((x) => x.id === i) && contacts[i]).map((i) => memberOfContact(contacts[i]));
    const removed = g.members.filter((x) => x.id !== me.id && !ids.includes(x.id)).map((x) => x.id);
    const ng = { ...g, name: name.trim().slice(0, 40) || g.name, members: [...keep, ...added], v: g.v + 1 };
    groups[gid] = ng;
    gout = gout.filter((o) => !(removed.includes(o.to) && msgs.some((x) => x.id === o.m && x.peer === gid)));
    await saveGroups();
    await queueInfo(ng, removed);
    view = { name: "ginfo", id: gid }; render();
  }
  async function leaveGroup(gid) {
    const g = groups[gid];
    if (!g || g.left) return;
    const gh = gid.slice(2), others = g.members.filter((x) => x.id !== me.id);
    gout = gout.filter((o) => !msgs.some((x) => x.id === o.m && x.peer === gid));
    if (g.admin === me.id && others.length) {
      const ng = { ...g, admin: others[0].id, members: others, v: g.v + 1 };
      groups[gid] = { ...ng, left: true };
      await queueInfo(ng);
    } else {
      groups[gid] = { ...g, left: true };
      await queueOut("leave:" + gh, others.map((x) => x.id), JSON.stringify({ k: "gleave", g: gh }));
    }
    await saveGroups(); await saveGout();
  }
  async function createList(name, ids) {
    const clean = name.trim().slice(0, 40), mem = [...new Set(ids.filter((i) => contacts[i]))];
    if (!clean || !mem.length) return;
    const l = { id: newConvId("L:"), name: clean, members: mem };
    lists[l.id] = l; await saveGroups(); openChat(l.id);
  }
  async function updateList(id, name, ids) {
    const l = lists[id]; if (!l) return;
    const mem = [...new Set(ids.filter((i) => contacts[i]))]; if (!mem.length) return;
    lists[id] = { ...l, name: name.trim().slice(0, 40) || l.name, members: mem };
    await saveGroups(); view = { name: "ginfo", id }; render();
  }
  async function deleteConversation(id) {
    if (id.startsWith("G:")) { if (groups[id] && !groups[id].left) await leaveGroup(id); delete groups[id]; }
    if (id.startsWith("L:")) delete lists[id];
    for (const x of msgs.filter((y) => y.peer === id)) if (x.kind !== "TEXT") await delKey("m:" + x.id);
    msgs = msgs.filter((y) => y.peer !== id);
    await saveMsgs(); await saveGroups();
    view = { name: "home" }; render();
  }

  async function broadcast(lid, body, kind, bytes, dur) {
    const l = lists[lid]; if (!l) return;
    for (const id of l.members.filter((i) => contacts[i])) {
      if (!bytes) await sendText(id, body); else await sendMedia(id, kind, bytes, dur, body);
    }
    const x = { id: crypto.randomUUID(), peer: lid, out: true, body, ts: Date.now(), st: "S", kind, dur: dur || 0, exp: 0, ...(isFile(kind) ? { sz: bytes.length } : {}) };
    if (bytes) await put("m:" + x.id, bytes);
    msgs.push(x); await saveMsgs();
  }
  async function sendGroupMessage(gid, body, kind, bytes, dur, re) {
    const g = groups[gid]; if (!g || g.left) return;
    const x = { id: crypto.randomUUID(), peer: gid, out: true, body, ts: Date.now(), st: "P", kind, dur: dur || 0, exp: 0, from: me.id, ...(re ? { re } : {}), ...(isFile(kind) ? { sz: bytes.length } : {}) };
    if (bytes) await put("m:" + x.id, bytes);
    msgs.push(x); await saveMsgs(); sentNow();
    const to = g.members.map((y) => y.id).filter((i) => i !== me.id);
    if (!to.length) { x.st = "D"; await saveMsgs(); return; }
    await queueOut(x.id, to);
  }
  function groupInfoJson(g) {
    const admin = g.members.find((x) => x.id === g.admin);
    return { k: "ginfo", g: g.id.slice(2), n: g.name, a: admin ? admin.pub : "", m: g.members.map((x) => ({ n: x.name, k: x.pub })), v: g.v };
  }
  async function queueInfo(g, extra = []) {
    const to = [...new Set([...g.members.map((x) => x.id), ...extra])].filter((i) => i !== me.id);
    await queueOut("info:" + g.id.slice(2), to, JSON.stringify(groupInfoJson(g)));
  }
  async function queueOut(mid, to, payload = "") {
    for (const tt of to) { gout = gout.filter((o) => !(o.m === mid && o.to === tt)); gout.push({ m: mid, to: tt, s: false, p: payload }); }
    await saveGout(); flushSoon();
  }
  async function flushGroupOut() {
    for (const o of gout.slice()) if (!o.s) await transmitGroup(o);
  }
  async function transmitGroup(o) {
    const key = o.m + ">" + o.to;
    if (inFlight.has(key) || !mayRetry(key)) return;
    // الصورة نفسها ما زالت تخرج: طلب الحذف بعدها، حتى لا يصل قبلها فتظهر عند صديقك
    if (o.m.startsWith("del:") && (inFlight.has(o.m.slice(4)) || inFlight.has(o.m.slice(4) + ">" + o.to))) return;
    let inners;
    if (o.p) { try { inners = [JSON.parse(o.p)]; } catch (e) { return dropOut(o); } }
    else {
      const x = msgs.find((y) => y.id === o.m); if (!x) return dropOut(o);
      const gh = x.peer.slice(2);
      if (isFile(x.kind) && contacts[o.to] && !contacts[o.to].files) return; // ينتظر تحديث همس لديه
      if (x.kind === "TEXT") inners = [{ k: "text", g: gh, id: x.id, body: x.body, ts: x.ts, ...(x.re ? { re: x.re } : {}) }];
      else {
        const bytes = await get("m:" + x.id); if (!bytes) return dropOut(o);
        const n = Math.ceil(bytes.length / chunkOf(x.kind));
        inners = [{ k: "media", g: gh, id: x.id, kind: x.kind, ts: x.ts, n, dur: x.dur || 0, ...(x.kind === "FILE" ? { nm: x.body } : {}) }];
        for (let i = 0; i < n; i++) inners.push({ k: "chunk", g: gh, id: x.id, i, d: b64(bytes.subarray(i * chunkOf(x.kind), (i + 1) * chunkOf(x.kind))) });
      }
    }
    try { peerPub(o.to); } catch (e) { return dropOut(o); }
    inFlight.add(key);
    const frames = [];
    for (const inner of inners) frames.push(await sealFrame(o.to, inner));
    await saveRatchets();
    const box = await boxId(await boxSecret(o.to, true)), ep = await epochTag(o.to);
    const real = o.p ? {} : { n: 1 }; // رسالة جروب حقيقية توقظ الهاتف؛ لا معلومات الجروب والحذف
    netSend(frames.map((f) => ({ box, data: f, ...real })), () => cancelled.has(o.m)).then((ok) => run(async () => {
      inFlight.delete(key);
      const e = gout.find((y) => y.m === o.m && y.to === o.to);
      if (!e || !isKnown(o.to) || ep !== (await epochTag(o.to))) return flushSoon();
      if (frames.length > 1) noteResult(key, ok);
      if (!ok) return;
      e.s = true; await saveGout();
      const x = msgs.find((y) => y.id === o.m);
      if (x && x.st === "P" && !gout.some((y) => y.m === o.m && !y.s)) { x.st = "S"; await saveMsgs(); }
      refresh();
    }));
  }
  async function dropOut(o) { gout = gout.filter((y) => !(y.m === o.m && y.to === o.to)); await saveGout(); }
  async function onGroupAck(from, id) {
    const n = gout.length;
    gout = gout.filter((o) => !(o.m === id && o.to === from));
    if (gout.length === n) return;
    await saveGout();
    if (!id.startsWith("info:") && !id.startsWith("leave:") && !id.startsWith("del:") && !id.startsWith("edit:") && !id.startsWith("react:") && !gout.some((o) => o.m === id)) {
      const x = msgs.find((y) => y.id === id); if (x && x.st !== "D") { x.st = "D"; await saveMsgs(); }
    }
  }
  const groupAck = (to, gh, id) => sendInner(to, { k: "ack", g: gh, id });

  async function handleGroupInner(from, inner) {
    const gh = String(inner.g || "");
    if (!/^[0-9a-f]{32}$/.test(gh)) return;
    const gid = "G:" + gh, g = groups[gid];
    switch (inner.k) {
      case "ginfo": {
        await groupAck(from, gh, "info:" + gh);
        const v = inner.v | 0 || 1;
        let adminPub; try { adminPub = unb64(inner.a); } catch (e) { return; }
        const adminId = await H.fingerprint(adminPub);
        if (!g) { if (adminId !== from || !contacts[from]) return; }
        else if (from !== g.admin || v <= g.v) return;
        const mem = [];
        for (const o of (Array.isArray(inner.m) ? inner.m : []).slice(0, 256)) {
          try {
            const pub = unb64(o.k); await H.importPub(pub);
            const id = await H.fingerprint(pub);
            if (!mem.some((x) => x.id === id)) mem.push({ id, name: String(o.n || "").replace(/\|/g, "").trim().slice(0, 30) || "?", pub: b64(pub) });
          } catch (e) {}
        }
        if (!mem.some((x) => x.id === adminId)) return;
        const stillIn = mem.some((x) => x.id === me.id);
        if (!g && !stillIn) return;
        groups[gid] = { id: gid, name: String(inner.n || "").trim().slice(0, 40) || "?", admin: adminId, members: mem, v, left: !stillIn };
        await saveGroups();
        if (!g) notify();
        break;
      }
      case "gleave": {
        await groupAck(from, gh, "leave:" + gh);
        if (!g || !g.members.some((x) => x.id === from)) return;
        const iAmAdmin = g.admin === me.id;
        const ng = { ...g, members: g.members.filter((x) => x.id !== from), v: iAmAdmin ? g.v + 1 : g.v };
        groups[gid] = ng;
        gout = gout.filter((o) => !(o.to === from && msgs.some((x) => x.id === o.m && x.peer === gid)));
        await saveGout(); await saveGroups();
        if (iAmAdmin && !g.left) await queueInfo(ng);
        break;
      }
      case "ack": await onGroupAck(from, String(inner.id || "")); break;
      case "gedit": { // عضو عدّل رسالته
        const mid = String(inner.id || "");
        if (!mid || mid.length > 64) return;
        await groupAck(from, gh, "edit:" + mid);
        if (g) await markEdited(gid, mid, from, String(inner.body || "").trim());
        break;
      }
      case "greact": { // عضو تفاعل مع رسالة
        const mid = String(inner.id || "");
        if (!mid || mid.length > 64) return;
        await groupAck(from, gh, "react:" + mid);
        if (g && !g.left && g.members.some((x) => x.id === from)) await markReact(gid, mid, from, String(inner.e || ""));
        break;
      }
      case "gdel": { // عضو حذف رسالته لدى الجميع
        const mid = String(inner.id || "");
        if (!mid || mid.length > 64) return;
        await groupAck(from, gh, "del:" + mid);
        if (incoming[gid + "|" + from + ":" + mid]) await dropPartial(gid + "|" + from + ":" + mid);
        if (g) await markDeleted(gid, mid, from);
        break;
      }
      case "text": case "media": case "chunk": {
        if (!g || g.left || !g.members.some((x) => x.id === from)) return;
        const id = String(inner.id || ""); if (!id || id.length > 64) return;
        if (inner.k === "text") {
          if (!msgs.some((x) => x.id === id)) {
            msgs.push({ id, peer: gid, out: false, body: String(inner.body || "").slice(0, MAX_TEXT), ts: +inner.ts || Date.now(), st: "R", kind: "TEXT", dur: 0, exp: 0, from, re: readRe(inner.re) });
            await saveMsgs(); notify();
          }
          await groupAck(from, gh, id);
        } else if (inner.k === "media") {
          const n = +inner.n;
          if (!okMedia(inner.kind, n)) return;
          if (msgs.some((x) => x.id === id)) return groupAck(from, gh, id);
          await beginIncoming(gid + "|" + from + ":" + id, { kind: inner.kind, ts: +inner.ts || Date.now(), dur: +inner.dur || 0, ttl: 0, parts: new Array(n), got: 0, name: inner.kind === "FILE" ? cleanName(inner.nm) : "" });
        } else {
          const key = gid + "|" + from + ":" + id, inc = incoming[key];
          if (!inc) return;
          const all = await addPart(key, +inner.i, inner.d);
          if (all) {
            await put("m:" + id, all);
            msgs.push({ id, peer: gid, out: false, body: inc.name || "", ts: inc.ts, st: "R", kind: inc.kind, dur: inc.dur, ...(isFile(inc.kind) ? { sz: all.length } : {}), exp: 0, from });
            await saveMsgs(); notify();
            await dropPartial(key);
            await groupAck(from, gh, id);
          }
        }
        break;
      }
    }
  }

  // ---------- الفحص الدوري ----------
  let polling = false, pollTimer = 0;
  // صفحة صفحة (3 ميجا): نعالج ونحفظ، ثم نحذف من الصندوق، ثم التالية. التنزيل نفسه خارج الطابور فلا يؤخر الكتابة
  async function pollOnce() {
    if (!me || polling) return;
    polling = true;
    try {
      const plan = [];
      for (const id of knownPeers()) plan.push([hex(await boxSecret(id, false)), id]);
      plan.push([hex(me.introSecret), null]);
      const secrets = plan.map((p) => p[0]);
      let after = 0, ok = false;
      for (let round = 0; round < 60; round++) {
        const r = await post("/v1/fetch", { secrets, after });
        if (!r) break;
        ok = true;
        const got = (r.items || []).sort((a, b) => a.id - b.id), acks = {};
        if (!got.length) break;
        after = got[got.length - 1].id;
        await run(async () => {
          for (const g of got) {
            const p = plan[g.i];
            if (!p) continue;
            (acks[p[0]] = acks[p[0]] || []).push(g.id);
            try { // إطار تالف لا يجوز أن يوقف استلام بقية الرسائل
              const j = JSON.parse(g.data);
              if (p[1] === null) { if (j.t === "intro") await handleIntro(j); }
              else if (isKnown(p[1])) await handleFrame(p[1], j);
            } catch (e) { console.error(e); }
          }
          refresh();
        });
        const items = Object.entries(acks).map(([secret, ids]) => ({ secret, ids }));
        if (items.length) await post("/v1/ack", { items });
        if (!r.more) break;
      }
      if (ok) { await run(flushOnline); syncPush(); }
    } catch (e) { console.error(e); } finally { polling = false; }
  }
  // أسرع والمحادثة مفتوحة أو خلال دقيقة بعد الإرسال (مثل أندرويد 0.8.2)
  const pollGap = () => (calls.hurry() ? 1000 : calls.busy() ? 2500 : view.name === "chat" || Date.now() - lastSendAt < 60000 ? 2500 : 6000);
  function schedulePoll(delay) {
    clearTimeout(pollTimer);
    if (document.visibilityState !== "visible" && !calls.busy()) return;
    pollTimer = setTimeout(async () => {
      await pollOnce();
      await run(async () => { sweep(); refresh(); });
      schedulePoll(pollGap());
    }, delay);
  }

  // ---------- عمليات المستخدم ----------
  async function createAccount(name) {
    const kp = await H.genKP();
    me = { name: name.trim().slice(0, 30), priv: kp.priv, pub: kp.pub, introSecret: H.rand(32) };
    await put("me", me);
    me.id = await H.fingerprint(me.pub);
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
  }

  async function ensurePresToken() {
    if (presToken) return;
    presToken = hex(H.rand(32)); presSent = []; await savePres();
  }

  async function myLink() {
    return H.LINK_BASE + H.encodeCard(me.name, me.pub, await myIntroBox());
  }

  async function addCard(card) {
    const id = await H.fingerprint(card.pub);
    if (id === me.id) return toast(t.self);
    if (contacts[id]) { if (contacts[id].hidden) { contacts[id].hidden = false; await saveContacts(); } openChat(id); return toast(t.exists); }
    contacts[id] = { id, name: card.name, pub: b64(card.pub), intro: card.intro, ttl: 0, read: Date.now(), byLink: true };
    requests = requests.filter((r) => r.id !== id);
    await saveContacts(); await saveRequests();
    toast(t.added(card.name));
    openChat(id);
    flushSoon(); schedulePoll(300);
  }

  async function acceptRequest(r) {
    contacts[r.id] = { id: r.id, name: r.name, pub: r.pub, intro: null, ttl: 0, read: Date.now(), byLink: true };
    requests = requests.filter((x) => x.id !== r.id);
    await saveContacts(); await saveRequests();
    openChat(r.id); schedulePoll(200);
  }

  async function sendText(id, text, replyId) {
    const body = text.trim().slice(0, MAX_TEXT);
    if (!body) return;
    if (id.startsWith("L:")) return broadcast(id, body, "TEXT", null, 0);
    const re = quoteOf(replyId ? msgs.find((y) => y.id === replyId && y.peer === id && !y.deleted) : null);
    if (id.startsWith("G:")) return sendGroupMessage(id, body, "TEXT", null, 0, re);
    const ttl = contacts[id].ttl || 0;
    msgs.push({ id: crypto.randomUUID(), peer: id, out: true, body, ts: Date.now(), st: "P", kind: "TEXT", dur: 0, exp: expiryFor(ttl), ...(re ? { re } : {}) });
    await saveMsgs(); flushSoon(); sentNow();
  }

  // للمجموعات الكبيرة حد أقل: كل عضو تصله نسخة مستقلة
  const maxFile = (id) => ((groups[id] ? groups[id].members.length - 1 : lists[id] ? lists[id].members.length : 1) > 5 ? 4000000 : MAX_FILE);
  async function sendMedia(id, kind, bytes, dur, name = "") {
    if (!bytes.length || bytes.length > (isFile(kind) ? MAX_FILE : CHUNK * MAX_CHUNKS)) return toast(t.tooBig);
    if (id.startsWith("L:")) return broadcast(id, name, kind, bytes, dur);
    if (id.startsWith("G:")) return sendGroupMessage(id, name, kind, bytes, dur);
    const ttl = contacts[id].ttl || 0;
    const x = { id: crypto.randomUUID(), peer: id, out: true, body: name, ts: Date.now(), st: "P", kind, dur: dur || 0, exp: expiryFor(ttl), ...(isFile(kind) ? { sz: bytes.length } : {}) };
    await put("m:" + x.id, bytes);
    msgs.push(x); await saveMsgs(); flushSoon(); sentNow();
  }
  function sentNow() { lastSendAt = Date.now(); schedulePoll(2500); }

  async function setTtl(id, s) {
    contacts[id].ttl = s; await saveContacts();
    await sendInner(id, { k: "ttl", s });
  }

  // إزالة صديق نهائياً (مثل أندرويد 0.9.0): إن كان معنا في جروب تبقى قناة الجروب
  async function removeFriend(id) {
    if (!contacts[id]) return;
    const inGroup = Object.values(groups).some((g) => !g.left && g.members.some((x) => x.id === id));
    for (const x of msgs.filter((y) => y.peer === id)) { if (inFlight.has(x.id)) cancelled.add(x.id); if (x.kind !== "TEXT") await delKey("m:" + x.id); }
    for (const k of Object.keys(incoming)) if (k.startsWith(id + ":")) await dropPartial(k);
    msgs = msgs.filter((y) => y.peer !== id);
    delete contacts[id];
    for (const l of Object.values(lists)) if (l.members.includes(id)) lists[l.id] = { ...l, members: l.members.filter((x) => x !== id) };
    if (!inGroup) {
      gout = gout.filter((o) => o.to !== id); await saveGout();
      delete ratchets[id]; delete meta[id]; delete statics[id];
    }
    presSent = presSent.filter((x) => x !== id); delete netSeen[id];
    await saveMsgs(); await saveContacts(); await saveRatchets(); await saveGroups(); await savePres();
  }
  // حذف المحادثة فقط: الصديق يبقى في «الأصدقاء» وتعود المحادثة مع أول رسالة
  async function deleteChat(id) {
    for (const x of msgs.filter((y) => y.peer === id)) if (x.kind !== "TEXT") await delKey("m:" + x.id);
    msgs = msgs.filter((y) => y.peer !== id);
    if (contacts[id]) contacts[id].hidden = true;
    await saveMsgs(); await saveContacts();
  }

  function sweep() {
    const now = Date.now();
    const gone = msgs.filter((x) => x.exp && x.exp <= now);
    if (!gone.length) return;
    gone.forEach((x) => { if (x.kind !== "TEXT") delKey("m:" + x.id); });
    msgs = msgs.filter((x) => !(x.exp && x.exp <= now));
    saveMsgs();
  }

  // ---------- الصور والصوت ----------
  // عادية: 1600 بكسل بجودة 0.8 — أصلية (HD): حتى 4096 بكسل بأعلى جودة تتسع في حد الإرسال.
  // في الحالتين إعادة الرسم تحذف EXIF (الموقع الجغرافي وغيره).
  async function compressImage(file, hd) {
    let src;
    try { src = await createImageBitmap(file, { imageOrientation: "from-image" }); }
    catch (e) { src = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); }); }
    let side = hd ? 4096 : 1600, q = hd ? 0.92 : 0.8;
    const limit = 4600000;
    for (;;) {
      const w = src.width, h = src.height, k = Math.min(1, side / Math.max(w, h));
      const c = document.createElement("canvas");
      c.width = Math.round(w * k); c.height = Math.round(h * k);
      c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
      const blob = await new Promise((res) => c.toBlob(res, "image/jpeg", q));
      if (!hd || blob.size <= limit) return new Uint8Array(await blob.arrayBuffer());
      if (q > 0.77) q -= 0.08; else { side = Math.round(Math.max(c.width, c.height) * 0.8); q = 0.88; }
    }
  }

  // ---------- الفيديو والملفات (v0.11) ----------
  // حذف الموقع وبيانات الجهاز من MP4/MOV: نحوّل صناديقها إلى «free» ونملؤها أصفاراً، دون تغيير حجم الملف
  function scrubMp4(b) {
    const dv = new DataView(b.buffer, b.byteOffset, b.length), type = (p) => String.fromCharCode(b[p], b[p + 1], b[p + 2], b[p + 3]);
    const walk = (p, end, depth) => {
      let moov = false;
      while (p + 8 <= end) {
        let len = dv.getUint32(p), head = 8; const ty = type(p + 4);
        if (len === 1) { if (p + 16 > end) return false; len = dv.getUint32(p + 8) * 4294967296 + dv.getUint32(p + 12); head = 16; } else if (len === 0) len = end - p;
        if (len < head || len > end - p) return false;
        if (["udta", "meta", "uuid", "XMP_"].includes(ty)) { b.set([102, 114, 101, 101], p + 4); b.fill(0, p + head, p + len); }
        else if ((ty === "moov" && depth === 0) || (ty === "trak" && depth === 1)) { if (!walk(p + head, p + len, depth + 1)) return false; if (ty === "moov") moov = true; }
        p += len;
      }
      return depth > 0 || moov;
    };
    return b.length > 16 && type(4) === "ftyp" && walk(0, b.length, 0);
  }
  const videoDur = (blob) => new Promise((res) => {
    const v = document.createElement("video"), u = URL.createObjectURL(blob), end = (d) => { clearTimeout(h); URL.revokeObjectURL(u); res(d); };
    const h = setTimeout(() => end(0), 6000);
    v.preload = "metadata"; v.muted = true; v.onloadedmetadata = () => end(isFinite(v.duration) ? Math.round(v.duration * 1000) : 0); v.onerror = () => end(0); v.src = u;
  });
  async function pickedVideo(id, f) {
    const max = maxFile(id);
    if (f.size > max) return toast(t.videoBig(max / 1e6));
    const b = new Uint8Array(await f.arrayBuffer());
    if (!scrubMp4(b)) return toast(t.videoBad); // صيغة لا نستطيع حذف الموقع منها
    await sendMedia(id, "VIDEO", b, await videoDur(new Blob([b], { type: "video/mp4" })));
    refresh(true);
  }
  async function pickedFile(id, f) {
    const max = maxFile(id), name = cleanName(f.name);
    if (f.size > max) return toast(t.tooBigMax(max / 1e6));
    if (!f.size) return toast(t.videoBad);
    dialog(t.fileQ, el("div", {}, el("b", { class: "fname", dir: "auto" }, name), el("p", { class: "muted small" }, el("bdi", { dir: "ltr" }, sizeText(f.size))), el("p", { class: "muted small" }, t.fileNote)),
      [[t.cancel], [t.send, () => run(async () => { await sendMedia(id, "FILE", new Uint8Array(await f.arrayBuffer()), 0, name); refresh(true); }), "primary"]]);
  }
  async function saveMedia(x) {
    const u = await mediaUrl(x); if (!u) return;
    const a = el("a", { href: u, download: x.kind === "FILE" ? cleanName(x.body) : "hams-" + x.ts + (x.kind === "VIDEO" ? ".mp4" : ".jpg") });
    document.body.append(a); a.click(); a.remove();
  }
  function fileDialog(x) {
    dialog(null, el("div", {}, el("b", { class: "fname", dir: "auto" }, x.body), el("p", { class: "muted small" }, el("bdi", { dir: "ltr" }, sizeText(x.sz || 0))), el("p", { class: "small" }, isProgram(x.body) ? t.fileProgram : t.fileOpenNote)),
      [[t.cancel], [t.fileSave, () => saveMedia(x), "primary"]]);
  }

  let rec = null;
  async function toggleRecord(id) {
    if (rec) { rec.r.stop(); return; }
    if (calls.busy()) return;
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return toast(t.micDenied); }
    const type = ["audio/mp4", "audio/aac", "audio/webm"].find((x) => window.MediaRecorder && MediaRecorder.isTypeSupported(x));
    const r = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const parts = [], start = Date.now();
    r.ondataavailable = (e) => e.data.size && parts.push(e.data);
    r.onstop = async () => {
      stream.getTracks().forEach((x) => x.stop());
      clearTimeout(rec && rec.timer); rec = null; render();
      const bytes = new Uint8Array(await new Blob(parts).arrayBuffer());
      if (Date.now() - start > 700) run(() => sendMedia(id, "VOICE", bytes, Date.now() - start));
    };
    r.start();
    rec = { r, timer: setTimeout(() => r.state === "recording" && r.stop(), 5 * 60 * 1000) };
    render();
  }

  const blobUrls = {};
  async function mediaUrl(x) {
    if (blobUrls[x.id]) return blobUrls[x.id];
    const b = await get("m:" + x.id);
    if (!b) return null;
    const type = x.kind === "FILE" ? "application/octet-stream" : x.kind === "VIDEO" ? "video/mp4" : x.kind === "IMAGE" ? "image/jpeg" : (b[4] === 0x66 && b[5] === 0x74 ? "audio/mp4" : "audio/webm");
    return (blobUrls[x.id] = URL.createObjectURL(new Blob([b], { type })));
  }

  // ---------- الواجهة ----------
  const $ = (s) => document.querySelector(s);
  const el = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) e.append(kid.nodeType ? kid : document.createTextNode(kid));
    return e;
  };
  let view = { name: "home" };
  let draft = {};
  function toast(msg) {
    const d = el("div", { class: "toast" }, msg);
    document.body.append(d);
    setTimeout(() => d.remove(), 2600);
  }
  function dialog(title, body, buttons) {
    const bg = el("div", { class: "dlg-bg" });
    const close = () => bg.remove();
    bg.append(el("div", { class: "dlg", role: "dialog" },
      title && el("h3", {}, title), body,
      el("div", { class: "dlg-btns" }, buttons.map(([label, fn, cls]) => el("button", { class: cls || "text", onclick: () => { close(); fn && fn(); } }, label)))));
    bg.addEventListener("click", (e) => { if (e.target === bg) close(); });
    document.body.append(bg);
    return bg;
  }
  const fmtTime = (ts) => new Date(ts).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
  const convOf = (id) => contacts[id] || groups[id] || lists[id];
  const unread = (id) => msgs.filter((x) => x.peer === id && !x.out && x.ts > ((convOf(id) || {}).read || 0)).length;
  const initial = (n) => (n || "?").trim().charAt(0).toUpperCase();

  // المحادثة مفتوحة أمام المستخدم فعلاً (وليست في صفحة مخفية)
  const seeing = (id) => view.name === "chat" && view.id === id && document.visibilityState === "visible";
  function notify() {
    const n = [...Object.keys(contacts), ...Object.keys(groups)].reduce((s, id) => s + (seeing(id) ? 0 : unread(id)), 0) + requests.length;
    document.title = (n ? `(${n}) ` : "") + t.app;
    try { if (navigator.setAppBadge) n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); } catch (e) {}
  }

  // تحديث خفيف: لا نعيد بناء الشاشة (حتى لا تُغلق لوحة المفاتيح) إلا إذا تغيّر شيء
  let lastSig = "";
  const sig = () => [view.name, view.id, online, msgs.length, msgs.map((x) => x.st + (x.deleted ? "x" : "") + (x.ed ? "e" + x.ed : "") + (x.rx ? JSON.stringify(x.rx) : "")).join(""), requests.length,
    Object.values(contacts).map((c) => c.id + c.ttl + c.name + (c.hidden ? "h" : "") + (c.pres ? "p" : "")).join(),
    Object.values(groups).map((g) => g.id + g.v + g.left + g.name).join(), Object.values(lists).map((l) => l.id + l.name + l.members.length).join()].join("|");
  function refresh(bottom) {
    const s = sig();
    if (s === lastSig) return;
    if (view.name === "chat" && contacts[view.id] && $(".chat") && $(".chat").dataset.id === view.id ||
        view.name === "chat" && (groups[view.id] || lists[view.id]) && $(".chat") && $(".chat").dataset.id === view.id && $(".chat").dataset.v === convSig(view.id)) {
      const box = $(".msgs"), nodes = chatList(view.id).map(bubbleNode), top = box.scrollTop;
      const same = nodes.length === box.children.length && nodes.every((n, i) => n === box.children[i]);
      if (bottom) stick = true;
      if (!same) { const keep = stick; box.replaceChildren(...nodes); stick = keep; box.scrollTop = top; }
      const c = convOf(view.id), ban = $(".chat .banner.soft");
      if (ban && contacts[view.id]) ban.textContent = c.ttl ? t.ttlBanner(t.ttlNames[c.ttl] || c.ttl + "s") : "";
      if (ban && contacts[view.id]) ban.hidden = !c.ttl;
      toEnd();
      if (seeing(view.id)) c.read = Date.now();
      lastSig = s; notify();
      return;
    }
    render();
  }

  function openChat(id) { view = { name: "chat", id }; render(true); seenLoop(); schedulePoll(300); }

  function isIos() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  const standalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;

  function render(scrollEnd) {
    const app = $("#app");
    const keepScroll = view.name === "chat" && !scrollEnd && $(".msgs") ? $(".msgs").scrollTop : null;
    const wasEnd = scrollEnd || keepScroll === null || stick;
    const active = document.activeElement && document.activeElement.id;
    app.replaceChildren(!me ? onboarding()
      : view.name === "chat" && convOf(view.id) ? chat(view.id)
      : view.name === "ginfo" && convOf(view.id) ? groupInfo(view.id)
      : view.name === "pick" ? pick(view.kind, view.id)
      : view.name === "settings" ? settings() : home());
    if (view.name === "chat") {
      const box = $(".msgs");
      stick = wasEnd;
      if (box) box.scrollTop = stick ? box.scrollHeight : keepScroll;
      watchBox();
      if (convOf(view.id) && seeing(view.id)) convOf(view.id).read = Date.now();
      if (active === "composer") { const c = $("#composer"); c && (c.focus(), c.setSelectionRange(c.value.length, c.value.length)); }
    }
    lastSig = sig();
    notify();
  }

  function onboarding() {
    const input = el("input", { id: "name", maxlength: 30, placeholder: t.yourName, autocomplete: "off" });
    const go = async () => { if (!input.value.trim()) return input.focus(); await createAccount(input.value); await ensurePresToken(); render(); processPending(); schedulePoll(100); heartbeat(); };
    input.addEventListener("keydown", (e) => e.key === "Enter" && go());
    return el("div", { class: "onb" },
      el("img", { src: "icon-192.png", class: "logo", alt: "" }),
      el("h1", {}, t.app), el("p", { class: "muted" }, t.tagline),
      input, el("button", { class: "primary", onclick: go }, t.start),
      isIos() && !standalone() ? el("div", { class: "hint" }, el("b", {}, t.installTitle), el("p", {}, t.installIos)) : null,
      el("button", { class: "text small", onclick: () => { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem("lang", lang); applyLang(); render(); } }, lang === "ar" ? "English" : "العربية"));
  }

  function home() {
    const ids = [...Object.keys(contacts).filter(showInChats), ...Object.keys(groups), ...Object.keys(lists)].sort((a, b) => lastTs(b) - lastTs(a));
    return el("div", { class: "screen" },
      el("header", {}, el("h2", {}, t.app),
        el("button", { class: "icon", "aria-label": t.settings, onclick: () => { view = { name: "settings" }; render(); } }, "⚙︎")),
      !online ? el("div", { class: "banner" }, t.offline) : null,
      isIos() && !standalone() ? el("div", { class: "hint" }, el("b", {}, t.installTitle), el("p", {}, t.installIos)) : null,
      pushState() === "off" && localStorage.getItem("pushHide") !== "1" && (requests.length || Object.keys(contacts).length) ? el("div", { class: "hint" }, el("p", {}, t.nCard),
        el("div", { class: "row" }, el("button", { class: "text", onclick: enablePush }, t.enable),
          el("button", { class: "text muted", onclick: () => { localStorage.setItem("pushHide", "1"); render(); } }, t.hide))) : null,
      el("div", { class: "actions" },
        el("button", { class: "primary", onclick: showMyLink }, t.myLink),
        el("button", { class: "ghost", onclick: showAddLink }, t.addLink)),
      el("div", { class: "actions small-actions" },
        el("button", { class: "text", onclick: () => { view = { name: "pick", kind: "G" }; render(); } }, "👥 " + t.newGroup),
        el("button", { class: "text", onclick: () => { view = { name: "pick", kind: "L" }; render(); } }, "📢 " + t.newList),
        el("button", { class: "text", onclick: friendsDialog }, "👤 " + t.friends)),
      requests.map((r) => el("div", { class: "card req" },
        el("b", {}, t.reqTitle(r.name)), el("p", { class: "muted" }, t.reqSub),
        el("div", { class: "row" },
          el("button", { class: "primary", onclick: () => run(() => acceptRequest(r)) }, t.accept),
          el("button", { class: "ghost", onclick: async () => { requests = requests.filter((x) => x.id !== r.id); await saveRequests(); render(); } }, t.ignore)))),
      ids.length ? el("ul", { class: "list" }, ids.map((id) => {
        const name = convName(id), last = chatList(id).pop(), u = unread(id);
        const who = last && id.startsWith("G:") && !last.out ? memberName(id, last.from) + ": " : "";
        return el("li", { onclick: () => openChat(id) },
          el("span", { class: "avatar" }, id.startsWith("G:") ? "👥" : id.startsWith("L:") ? "📢" : initial(name)),
          el("div", { class: "grow" }, el("b", { class: "ellip" }, name + ((contacts[id] || {}).mute ? " 🔕" : "")),
            el("div", { class: "muted ellip" }, last ? who + (last.kind === "CALL" ? "📞 " + callText(last) : last.kind === "IMAGE" ? "📷 " + t.photo : last.kind === "VOICE" ? "🎤 " + t.voice : last.kind === "VIDEO" ? "🎥 " + t.video : last.kind === "FILE" ? "📎 " + last.body : last.body) : "")),
          u ? el("span", { class: "badge" }, String(u)) : last ? el("span", { class: "muted small" }, fmtTime(last.ts)) : null);
      })) : el("p", { class: "empty muted" }, t.noChats));
  }
  const showInChats = (id) => !contacts[id].hidden || msgs.some((x) => x.peer === id);
  const shortId = (id) => (id.slice(0, 4) + " " + id.slice(4, 8)).toUpperCase();
  function confirmRemove(id) {
    const c = contacts[id]; if (!c) return;
    dialog(null, el("p", {}, t.removeFriendQ(c.name)), [[t.cancel], [t.removeFriend, () => run(async () => { await removeFriend(id); view = { name: "home" }; render(); }), "danger"]]);
  }
  function friendsDialog() {
    const fs = Object.values(contacts).sort((a, b) => a.name.localeCompare(b.name));
    const body = fs.length ? el("ul", { class: "list friends" }, fs.map((c) => el("li", {},
        el("span", { class: "avatar sm" }, initial(c.name)),
        el("div", { class: "grow", onclick: (e) => { e.target.closest(".dlg-bg").remove(); openChat(c.id); } },
          el("b", { class: "ellip" }, c.name), el("div", { class: "muted small mono" }, shortId(c.id))),
        el("button", { class: "icon", "aria-label": t.removeFriend, onclick: (e) => { e.target.closest(".dlg-bg").remove(); confirmRemove(c.id); } }, "🗑"))))
      : el("p", { class: "muted" }, t.noFriends);
    dialog(t.friends, body, [[t.close]]);
  }
  // المحادثة عند آخرها تبقى عند آخرها حتى بعد أن تكتمل الصور وتزيد الطول
  let stick = true;
  const toEnd = () => { const box = $(".msgs"); if (box && stick) box.scrollTop = box.scrollHeight; };
  // لوحة المفاتيح (أو الإيموجي أو كبر خانة الكتابة) تُصغّر المحادثة: نرفع الرسائل بالقدر نفسه
  let boxH = 0, boxOf = null;
  const boxWatch = window.ResizeObserver ? new ResizeObserver(() => {
    const box = $(".msgs"); if (!box) return;
    const n = box.clientHeight, d = boxOf === box ? boxH - n : 0; boxOf = box; boxH = n;
    if (stick) toEnd(); else if (d) box.scrollTop += d;
  }) : null;
  function watchBox() { if (!boxWatch) return; boxWatch.disconnect(); boxOf = null; const box = $(".msgs"); if (box) boxWatch.observe(box); }
  // سفاري على آيفون لا يُصغّر الصفحة عند فتح لوحة المفاتيح بل يدفعها للأعلى، فنضبط ارتفاعها بأنفسنا
  if (window.visualViewport) {
    const vv = window.visualViewport, fit = () => {
      const up = vv.scale < 1.01 && window.innerHeight - vv.height > 100, app = $("#app");
      app.style.height = up ? vv.height + "px" : ""; document.body.classList.toggle("kb", up);
      if (up && (window.scrollY || vv.offsetTop)) window.scrollTo(0, 0);
    };
    vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit);
  }
  const chatList = (id) => msgs.filter((x) => x.peer === id).sort((a, b) => a.ts - b.ts);
  const lastTs = (id) => { const l = msgs.filter((x) => x.peer === id).pop(); return l ? l.ts : 0; };

  async function showMyLink() {
    const link = await myLink();
    const doShare = async () => {
      const text = t.shareText(link);
      if (navigator.share) { try { await navigator.share({ text }); } catch (e) {} }
      else { await navigator.clipboard.writeText(text); toast(t.copied); }
    };
    dialog(t.myLink, el("p", {}, t.linkWarn), [
      [t.cancel],
      [t.copy, async () => { await navigator.clipboard.writeText(link); toast(t.copied); }],
      [t.share, doShare, "primary"],
    ]);
  }

  function showAddLink() {
    const ta = el("textarea", { rows: 3, placeholder: t.pasteLink });
    if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then((x) => { if (/hams/.test(x)) ta.value = x.trim(); }).catch(() => {});
    dialog(t.addLink, ta, [[t.cancel], [t.add, () => {
      const card = H.decodeAny(ta.value);
      if (!card) return toast(t.badLink);
      run(() => addCard(card));
    }, "primary"]]);
    setTimeout(() => ta.focus(), 50);
  }

  // ---------- الإيموجي والعبارات (v0.9.5) ----------
  const ANIM = "😀 😁 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😋 😜 🤪 😎 🤩 🤔 🤗 🤭 😐 🙄 😏 😴 😌 😔 😢 😭 😡 😱 😳 🥺 😷 🤒 🙈 👍 👎 👌 ✌️ 🤞 👋 🤝 🙏 👏 💪 👀 ❤️ 🧡 💛 💚 💙 💜 🖤 💕 💯 🔥 ✨ ⭐ 🌧️ 🌹 🌷 🌿 🎉 🎂 🎁 🎈 🏆 ☕ 🍵 🍕 🍔 🍎 ⚽ 📷 💻 🚗 ✈️ 🏠 🛒 ⏰ ✅ ❌ ❓ ❗ 😅 🥳 😮 🤯 😈 👻 🤖 🙌 🫶 🚀 ⚡ 🎊 🤲 😤 🫡 🦋 🌸".split(" "); // لها حركة في emoji-anim.json
  const STILL = "🤦 🤷 💔 🌙 ☀️ 🍰 🎮 🎵 📞 📍 🏥 🕌 💼 💰 🇯🇴 🇵🇸".split(" ");
  let panel = "", phrases = null; // phrases = null: القائمة الجاهزة بلغة الواجهة
  const savePhrases = async (l) => { phrases = l.slice(0, 60); await put("phrases", phrases); };
  // حتى 3 إيموجي بلا كلام: تظهر كبيرة
  // [] إن كان فيه غير الإيموجي
  const emojiParts = (x) => {
    const v = String(x).trim();
    if (!v || v.length > 40 || !/^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|\u200d|\ufe0f)+$/u.test(v)) return [];
    if (window.Intl && Intl.Segmenter) return [...new Intl.Segmenter().segment(v)].map((s) => s.segment);
    return v.length <= 6 ? [v] : [];
  };
  const emojiOnly = (x) => { const n = emojiParts(x).length; return n > 0 && n <= 3; };

  // ---------- الإيموجي المتحرك (v0.10.1) ----------
  // كل الحركات في ملف واحد من موقعنا نفسه: لا يُطلب إيموجي بعينه، فلا يعرف أحد ماذا وصلك
  const animKey = (e) => e.replace(/\ufe0f/g, ""), ANIM_SET = new Set(ANIM.map(animKey));
  const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)");
  let animLoad = null;
  const loadAnim = () => animLoad || (animLoad = Promise.all([
    fetch("emoji-anim.json?v=1").then((r) => { if (!r.ok) throw new Error("anim"); return r.json(); }),
    new Promise((ok, no) => { const s = document.createElement("script"); s.src = "lottie.js?v=1"; s.onload = ok; s.onerror = no; document.head.append(s); }),
  ]).then(([j]) => j).catch((e) => { animLoad = null; throw e; }));
  // يتحرك مرتين عند ظهوره ثم يثبت، ومن جديد بالضغط. خارج الشاشة نحذف الرسم ونُبقي الإيموجي العادي
  async function playEmoji(n, again) {
    if (n._a) { if (again) { n._a.loop = 0; n._a.goToAndPlay(0, true); } return; }
    if (n._busy) return; n._busy = true;
    try {
      const all = await loadAnim(), data = all[n.dataset.e];
      if (!data || !n._seen || !n.isConnected) return;
      const box = el("span", { class: "lot" }); n.append(box);
      const a = window.lottie.loadAnimation({ container: box, renderer: "svg", loop: 1, autoplay: true, animationData: JSON.parse(data[1]), rendererSettings: { preserveAspectRatio: "xMidYMid meet" } });
      n._a = a; a.addEventListener("DOMLoaded", () => n.classList.add("live"));
      a.addEventListener("complete", () => n._a === a && a.goToAndStop(data[0], true)); // لقطة كاملة (نهاية 🎉 مثلاً بلا قصاصات)
    } catch (e) {} finally { n._busy = false; }
  }
  function stopEmoji(n) { if (!n._a) return; n._a.destroy(); n._a = null; n.classList.remove("live"); const b = n.querySelector(".lot"); if (b) b.remove(); }
  const seen = window.IntersectionObserver ? new IntersectionObserver((es) => es.forEach((e) => {
    e.target._seen = e.isIntersecting;
    if (e.isIntersecting) { if (!(calm && calm.matches)) playEmoji(e.target); } else stopEmoji(e.target);
  })) : null;
  function bigEmoji(body) {
    const parts = emojiParts(body);
    return el("div", { class: "txt big" + (parts.length === 1 ? " one" : ""), dir: "auto" }, parts.map((p) => {
      const k = animKey(p);
      if (!seen || !ANIM_SET.has(k)) return el("span", { class: "ae" }, el("span", {}, p));
      const n = el("span", { class: "ae", "data-e": k, onclick: (e) => { e.stopPropagation(); n._seen = true; playEmoji(n, true); } }, el("span", {}, p));
      seen.observe(n); return n;
    }));
  }
  function insertText(v) {
    const ta = document.getElementById("composer"); if (!ta) return;
    const a = ta.selectionStart, b = ta.selectionEnd;
    if (ta.value.length - (b - a) + v.length > MAX_TEXT) return;
    ta.setRangeText(v, a, b, "end"); ta.dispatchEvent(new Event("input"));
  }
  function setPanel(p) {
    panel = p; const old = $(".emoji"), scr = $(".screen.chat"); if (old) old.remove();
    const btn = $(".emoji-btn"); if (btn) btn.classList.toggle("on", !!p);
    if (p && scr) scr.append(emojiPanel());
    toEnd();
  }
  function emojiPanel() {
    const list = phrases || t.phrases;
    const tab = (k, label) => el("button", { class: "tab" + (panel === k ? " sel" : ""), onclick: () => setPanel(k) }, label);
    return el("div", { class: "emoji" }, el("div", { class: "tabs" }, tab("e", t.emojiTab), tab("p", t.phrTab)),
      panel === "e" ? el("div", { class: "grid" }, el("div", { class: "gh" }, t.animTab), ANIM.map((e) => el("button", { onclick: () => insertText(e) }, e)), el("div", { class: "gh" }, t.restTab), STILL.map((e) => el("button", { onclick: () => insertText(e) }, e)))
        : el("div", { class: "phr" }, el("button", { class: "add", onclick: addPhrase }, "＋ " + t.phrAdd),
          list.map((p) => el("div", { class: "phr-row" }, el("button", { class: "grow", dir: "auto", onclick: () => insertText(p) }, p),
            el("button", { class: "icon muted", "aria-label": t.del + " " + p, onclick: () => run(async () => { await savePhrases(list.filter((x) => x !== p)); setPanel("p"); }) }, "✕")))));
  }
  function addPhrase() {
    const ta = el("textarea", { rows: 2, maxlength: 300, placeholder: t.phrHint });
    dialog(t.phrAdd, ta, [[t.cancel], [t.save, () => { const v = ta.value.trim(); if (v) run(async () => { await savePhrases([v, ...(phrases || t.phrases).filter((x) => x !== v)]); setPanel("p"); }); }, "primary"]]);
    setTimeout(() => ta.focus(), 50);
  }

  const convSig = (id) => { const g = groups[id] || lists[id]; return g ? String(g.v || 0) + (g.left ? "L" : "") + (g.members || []).length : ""; };

  function chat(id) {
    const c = contacts[id], g = groups[id], bl = lists[id];
    const list = chatList(id);
    const ta = el("textarea", { id: "composer", rows: 1, placeholder: t.typeMsg, maxlength: MAX_TEXT });
    ta.value = draft[id] || "";
    const grow = () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 140) + "px"; };
    ta.addEventListener("input", () => { draft[id] = ta.value; grow(); });
    ta.addEventListener("pointerdown", () => { if (panel && matchMedia("(pointer: coarse)").matches) setPanel(""); });
    setTimeout(grow, 0);
    const send = () => {
      const v = ta.value; if (!v.trim()) return;
      const ed = editing[id], rp = replyTo[id];
      draft[id] = ""; ta.value = ""; grow(); delete editing[id]; delete replyTo[id];
      run(async () => { if (ed) await editMessage(ed, v); else await sendText(id, v, rp); render(true); });
    };
    ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !isIos() && !/android/i.test(navigator.userAgent)) { e.preventDefault(); send(); } });
    const file = el("input", { type: "file", accept: "image/*", hidden: true });
    file.addEventListener("change", () => {
      const f = file.files[0]; file.value = ""; if (!f) return;
      // الجودة الأصلية تُرسل نسخة لكل عضو: لا نعرضها للمجموعات الكبيرة
      const many = groups[id] ? groups[id].members.length - 1 : lists[id] ? lists[id].members.length : 1;
      const go = (hd) => run(async () => { const b = await compressImage(f, hd); await sendMedia(id, "IMAGE", b); refresh(true); });
      if (many > 5) go(false);
      else dialog(t.imgQuality, el("p", { class: "muted small" }, t.imgNote), [[t.cancel], [t.imgHd, () => go(true)], [t.imgNormal, () => go(false), "primary"]]);
    });

    const vfile = el("input", { type: "file", accept: "video/*", hidden: true }), afile = el("input", { type: "file", hidden: true });
    vfile.addEventListener("change", () => { const f = vfile.files[0]; vfile.value = ""; if (f) run(() => pickedVideo(id, f)); });
    afile.addEventListener("change", () => { const f = afile.files[0]; afile.value = ""; if (f) pickedFile(id, f); });
    const attach = () => dialog(t.attach, el("div", { class: "attach-row" }, [["📷", t.photoNew, file], ["🎥", t.video, vfile], ["📎", t.file, afile]].map(([i, n, inp]) =>
      el("button", { onclick: (e) => { e.target.closest(".dlg-bg").remove(); inp.click(); } }, el("span", {}, i), n))), [[t.cancel]]);

    const back = el("button", { class: "icon", "aria-label": "back", onclick: () => { view = { name: "home" }; render(); } }, lang === "ar" ? "→" : "←");
    const openInfo = () => { view = { name: "ginfo", id }; render(); };
    const header = c ? el("header", {}, back,
        el("span", { class: "avatar sm" }, initial(c.name)),
        el("div", { class: "grow" }, el("b", {}, c.name),
          el("div", { class: "muted small pres-line", hidden: !presenceText(id) }, presenceText(id)),
          c.byLink ? el("div", { class: "muted small ellip" }, "\u2068" + shortId(id) + "\u2069 · " + t.unverified) : null),
        el("button", { class: "icon", "aria-label": t.callVoice, onclick: () => askCall(id) }, "📞"),
        c.mute || pushState() === "on" ? el("button", { class: "icon" + (c.mute ? " on" : ""), "aria-label": t.muteTitle, onclick: () => muteDialog(id) }, c.mute ? "🔕" : "🔔") : null,
        el("button", { class: "icon" + (c.ttl ? " on" : ""), "aria-label": t.ttl, onclick: () => ttlDialog(id) }, "⏱"),
        el("button", { class: "icon", "aria-label": t.delChat, onclick: () => dialog(null, el("p", {}, t.delChatQ), [[t.cancel],
          [t.removeFriend, () => confirmRemove(id)],
          [t.delChat, () => run(async () => { await deleteChat(id); view = { name: "home" }; render(); }), "danger"]]) }, "🗑"))
      : el("header", {}, back,
        el("span", { class: "avatar sm", onclick: openInfo }, g ? "👥" : "📢"),
        el("div", { class: "grow", onclick: openInfo }, el("b", { class: "ellip" }, convName(id)),
          el("div", { class: "muted small ellip" }, g ? (g.left ? t.leftNote : g.members.map((x) => x.id === me.id ? t.you : memberName(id, x.id)).join("، ")) : t.recipients(bl.members.length))),
        el("button", { class: "icon", "aria-label": "info", onclick: openInfo }, "ⓘ"));
    const barMsg = msgs.find((y) => y.id === (editing[id] || replyTo[id]) && !y.deleted);
    const bar = !barMsg || (g && g.left) ? null : el("div", { class: "replybar" },
      editing[id] ? el("div", { class: "grow" }, el("b", { class: "small accent" }, t.editingMsg), el("div", { class: "muted small ellip" }, barMsg.body))
        : quoteEl(id, quoteOf(barMsg), "grow"),
      el("button", { class: "icon", "aria-label": t.cancel, onclick: () => { if (editing[id]) draft[id] = ""; delete editing[id]; delete replyTo[id]; render(true); } }, "✕"));
    const composer = g && g.left ? el("div", { class: "composer muted center" }, t.leftNote) : el("div", { class: "composer" },
        file, vfile, afile,
        el("button", { class: "icon attach", "aria-label": t.attach, onclick: attach }, "📎"),
        rec ? null : el("button", { class: "icon emoji-btn" + (panel ? " on" : ""), "aria-label": t.emojiOpen, onclick: () => { setPanel(panel ? "" : "e"); if (!panel) ta.focus(); } }, "🙂"),
        rec ? el("button", { class: "rec grow", onclick: () => toggleRecord(id) }, "● " + t.recording) : ta,
        !rec && window.MediaRecorder ? el("button", { class: "icon", "aria-label": t.voice, onclick: () => toggleRecord(id) }, "🎤") : null,
        rec ? null : el("button", { class: "send", "aria-label": "send", onclick: send }, lang === "ar" ? "◀" : "▶"));
    return el("div", { class: "screen chat", "data-id": id, "data-v": convSig(id) }, header,
      c ? el("div", { class: "banner soft", hidden: !c.ttl }, c.ttl ? t.ttlBanner(t.ttlNames[c.ttl] || c.ttl + "s") : "")
        : el("div", { class: "banner soft" }, g ? t.groupNote : t.listNote),
      el("div", { class: "msgs", onscroll: (e) => { const b = e.target; stick = b.scrollHeight - b.scrollTop - b.clientHeight < 60; } }, list.map(bubbleNode)),
      bar, composer, panel && !rec && !(g && g.left) ? emojiPanel() : null);
  }

  // ---------- إنشاء/تعديل جروب أو قائمة ----------
  function pick(kind, editId) {
    const isG = kind === "G", ed = editId ? (isG ? groups[editId] : lists[editId]) : null;
    const sel = new Set(ed ? (isG ? ed.members.map((x) => x.id).filter((i) => i !== me.id) : ed.members) : []);
    const extra = isG && ed ? ed.members.filter((x) => x.id !== me.id && !contacts[x.id]) : [];
    const name = el("input", { maxlength: 40, placeholder: isG ? t.groupName : t.listName, value: ed ? ed.name : "" });
    const count = el("b", {}, t.chooseFriends(sel.size + extra.length));
    const btn = el("button", { class: "primary block" }, ed ? t.save : t.create);
    const upd = () => { count.textContent = t.chooseFriends(sel.size + extra.length); btn.disabled = !name.value.trim() || !(sel.size + extra.length); };
    name.addEventListener("input", upd);
    const friends = Object.values(contacts).sort((a, b) => a.name.localeCompare(b.name));
    btn.onclick = () => run(async () => {
      const ids = [...sel, ...extra.map((x) => x.id)];
      if (isG) ed ? await updateGroup(editId, name.value, ids) : await createGroup(name.value, ids);
      else ed ? await updateList(editId, name.value, ids) : await createList(name.value, ids);
    });
    setTimeout(upd, 0);
    return el("div", { class: "screen" },
      el("header", {},
        el("button", { class: "icon", onclick: () => { view = editId ? { name: "ginfo", id: editId } : { name: "home" }; render(); } }, lang === "ar" ? "→" : "←"),
        el("h2", { class: "grow" }, isG ? (ed ? t.editGroup : t.newGroup) : (ed ? t.editList : t.newList))),
      el("div", { class: "card" }, name, el("p", { class: "muted small" }, isG ? t.groupNote : t.listNote), count),
      friends.length ? el("ul", { class: "list picker" }, friends.map((f) => {
        const cb = el("input", { type: "checkbox" });
        cb.checked = sel.has(f.id);
        cb.addEventListener("change", () => { cb.checked ? sel.add(f.id) : sel.delete(f.id); upd(); });
        return el("li", { onclick: (e) => { if (e.target !== cb) { cb.checked = !cb.checked; cb.dispatchEvent(new Event("change")); } } },
          cb, el("span", { class: "avatar sm" }, initial(f.name)), el("b", { class: "grow ellip" }, f.name));
      }).concat(extra.map((x) => el("li", {}, el("span", { class: "avatar sm" }, initial(x.name)), el("span", { class: "grow muted" }, x.name)))))
        : el("p", { class: "empty muted" }, t.pickNoFriends),
      btn);
  }

  // ---------- معلومات الجروب / القائمة ----------
  function groupInfo(id) {
    const g = groups[id], bl = lists[id];
    const admin = g && g.admin === me.id && !g.left;
    const rows = g ? g.members.map((x) => el("li", {},
        el("span", { class: "avatar sm" }, initial(x.id === me.id ? me.name : memberName(id, x.id))),
        el("div", { class: "grow" }, el("b", {}, x.id === me.id ? t.you : memberName(id, x.id)),
          !contacts[x.id] && x.id !== me.id ? el("div", { class: "muted small" }, t.notFriend) : null),
        x.id === g.admin ? el("span", { class: "tag" }, t.admin) : null))
      : bl.members.map((mid) => el("li", {}, el("span", { class: "avatar sm" }, initial(convName(mid))), el("b", { class: "grow" }, convName(mid) || "?")));
    return el("div", { class: "screen" },
      el("header", {},
        el("button", { class: "icon", onclick: () => { view = { name: "chat", id }; render(true); } }, lang === "ar" ? "→" : "←"),
        el("h2", { class: "grow" }, g ? t.groupInfo : t.listInfo)),
      el("div", { class: "card center" },
        el("div", { class: "avatar big" }, g ? "👥" : "📢"),
        el("h3", {}, convName(id)),
        el("div", { class: "muted small" }, g ? t.members(g.members.length) : t.recipients(bl.members.length)),
        g && g.left ? el("div", { class: "muted small" }, t.leftNote) : null),
      el("ul", { class: "list" }, rows),
      admin || bl ? el("button", { class: "ghost block", onclick: () => { view = { name: "pick", kind: g ? "G" : "L", id }; render(); } }, g ? t.editGroup : t.editList) : null,
      g && !g.left
        ? el("button", { class: "danger block", onclick: () => dialog(t.leave, el("p", {}, t.leaveQ), [[t.cancel], [t.leave, () => run(async () => { await leaveGroup(id); render(); }), "danger"]]) }, t.leave)
        : el("button", { class: "danger block", onclick: () => dialog(null, el("p", {}, t.delConvQ), [[t.cancel], [t.del, () => run(() => deleteConversation(id)), "danger"]]) }, g ? t.delChat : t.delList));
  }

  const replyTo = {}, editing = {};
  function quoteEl(conv, re, cls) {
    const who = re.f && re.f === me.id ? t.you : conv.startsWith("G:") ? memberName(conv, re.f) : (contacts[re.f] ? contacts[re.f].name : convName(conv));
    const snip = re.k === "IMAGE" ? "📷 " + t.photo : re.k === "VOICE" ? t.voiceShort : re.k === "VIDEO" ? "🎥 " + t.video : re.k === "FILE" ? "📎 " + re.t : re.t;
    return el("div", { class: "quote " + (cls || ""), onclick: (e) => { e.stopPropagation();
      const target = document.querySelector('.msgs [data-mid="' + CSS.escape(re.i) + '"]');
      if (target) { target.scrollIntoView({ block: "center", behavior: "smooth" }); target.classList.add("flash"); setTimeout(() => target.classList.remove("flash"), 1200); } } },
      el("b", { class: "ellip" }, who), el("div", { class: "ellip2", dir: "auto" }, snip));
  }
  const focusComposer = () => setTimeout(() => { const c = $("#composer"); if (c) { c.focus(); c.setSelectionRange(c.value.length, c.value.length); } }, 30);
  function msgMenu(x) {
    const id = x.peer, btns = [[t.cancel]];
    if (isFile(x.kind) && !x.deleted) btns.push([t.fileSave, () => (x.kind === "FILE" ? fileDialog(x) : saveMedia(x))]);
    if (canDeleteForAll(x)) btns.push([t.delForAll, () => askDeleteForAll(x), "danger-text text"]);
    if (canEdit(x)) btns.push([t.edit, () => { editing[id] = x.id; delete replyTo[id]; draft[id] = x.body; render(true); focusComposer(); }]);
    if (canReply(x)) btns.push([t.reply, () => { replyTo[id] = x.id; if (editing[id]) draft[id] = ""; delete editing[id]; render(true); focusComposer(); }, "primary"]);
    const mine = (x.rx || {})[me.id];
    const row = canReply(x) ? el("div", { class: "rx-row", role: "group", "aria-label": t.reactTitle }, REACTS.map((e) => el("button", { class: mine === e ? "on" : "", "aria-label": e,
      onclick: (ev) => { ev.target.closest(".dlg-bg").remove(); run(async () => { await setReact(x.id, e); refresh(); }); } }, e))) : null;
    dialog(t.msgActions, el("div", {}, row, el("p", { class: "muted small ellip" }, x.kind === "TEXT" ? x.body : x.kind === "IMAGE" ? "📷 " + t.photo : x.kind === "VIDEO" ? "🎥 " + t.video : x.kind === "FILE" ? "📎 " + x.body : t.voiceShort)), btns);
  }
  function askDeleteForAll(x) {
    dialog(null, el("p", {}, t.delForAllQ), [[t.cancel], [t.delForAll, () => run(async () => { await deleteForAll(x.id); refresh(); }), "danger"]]);
  }
  function bubble(x) {
    const canDel = canDeleteForAll(x);
    let content;
    if (x.deleted) content = el("div", { class: "txt deleted" }, "🚫 " + t.msgDeleted);
    else if (x.kind === "CALL") content = el("div", { class: "txt" }, (x.body === "ok" ? "📞 " : "📵 ") + callText(x));
    else if (x.kind === "TEXT") content = el("div", {}, x.re ? quoteEl(x.peer, x.re) : null, !x.re && emojiOnly(x.body) ? bigEmoji(x.body) : el("div", { class: "txt", dir: "auto" }, x.body));
    else if (x.kind === "FILE") content = el("button", { class: "filebox", onclick: (e) => { e.stopPropagation(); if (!b._held) fileDialog(x); } }, el("span", { class: "fic" }, "📎"),
      el("span", { class: "fmeta" }, el("b", { class: "fname", dir: "auto" }, x.body), el("small", { dir: "ltr" }, sizeText(x.sz || 0))));
    else {
      const holder = el("div", { class: "media" });
      mediaUrl(x).then((u) => {
        if (!u) return;
        if (x.kind === "IMAGE") holder.append(el("img", { src: u, alt: t.photo, onload: toEnd, onclick: (e) => { e.stopPropagation();
          dialog(null, el("img", { src: u, class: "full" }), canDel ? [[t.delForAll, () => askDeleteForAll(x), "text danger-text"], [t.close]] : [[t.close]]); } }));
        else if (x.kind === "VIDEO") holder.append(el("video", { src: u + "#t=0.1", controls: true, playsinline: true, preload: "metadata", onloadedmetadata: toEnd, onclick: (e) => e.stopPropagation(),
          onerror: () => { if (!holder.querySelector(".vno")) { holder.replaceChildren(el("div", { class: "txt vno" }, "🎥 " + t.videoNoPlay)); } } }));
        else holder.append(el("audio", { src: u, controls: true, preload: "metadata", onclick: (e) => e.stopPropagation() }));
      });
      content = holder;
    }
    const sender = x.peer && x.peer.startsWith("G:") && !x.out ? el("div", { class: "who" }, memberName(x.peer, x.from)) : null;
    const tap = canDel || canReply(x);
    const b = el("div", { class: "b " + (x.out ? "out" : "in") + (tap ? " tappable" : "") + (x.rx ? " rxd" : ""), "data-mid": x.id, onclick: tap ? () => { if (!b._held) msgMenu(x); } : null }, sender, content,
      el("div", { class: "meta" }, metaText(x)), x.rx && !x.deleted ? rxChip(x) : null);
    if (tap) { // الضغط المطوّل يفتح القائمة أيضاً (الضغط على الإيموجي الكبير يحرّكه)
      let h = 0; const off = () => clearTimeout(h);
      b.addEventListener("pointerdown", () => { b._held = false; off(); h = setTimeout(() => { b._held = true; msgMenu(x); }, 500); });
      ["pointerup", "pointercancel", "pointerleave"].forEach((n) => b.addEventListener(n, off));
      b.addEventListener("contextmenu", (e) => { if (b._held) e.preventDefault(); });
    }
    return b;
  }
  // «👍 ❤️ 3»: كل إيموجي مرة، والعدد إن زاد عن واحد
  function rxChip(x) {
    const l = Object.values(x.rx), u = [...new Set(l)].slice(0, 4);
    const who = Object.entries(x.rx).map(([i, e]) => e + " " + (i === me.id ? t.you : x.peer.startsWith("G:") ? memberName(x.peer, i) : convName(i))).join("، ");
    return el("div", { class: "rx" + (x.rx[me.id] ? " mine" : ""), title: who, "aria-label": who }, u.join(""), l.length > 1 ? el("b", {}, String(l.length)) : null);
  }
  function metaText(x) {
    const status = x.out && !x.deleted && x.kind !== "CALL" ? (x.st === "D" ? "✓✓" : x.st === "S" ? "✓" : "🕓") : "";
    return (x.ed && !x.deleted ? t.edited + " · " : "") + (x.exp ? "⏱ " : "") + fmtTime(x.ts) + " " + status + (waitsUpdate(x) ? " " + t.waitUpdate : "");
  }
  // نعيد استخدام الفقاعة إن لم يتغير محتواها: لا تومض الصور ولا يتوقف الصوت ولا تقفز المحادثة مع كل تحديث
  const bubbles = new Map();
  function bubbleNode(x) {
    const s = JSON.stringify([lang, x.kind, x.dur, x.deleted, x.body, x.re, canDeleteForAll(x), canReply(x), x.from ? memberName(x.peer, x.from) : "", x.re ? memberName(x.peer, x.re.f) : "", x.rx]);
    let c = bubbles.get(x.id);
    if (!c || c.s !== s) { c = { s, node: bubble(x) }; bubbles.set(x.id, c); }
    const m = c.node.querySelector(".meta"), txt = metaText(x);
    if (m.textContent !== txt) m.textContent = txt;
    return c.node;
  }

  // v0.9.5: كتم صديق على هذا المتصفح فقط. النبضة لا تحمل اسم المرسل، فلا يمكن هنا «إشعار بلا صوت» ولا كتم جروب وحده
  function muteDialog(id) {
    const c = contacts[id];
    dialog(t.muteTitle, el("p", { class: "muted" }, c.mute ? t.muteIsOn(c.name) : t.muteQ(c.name)), [[t.cancel],
      [c.mute ? t.muteOff : t.muteOn, () => run(async () => {
        if (c.mute) delete c.mute; else c.mute = true;
        await saveContacts(); pushAt = 0; syncPush(); render();
      }), "primary"]]);
  }

  function ttlDialog(id) {
    const c = contacts[id];
    dialog(t.ttl, el("div", { class: "opts" }, TTLS.map((s) => el("button", {
      class: "opt" + (c.ttl === s ? " sel" : ""),
      onclick: (e) => { e.target.closest(".dlg-bg").remove(); run(async () => { await setTtl(id, s); render(); }); },
    }, t.ttlNames[s]))), [[t.close]]);
  }

  function settings() {
    const ps = pushState();
    return el("div", { class: "screen" },
      el("header", {},
        el("button", { class: "icon", onclick: () => { view = { name: "home" }; render(); } }, lang === "ar" ? "→" : "←"),
        el("h2", { class: "grow" }, t.settings)),
      el("div", { class: "card" },
        el("div", { class: "kv" }, el("span", { class: "muted" }, t.name), el("b", {}, me.name)),
        el("div", { class: "kv" }, el("span", { class: "muted" }, t.myId), el("code", {}, me.id)),
        el("div", { class: "kv" }, el("div", {}, el("div", {}, t.presTitle), el("div", { class: "muted small" }, showPresence ? t.presOn : t.presOff)),
          el("button", { class: (showPresence ? "primary" : "ghost") + " small", onclick: () => run(async () => { await setPresence(!showPresence); render(); }) }, showPresence ? t.on : t.off)),
        el("div", { class: "kv" }, el("div", {}, el("div", {}, t.nTitle), el("div", { class: "muted small" }, { on: t.nOn, off: t.nOff, blocked: t.nBlocked, ios: t.nIos, none: t.nNone }[ps])),
          ps === "on" || ps === "off" ? el("button", { class: (ps === "on" ? "primary" : "ghost") + " small", onclick: () => (ps === "on" ? disablePush().then(() => render()) : enablePush()) }, ps === "on" ? t.on : t.enable) : null),
        el("div", { class: "kv" }, el("span", { class: "muted" }, t.lang),
          el("button", { class: "ghost small", onclick: () => { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem("lang", lang); applyLang(); render(); } }, lang === "ar" ? "English" : "العربية"))),
      el("div", { class: "card" }, el("p", {}, t.about), el("p", { class: "pre muted" }, t.notes), el("p", { class: "muted small" }, el("a", { href: "https://googlefonts.github.io/noto-emoji-animation/", target: "_blank", rel: "noopener" }, t.animCredit)),
        el("a", { href: "../../hams-privacy.html", target: "_blank", rel: "noopener" }, t.privacy)),
      el("button", { class: "danger block", onclick: () => dialog(null, el("p", {}, t.wipeQ), [[t.cancel], [t.del, async () => {
        await Promise.race([disablePush().catch(() => {}), new Promise((r) => setTimeout(r, 3000))]);
        await clearAll(); location.replace(location.pathname); }, "danger"]]) }, t.wipe));
  }

  // ---------- رابط إضافة مفتوح من صفحة الدعوة ----------
  function handleHash() {
    const h = location.hash.slice(1);
    if (!h.startsWith("add=")) return;
    history.replaceState(null, "", location.pathname);
    const card = H.decodeAny(h);
    if (!card) return toast(t.badLink);
    if (!me) { sessionStorage.setItem("pendingAdd", h); return; }
    dialog(null, el("p", {}, t.addConfirm(card.name)), [[t.cancel], [t.add, () => run(() => addCard(card)), "primary"]]);
  }

  function processPending() {
    const pend = sessionStorage.getItem("pendingAdd");
    if (!pend || !me) return;
    sessionStorage.removeItem("pendingAdd");
    const card = H.decodeAny(pend);
    if (!card) return toast(t.badLink);
    dialog(null, el("p", {}, t.addConfirm(card.name)), [[t.cancel], [t.add, () => run(() => addCard(card)), "primary"]]);
  }

  // ---------- التشغيل ----------
  async function boot() {
    applyLang();
    if (!window.crypto || !crypto.subtle || !window.indexedDB) { $("#app").textContent = t.unsupported; return; }
    if (location.hash.startsWith("#add=")) sessionStorage.setItem("pendingAdd", location.hash.slice(1));
    const saved = await get("me");
    if (saved) {
      me = saved; me.id = await H.fingerprint(me.pub);
      contacts = (await get("contacts")) || {}; phrases = await get("phrases") || null;
      msgs = (await get("msgs")) || [];
      const r = (await get("ratchets")) || {};
      ratchets = r.s || {}; meta = r.m || {};
      requests = (await get("requests")) || [];
      const gl = (await get("groups")) || {};
      groups = gl.g || {}; lists = gl.l || {};
      gout = (await get("gout")) || [];
      const pr = (await get("pres")) || {};
      presToken = /^[0-9a-f]{64}$/.test(pr.t || "") ? pr.t : "";
      presSent = Array.isArray(pr.s) && pr.v >= 1 ? pr.s : []; // v=1: نخبر الأصدقاء أننا نستقبل الملفات
      await loadPartials();
      sweep();
    }
    render();
    processPending();
    window.addEventListener("hashchange", handleHash);
    window.addEventListener("pagehide", (e) => { if (!e.persisted && calls.busy()) calls.hangup(); });
    window.addEventListener("beforeunload", (e) => { if (calls.busy()) e.preventDefault(); });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") flushOutbox(); // تأكيدات لم تخرج بعد
      else {
        if (view.name === "chat" && convOf(view.id)) convOf(view.id).read = Date.now();
        notify(); clearNotifs();
      }
      schedulePoll(100); heartbeat(); seenLoop();
    });
    window.addEventListener("online", () => { online = true; render(); schedulePoll(100); });
    window.addEventListener("offline", () => { online = false; render(); });
    setInterval(() => { sweep(); }, 30000);
    if (me) { await ensurePresToken(); flushSoon(); schedulePoll(100); heartbeat(); }
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
      // وصلت نبضة والصفحة موجودة (ولو في الخلفية): نجلب الرسالة الآن
      navigator.serviceWorker.addEventListener("message", (e) => {
        if (e.data && e.data.t === "poll") pollOnce().then(() => run(async () => { sweep(); refresh(); }));
      });
      clearNotifs();
    }
  }
  function clearNotifs() {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.getRegistration().then((r) => r && r.getNotifications && r.getNotifications()).then((l) => (l || []).forEach((n) => n.close())).catch(() => {});
  }
  boot();
})();
