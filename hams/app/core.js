/*
 * همس للويب — التشفير والبروتوكول (مطابق لنسخة أندرويد بايت ببايت)
 * ECDH P-256 + HKDF-SHA256 + AES-256-GCM + Double Ratchet
 * كل شيء يحدث داخل المتصفح؛ الخادم يرى فقط صناديق عشوائية وبيانات مشفّرة.
 */
(function (root) {
  "use strict";
  const S = (root.crypto || globalThis.crypto).subtle;
  const RNG = root.crypto || globalThis.crypto;
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  const P256 = { name: "ECDH", namedCurve: "P-256" };

  // ---------- أدوات البايتات ----------
  const u8 = (x) => (x instanceof Uint8Array ? x : new Uint8Array(x));
  const cat = (...a) => {
    const n = a.reduce((s, x) => s + x.length, 0);
    const o = new Uint8Array(n);
    let i = 0;
    for (const x of a) { o.set(x, i); i += x.length; }
    return o;
  };
  const eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  const cmp = (a, b) => {
    for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
    return a.length - b.length;
  };
  const rand = (n) => RNG.getRandomValues(new Uint8Array(n));
  const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  const unhex = (h) => new Uint8Array(h.match(/../g).map((x) => parseInt(x, 16)));
  const b64 = (b) => { let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => { const t = atob(s); const o = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) o[i] = t.charCodeAt(i); return o; };
  const b64url = (b) => b64(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64url = (s) => { let t = s.replace(/-/g, "+").replace(/_/g, "/"); while (t.length % 4) t += "="; return unb64(t); };
  const be32 = (n) => { const o = new Uint8Array(4); new DataView(o.buffer).setInt32(0, n); return o; };

  // ---------- البدائيات ----------
  const sha256 = async (...parts) => u8(await S.digest("SHA-256", cat(...parts)));
  async function hmac(key, data) {
    const k = await S.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return u8(await S.sign("HMAC", k, data));
  }
  async function hkdf(salt, ikm, info, len) {
    const prk = await hmac(salt, ikm);
    let out = new Uint8Array(0), t = new Uint8Array(0), i = 1;
    while (out.length < len) { t = await hmac(prk, cat(t, info, Uint8Array.of(i))); out = cat(out, t); i++; }
    return out.slice(0, len);
  }
  async function genKP() {
    const kp = await S.generateKey(P256, false, ["deriveBits"]);
    return { priv: kp.privateKey, pub: u8(await S.exportKey("spki", kp.publicKey)) };
  }
  const importPub = (pub) => S.importKey("spki", pub, P256, true, []);
  async function dh(priv, pub) {
    return u8(await S.deriveBits({ name: "ECDH", public: await importPub(pub) }, priv, 256));
  }
  async function aesEnc(key, iv, plain, ad) {
    const k = await S.importKey("raw", key, "AES-GCM", false, ["encrypt"]);
    return u8(await S.encrypt({ name: "AES-GCM", iv, additionalData: ad, tagLength: 128 }, k, plain));
  }
  async function aesDec(key, iv, ct, ad) {
    const k = await S.importKey("raw", key, "AES-GCM", false, ["decrypt"]);
    return u8(await S.decrypt({ name: "AES-GCM", iv, additionalData: ad, tagLength: 128 }, k, ct));
  }

  const fingerprint = async (pub) => hex((await sha256(pub)).slice(0, 8));

  /** المفتاح الثابت بين هويتين (مثل Crypto.sessionKey) */
  async function staticKey(myPriv, myPub, peerPub) {
    const [a, b] = cmp(myPub, peerPub) <= 0 ? [myPub, peerPub] : [peerPub, myPub];
    return hkdf(await sha256(a, b), await dh(myPriv, peerPub), enc.encode("hams-v1-session"), 32);
  }
  const MSG_AD = enc.encode("hams-msg-v1");
  async function sealStatic(key, obj) {
    const iv = rand(12);
    return { iv: b64(iv), ct: b64(await aesEnc(key, iv, enc.encode(JSON.stringify(obj)), MSG_AD)) };
  }
  async function openStatic(key, iv, ct) {
    return JSON.parse(dec.decode(await aesDec(key, unb64(iv), unb64(ct), MSG_AD)));
  }

  // ---------- Double Ratchet ----------
  const MAX_SKIP = 2000, MAX_STORED = 3000;
  const tagOf = async (dhPub) => b64(await sha256(dhPub)).slice(0, 16);
  const skipKey = async (dhPub, n) => (await tagOf(dhPub)) + ":" + n;
  const hbytes = (h) => cat(h.dh, be32(h.pn), be32(h.n));
  const copyState = (s) => ({ ...s, sk: { ...s.sk }, pv: [...s.pv] });

  async function kdfRk(rk, dhOut) {
    const o = await hkdf(rk, dhOut, enc.encode("hams-r1-rk"), 64);
    return [o.slice(0, 32), o.slice(32, 64)];
  }
  const kdfCk = async (ck) => [await hmac(ck, Uint8Array.of(2)), await hmac(ck, Uint8Array.of(1))];

  async function rInit(myPriv, myPub, peerPub, epoch) {
    const [a, b] = cmp(myPub, peerPub) <= 0 ? [myPub, peerPub] : [peerPub, myPub];
    const sk = await hkdf(await sha256(a, b, enc.encode(epoch)), await dh(myPriv, peerPub), enc.encode("hams-r1-init"), 96);
    const rk0 = sk.slice(0, 32), chainBA = sk.slice(64, 96);
    const base = { ns: 0, nr: 0, pn: 0, sk: {}, e: epoch, pv: [] };
    if (cmp(myPub, peerPub) < 0) {
      const kp = await genKP();
      const [rk1, ck] = await kdfRk(rk0, await dh(kp.priv, peerPub));
      return { ...base, sPriv: kp.priv, sPub: kp.pub, r: peerPub, rk: rk1, cs: ck, cr: chainBA };
    }
    return { ...base, sPriv: myPriv, sPub: myPub, r: peerPub, rk: rk0, cs: chainBA, cr: null };
  }

  async function rEncrypt(st, plain, ad) {
    const [ck, mk] = await kdfCk(st.cs);
    st.cs = ck;
    const h = { dh: st.sPub, pn: st.pn, n: st.ns };
    st.ns++;
    const iv = rand(12);
    const ct = await aesEnc(mk, iv, plain, cat(ad, hbytes(h)));
    return { h, iv, ct };
  }

  async function skip(s, until) {
    if (!s.cr) return;
    if (until - s.nr > MAX_SKIP) throw new Error("skip");
    let ck = s.cr;
    while (s.nr < until) {
      const [next, mk] = await kdfCk(ck);
      s.sk[await skipKey(s.r, s.nr)] = mk;
      ck = next;
      s.nr++;
    }
    s.cr = ck;
    const keys = Object.keys(s.sk);
    for (let i = 0; keys.length - i > MAX_STORED; i++) delete s.sk[keys[i]];
  }

  async function dhRatchet(s, h) {
    s.pn = s.ns; s.ns = 0; s.nr = 0;
    s.pv.push(await tagOf(s.r));
    while (s.pv.length > 10) s.pv.shift();
    s.r = h.dh;
    const [rk1, ckr] = await kdfRk(s.rk, await dh(s.sPriv, s.r));
    const kp = await genKP();
    s.sPriv = kp.priv; s.sPub = kp.pub;
    const [rk2, cks] = await kdfRk(rk1, await dh(s.sPriv, s.r));
    s.rk = rk2; s.cr = ckr; s.cs = cks;
  }

  /** يعيد [النص، الحالة الجديدة] أو null؛ لا يغيّر st */
  async function rDecrypt(st, h, iv, ct, ad) {
    const s = copyState(st);
    try {
      const key = await skipKey(h.dh, h.n);
      let mk = s.sk[key];
      if (mk) delete s.sk[key];
      else {
        if (!eq(h.dh, s.r)) { await skip(s, h.pn); await dhRatchet(s, h); }
        await skip(s, h.n);
        if (!s.cr) throw new Error("no chain");
        const [ck, m] = await kdfCk(s.cr);
        s.cr = ck; s.nr++; mk = m;
      }
      return [await aesDec(mk, iv, ct, cat(ad, hbytes(h))), s];
    } catch (e) { return null; }
  }

  async function isStale(st, h) {
    if (st.sk[await skipKey(h.dh, h.n)]) return false;
    if (eq(h.dh, st.r)) return h.n < st.nr;
    return st.pv.includes(await tagOf(h.dh));
  }

  // ---------- بطاقة الصديق والرابط ----------
  const CARD = "hams:1:";
  const LINK_BASE = "https://aaa78jo-tech.github.io/hams/add.html#";
  function encodeCard(name, pub, intro) {
    const j = { n: name, k: b64(pub) };
    if (intro) j.b = intro;
    return b64url(enc.encode(JSON.stringify(j)));
  }
  function decodeAny(text) {
    let t = (text || "").trim();
    if (t.startsWith(CARD)) t = t.slice(CARD.length);
    else if (t.includes("#")) t = t.split("#").pop();
    else if (t.startsWith("hams://add/")) t = t.slice(11);
    t = t.replace(/^add=/, "").split(/\s/)[0];
    try {
      const j = JSON.parse(dec.decode(unb64url(t)));
      const pub = unb64(j.k);
      if (pub.length < 80 || typeof j.n !== "string") return null;
      const intro = /^[0-9a-f]{64}$/.test(j.b || "") ? j.b : null;
      return { name: j.n.replace(/\|/g, "").trim().slice(0, 30) || "?", pub, intro };
    } catch (e) { return null; }
  }

  root.HamsCore = {
    enc, dec, cat, eq, cmp, rand, hex, unhex, b64, unb64, b64url, unb64url,
    sha256, hmac, hkdf, genKP, importPub, dh, aesEnc, aesDec, fingerprint,
    staticKey, sealStatic, openStatic,
    rInit, rEncrypt, rDecrypt, isStale, copyState,
    encodeCard, decodeAny, LINK_BASE,
  };
})(typeof window !== "undefined" ? window : globalThis);
