/* 롤링페이퍼 공통: 저장소 연결 + 종이 그리기 */
const NAMES = ['아이쓰','지구인','아롬','꼬리','나무','퍄퍄','세이','해달','와플','들레','웅덕','군','해리','주니','끄곰','볼라모트'];
const DEF_CFG = { title: '2026 스타즈렐름 롤링페이퍼', openAt: Date.parse('2027-01-02T00:00:00+09:00'), pub: true };
const MAXLEN = 200;
/* 종이 그림: p01.webp ~ . 뒤에 추가만 하고 순서는 그대로 두세요. c = '○○에게' 글씨 색 */
const PAPERS = [['얼음 오로라','#2b5a94'],['겨울 성','#3a3f58'],['숲','#4a6428'],['꿀단지 곰','#7a3f1c'],['벚꽃 등불','#8a5546'],['분홍 발바닥','#a34f55'],['흑백 달','#33373f'],['와플','#8a4b1c'],['초록 블록','#14653f'],['은빛 달','#465069'],['해와 꽃','#b4560c'],['해달 바다','#24617a'],['보라 달','#5b3b8c'],['별과 음표','#8f5528'],['푸른 별','#1f3f94'],['딸기 벚꽃','#a83a5c']].map(([n, c], i) => ({ id: 'p' + String(i + 1).padStart(2, '0'), n, c }));
/* 운영자가 고르기 전 기본 종이 */
const NAME_PAPER = { 아이쓰: 'p01', 나무: 'p02', 세이: 'p03', 끄곰: 'p04', 꼬리: 'p05', 지구인: 'p06', 주니: 'p07', 와플: 'p08', 퍄퍄: 'p09', 군: 'p10', 웅덕: 'p11', 해달: 'p12', 들레: 'p13', 해리: 'p14', 볼라모트: 'p15', 아롬: 'p16' };
const paperOf = m => PAPERS.find(p => p.id === (m.paper || NAME_PAPER[m.name])) || PAPERS[13];
/* 순서를 바꾸면 이미 쓴 글의 폰트가 바뀌니 순서는 그대로 두세요. k = 크기 보정 */
const FONTS = [
  { n: '개구쟁이', f: 'Gaegu', k: 1.08, w: 700 }, { n: '손글씨 펜', f: 'Nanum Pen Script', k: 1.22, w: 400 },
  { n: '멜로디', f: 'Hi Melody', k: 1.1, w: 400 }, { n: '감자꽃', f: 'Gamja Flower', k: 1.08, w: 400 },
  { n: '이야기', f: 'Poor Story', k: 1, w: 400 }, { n: '주아', f: 'Jua', k: .98, w: 400 },
  { n: '고운바탕', f: 'Gowun Batang', k: .9, w: 700 }, { n: '고운돋움', f: 'Gowun Dodum', k: .92, w: 400 } ];
const COLORS = ['#3b2a26','#c0392b','#d35400','#a9760a','#2e7d4f','#1f7a8c','#2457a6','#6a3fa0','#c2387a','#5d6470'];
const $ = (s, r) => (r || document).querySelector(s);
const el = (t, a, ...c) => { const e = document.createElement(t); for (const k in a || {}) { if (k.startsWith('on')) e[k] = a[k]; else if (k === 'class') e.className = a[k]; else if (a[k] != null && a[k] !== false) e.setAttribute(k, a[k] === true ? '' : a[k]); } e.append(...c.filter(x => x != null)); return e; };
const rid = (n, abc) => { let s = ''; while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) if (b < 256 - 256 % abc.length && s.length < n) s += abc[b % abc.length]; return s; };
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', LOW = 'abcdefghijklmnopqrstuvwxyz0123456789';
const newCode = () => rid(8, ABC);
const normCode = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
const showCode = c => c.slice(0, 4) + '-' + c.slice(4);
const DEMO = !firebaseConfig.apiKey;
/* 인터넷에 올린 주소에서는 체험 모드로 열리지 않게 막기 */
const NOT_READY = DEMO && !/^(localhost|127\.0\.0\.1|)$/.test(location.hostname);
/* 체험 모드일 때 이 브라우저에 저장된, 같은 이름의 사람이 쓴 글 */
function oldLetters(name) {
  try {
    const s = JSON.parse(localStorage.getItem('rollpaper_demo')) || {}, nm = id => ((s.members || {})[id] || {}).name;
    return Object.values(s.sent || {}).filter(x => nm(x.from) === name && s.letters[x.lid]).map(x => ({ name: nm(x.to), ...s.letters[x.lid] }));
  } catch (e) { return []; }
}
const byOrd = a => a.sort((x, y) => x.ord - y.ord);
const kst = ms => new Date(ms).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
let toastT; function toast(m) { const t = $('#toast') || el('div', { id: 'toast', role: 'status' }); (document.querySelector('dialog[open]') || document.body).append(t); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }
function errMsg(e) { const c = String(e && e.code || e && e.message || e); if (/invalid-credential|wrong-password|user-not-found|invalid-email|no-member/.test(c)) return '코드(비밀번호)가 맞지 않아요. 다시 확인해 주세요.'; if (/too-many/.test(c)) return '여러 번 틀려서 잠시 막혔어요. 몇 분 뒤에 다시 해 주세요.'; if (/network|unavailable|fetch/i.test(c)) return '인터넷 연결을 확인해 주세요.'; if (/permission/.test(c)) return '지금은 할 수 없어요. 새로고침한 뒤 다시 해 주세요.'; return '문제가 생겼어요. (' + c.slice(0, 60) + ')'; }

/* ---------- Firebase ---------- */
async function makeFire(role) {
  const V = 'https://www.gstatic.com/firebasejs/10.14.1/firebase-';
  const [P, A, F] = await Promise.all([import(V + 'app.js'), import(V + 'auth.js'), import(V + 'firestore.js')]);
  const app = P.initializeApp(firebaseConfig, role), auth = A.getAuth(app), fs = F.getFirestore(app);
  let maker = null;
  if (window.__EMU) { A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(fs, '127.0.0.1', 8080); }
  const D = (...p) => F.doc(fs, ...p), C = n => F.collection(fs, n);
  const rows = async q => (await F.getDocsFromServer(q)).docs.map(d => ({ id: d.id, ...d.data() }));
  const mail = c => c.toLowerCase() + '@roll.paper';
  const account = async code => {
    if (!maker) { maker = A.initializeAuth(P.initializeApp(firebaseConfig, 'maker'), { persistence: A.inMemoryPersistence }); if (window.__EMU) A.connectAuthEmulator(maker, 'http://127.0.0.1:9099', { disableWarnings: true }); }
    const u = (await A.createUserWithEmailAndPassword(maker, mail(code), code)).user.uid; await A.signOut(maker); return u;
  };
  const me = async () => { const u = auth.currentUser; if (!u) return null; const s = await F.getDocFromServer(D('codes', u.uid)); return s.exists() ? s.data().mid : null; };
  return {
    ready: () => auth.authStateReady(), logout: () => A.signOut(auth), me,
    login: async c => { await A.signInWithEmailAndPassword(auth, mail(c), c); const m = await me(); if (!m) { await A.signOut(auth); throw Error('no-member'); } return m; },
    adminLogin: pw => A.signInWithEmailAndPassword(auth, 'admin@roll.paper', pw),
    isAdmin: () => !!auth.currentUser && auth.currentUser.email === 'admin@roll.paper',
    config: async () => { const s = await F.getDocFromServer(D('config', 'main')); return s.exists() ? s.data() : null; },
    setConfig: d => F.setDoc(D('config', 'main'), d),
    members: async () => byOrd(await rows(C('members'))),
    mySent: m => rows(F.query(C('sent'), F.where('from', '==', m))),
    letter: async id => (await F.getDocFromServer(D('letters', id))).data(),
    save: async (from, d, lid) => { if (lid) { await F.setDoc(D('letters', lid), d); return lid; } const id = rid(20, LOW), b = F.writeBatch(fs); b.set(D('letters', id), d); b.set(D('sent', from + '_' + d.to), { from, to: d.to, lid: id }); await b.commit(); return id; },
    lettersTo: m => rows(F.query(C('letters'), F.where('to', '==', m))),
    /* 운영자 */
    setPaper: (m, paper) => F.updateDoc(D('members', m), { paper }),
    codes: () => rows(C('codes')), allSent: () => rows(C('sent')), allLetters: () => rows(C('letters')),
    addMember: async (name, ord) => { const code = newCode(), uid = await account(code), m = 'm' + rid(7, LOW), b = F.writeBatch(fs); b.set(D('members', m), { name, ord }); b.set(D('codes', uid), { mid: m, code }); await b.commit(); },
    recode: async (m, old) => { const code = newCode(), uid = await account(code), b = F.writeBatch(fs); b.set(D('codes', uid), { mid: m, code }); if (old) b.delete(D('codes', old)); await b.commit(); return code; },
    del: async list => { const b = F.writeBatch(fs); list.forEach(([c, id]) => b.delete(D(c, id))); await b.commit(); }
  };
}
/* ---------- 체험 모드: 이 브라우저에만 저장 ---------- */
function makeDemo(role) {
  const K = 'rollpaper_demo', S = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } };
  const W = f => { const s = S(); for (const k of ['config', 'members', 'codes', 'sent', 'letters']) s[k] = s[k] || {}; const r = f(s); localStorage.setItem(K, JSON.stringify(s)); return r; };
  const rows = o => Object.entries(o || {}).map(([id, d]) => ({ id, ...d })), SK = K + '_' + role;
  const get = () => sessionStorage.getItem(SK), opened = s => Date.now() >= s.config.main.openAt, no = () => { throw Error('permission-denied'); };
  const canRead = s => role === 'admin' || (opened(s) && (s.config.main.pub || get()));
  W(s => { if (!s.config.main) { s.config.main = { ...DEF_CFG, openAt: Math.max(DEF_CFG.openAt, Date.now() + 36e5) }; NAMES.forEach((name, i) => { const m = 'm' + i; s.members[m] = { name, ord: i }; s.codes['u' + i] = { mid: m, code: 'DEMO' + String(i + 1).padStart(4, '0') }; }); } });
  return {
    ready: async () => {}, logout: async () => sessionStorage.removeItem(SK), me: async () => { const m = get(); return m && S().members[m] ? m : null; },
    login: async c => { const r = rows(S().codes).find(x => x.code === c); if (!r) throw Error('no-member'); sessionStorage.setItem(SK, r.mid); return r.mid; },
    adminLogin: async () => sessionStorage.setItem(SK, 'admin'), isAdmin: () => get() === 'admin',
    config: async () => S().config.main, setConfig: async d => W(s => { s.config.main = d; }), members: async () => byOrd(rows(S().members)),
    mySent: async m => rows(S().sent).filter(x => x.from === m), letter: async id => S().letters[id],
    save: async (from, d, lid) => W(s => { if (opened(s) || (!lid && s.sent[from + '_' + d.to])) no(); const id = lid || rid(20, LOW); s.letters[id] = d; if (!lid) s.sent[from + '_' + d.to] = { from, to: d.to, lid: id }; return id; }),
    lettersTo: async m => { const s = S(); if (!canRead(s)) no(); return rows(s.letters).filter(x => x.to === m); },
    setPaper: async (m, paper) => W(s => { s.members[m].paper = paper; }), codes: async () => rows(S().codes), allSent: async () => rows(S().sent), allLetters: async () => rows(S().letters),
    addMember: async (name, ord) => W(s => { const m = 'm' + rid(7, LOW); s.members[m] = { name, ord }; s.codes['u' + m] = { mid: m, code: newCode() }; }),
    recode: async (m, old) => W(s => { const code = newCode(); delete s.codes[old]; s.codes['u' + rid(6, LOW)] = { mid: m, code }; return code; }),
    del: async l => W(s => l.forEach(([c, id]) => delete s[c][id]))
  };
}
const makeApi = async role => { const a = DEMO ? makeDemo(role) : await makeFire(role); await a.ready(); return a; };

/* ---------- 종이 그리기 (화면과 PNG가 같은 그림) ----------
   종이 그림은 원본 비율 그대로 씁니다. 숫자는 폭 1024 기준 */
const PAPER = { w: 1024, x: 100, top: 335, bottom: 212, titleY: 185, gap: 32, col: 44, size: 31 };
const paperImg = {};
const loadPaper = id => paperImg[id] = paperImg[id] || new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => { delete paperImg[id]; r(null); }; i.src = id + '.webp'; });
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter('ko', { granularity: 'grapheme' }) : null;
const chars = s => seg ? [...seg.segment(s)].map(x => x.segment) : [...s];
function wrap(g, text, w) {
  const out = [];
  for (const line of text.split('\n')) {
    let cur = '';
    for (const word of line.split(/(\s+)/)) {
      if (g.measureText(cur + word).width <= w) { cur += word; continue; }
      if (cur.trim() && g.measureText(word).width <= w) { out.push(cur.trimEnd()); cur = word.trimStart(); continue; }
      for (const c of chars(word)) { if (g.measureText(cur + c).width > w && cur) { out.push(cur.trimEnd()); cur = ''; } cur += c; }
    }
    out.push(cur.trimEnd());
  }
  return out;
}
const fontOf = l => FONTS[l.font] || FONTS[0];
const cssFont = (f, px) => `${f.w} ${px}px "${f.f}", "Gowun Dodum", sans-serif`;
async function layout(letters, m) {
  const name = m.name, paper = paperOf(m), img = await loadPaper(paper.id), H = img ? Math.round(PAPER.w * img.naturalHeight / img.naturalWidth) : 1536;
  await Promise.all([...letters.map(l => document.fonts.load(cssFont(fontOf(l), 32), l.text)), document.fonts.load('400 72px "Jua"', name + '에게')].map(p => p.catch(() => {})));
  const g = document.createElement('canvas').getContext('2d'), cw = (PAPER.w - PAPER.x * 2 - PAPER.col) / 2, room = H - PAPER.top - PAPER.bottom;
  const items = letters.slice().sort((a, b) => hash(a.id) - hash(b.id)).map(l => {
    const f = fontOf(l); let px = PAPER.size * f.k, lines, lh;
    for (;;) { g.font = cssFont(f, px); lines = wrap(g, l.text, cw); lh = px * 1.32; if (lines.length * lh <= room || px < 14) break; px *= .93; }
    return { l, f, px, lh, lines, h: lines.length * lh, w: cw, rot: ((hash(l.id) >> 5) % 5 - 2) * .006 };
  });
  const pages = []; let pg = null;
  for (const it of items) {
    let c = pg && pg.y[0] > pg.y[1] ? 1 : 0;
    if (pg && pg.y[c] + it.h > room) pg = null;
    if (!pg) { pg = { y: [0, 0], items: [] }; pages.push(pg); c = 0; }
    it.x = PAPER.x + c * (cw + PAPER.col); it.y = PAPER.top + pg.y[c]; pg.y[c] += it.h + PAPER.gap; pg.items.push(it);
  }
  if (!pages.length) pages.push({ y: [0, 0], items: [] });
  return { img, H, pages, ink: paper.c };
}
function fallbackPaper(g, H) {
  g.fillStyle = '#fff8e9'; g.fillRect(0, 0, 1024, H);
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(150,100,50,${r() * .07})`; g.fillRect(r() * 1024, r() * H, 1 + r() * 7, 1 + r() * 2); }
  const dot = (x, y, R, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); };
  const flower = (x, y, R, c) => { for (let i = 0; i < 5; i++) dot(x + Math.cos(i * 1.257 - 1.57) * R, y + Math.sin(i * 1.257 - 1.57) * R, R * .72, c); dot(x, y, R * .5, '#ffd35c'); };
  const leaf = (x, y, a, n) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#7d9b6a'; g.beginPath(); g.ellipse(n, 0, n, n * .36, 0, 0, 7); g.fill(); g.restore(); };
  [[78, 82, .6, 1], [946, 82, 2.5, -1], [78, H - 74, -.6, 1], [946, H - 74, -2.5, -1]].forEach(([x, y, a, d], i) => { const v = i < 2 ? 1 : -1; leaf(x, y, a - .55, 38); leaf(x, y, a + .55, 38); leaf(x + d * 96, y - v * 14, d > 0 ? 0 : 3.14, 26); flower(x, y, 25, '#ef7b62'); flower(x + d * 72, y - v * 26, 15, '#f4a988'); flower(x - d * 26, y + v * 68, 15, '#f4a988'); });
}
function drawPage(L, i, name, scale) {
  const cv = document.createElement('canvas'); cv.width = Math.round(1024 * scale); cv.height = Math.round(L.H * scale);
  const g = cv.getContext('2d'); g.scale(scale, scale); g.imageSmoothingQuality = 'high';
  if (L.img) g.drawImage(L.img, 0, 0, 1024, L.H); else fallbackPaper(g, L.H);
  g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = L.ink;
  let px = 72; const t = name + '에게'; do g.font = `400 ${px}px "Jua", sans-serif`; while (g.measureText(t).width > 400 && (px -= 3) > 20);
  g.fillText(t, 512, PAPER.titleY);
  g.textAlign = 'left';
  for (const it of L.pages[i].items) {
    g.save(); g.translate(it.x + it.w / 2, it.y + it.h / 2); g.rotate(it.h > 420 ? 0 : it.rot); g.translate(-it.w / 2, -it.h / 2);
    g.font = cssFont(it.f, it.px); g.fillStyle = it.l.color;
    it.lines.forEach((s, n) => g.fillText(s, 0, it.lh * (n + .5))); g.restore();
  }
  return cv;
}
const pngBlob = cv => new Promise((r, j) => cv.toBlob(b => b ? r(b) : j(Error('png')), 'image/png'));
const saveBlob = (b, n) => { const a = el('a', { href: URL.createObjectURL(b), download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); };
async function pngsOf(m, letters) { const name = m.name, L = await layout(letters, m), out = []; for (let i = 0; i < L.pages.length; i++) out.push({ name: `롤링페이퍼_${name.replace(/[\\/:*?"<>|]/g, '')}${L.pages.length > 1 ? '_' + (i + 1) : ''}.png`, blob: await pngBlob(drawPage(L, i, name, 1.5)) }); return out; }
/* 화면에 종이 보여 주기: 글을 누르면 크게 */
async function showPaper(box, m, letters, onPick) {
  const name = m.name, L = await layout(letters, m); box.replaceChildren();
  L.pages.forEach((p, i) => {
    const cv = drawPage(L, i, name, 1.5), pc = n => n * 100 + '%'; cv.setAttribute('aria-hidden', 'true');
    box.append(el('div', { class: 'sheet' }, cv, ...p.items.map(it => { const b = el(onPick ? 'button' : 'span', { class: onPick ? 'hit' : 'sr', 'aria-label': it.l.text, onclick: () => onPick && onPick(it.l) }); Object.assign(b.style, { left: pc((it.x - 8) / 1024), top: pc((it.y - 8) / L.H), width: pc((it.w + 16) / 1024), height: pc((it.h + 16) / L.H) }); return b; })));
  });
  if (!letters.length) box.prepend(el('p', { class: 'empty' }, '아직 받은 글이 없어요.'));
}
