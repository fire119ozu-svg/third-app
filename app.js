'use strict';

/* ====================================================================
 * 本棚管理 — 写真のバーコード(ISBN)から本を登録し、掲載誌ごとのタブで管理する
 * ==================================================================== */

const STORE_KEY = 'hondana.v1';
const ALL = '__all__';

const DEFAULT_SHELVES = [
  { id: 'jump', name: 'ジャンプ', keywords: ['ジャンプコミックス', 'ジャンプ・コミックス', 'JUMP COMICS', '少年ジャンプ', 'ジャンプ'] },
  { id: 'magazine', name: 'マガジン', keywords: ['講談社コミックス', '少年マガジン', 'マガジン'] },
  { id: 'sunday', name: 'サンデー', keywords: ['少年サンデー', 'サンデー'] },
  { id: 'champion', name: 'チャンピオン', keywords: ['少年チャンピオン', 'チャンピオン'] },
  { id: 'yj', name: 'ヤンジャン', keywords: ['ヤングジャンプ', 'ヤンジャン'] },
  { id: 'other', name: 'その他', keywords: [], fallback: true },
];

/* ---------------- 状態 ---------------- */

let state = load();
let currentTab = ALL;
let openSeries = new Set();
let query = '';

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (Array.isArray(s.books) && Array.isArray(s.shelves)) return s;
    }
  } catch (e) { /* 読めなければ初期化 */ }
  return { books: [], shelves: structuredClone(DEFAULT_SHELVES) };
}
function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    toast('保存に失敗しました（容量不足の可能性）');
  }
}

const $ = (sel, root = document) => root.querySelector(sel);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s ?? '').normalize('NFKC').trim();
const fallbackShelf = () => state.shelves.find((s) => s.fallback) || state.shelves[state.shelves.length - 1];

let toastTimer;
function toast(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  if (ms) toastTimer = setTimeout(() => (t.hidden = true), ms);
}

/* ---------------- 分類 ---------------- */

// 文中で最も前に出てくるキーワードを優先し、同じ位置なら長い方を採用
// （「ヤングジャンプコミックス」を「ジャンプ」ではなく「ヤンジャン」に振り分けるため）
function classify(book) {
  const text = norm([book.label, book.publisher, book.series, book.title].join(' ')).toLowerCase();
  let best = null;
  for (const sh of state.shelves) {
    for (const kw of sh.keywords || []) {
      const k = norm(kw).toLowerCase();
      const pos = k ? text.indexOf(k) : -1;
      if (pos < 0) continue;
      if (!best || pos < best.pos || (pos === best.pos && k.length > best.len)) best = { pos, len: k.length, id: sh.id };
    }
  }
  return best ? best.id : fallbackShelf().id;
}

/* ---------------- タイトル・巻数 ---------------- */

function splitVolume(title, volumeHint) {
  let t = norm(title).replace(/\s+/g, ' ');
  let vol = norm(volumeHint).match(/\d+/)?.[0] || '';
  // 末尾の (ジャンプコミックス) のようなレーベル表記を除去
  t = t.replace(/\s*[(（][^()（）]*(コミックス|COMICS|文庫|ノベルス)[^()（）]*[)）]\s*$/i, '');
  const m = t.match(/^(.*?)[\s・]*(?:第\s*)?[(（]?\s*(\d{1,4})\s*[)）]?\s*巻?$/);
  if (m && m[1].trim()) {
    if (!vol) vol = m[2];
    if (m[2] === vol) t = m[1].trim();
  }
  return { series: t, volume: vol ? String(parseInt(vol, 10)) : '' };
}

function cleanAuthor(a) {
  return norm(a)
    .replace(/[／/]\s*(著|作|画|原作|漫画|作画|絵|文|編|監修|著者)/g, '')
    .replace(/,?\s*\d{4}-?(\d{4})?/g, '')
    .replace(/\s*,\s*/g, '、')
    .trim();
}

/* ---------------- ISBN ---------------- */

function isIsbn13(code) {
  if (!/^97[89]\d{10}$/.test(code)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += +code[i] * (i % 2 ? 3 : 1);
  return (10 - (sum % 10)) % 10 === +code[12];
}
function isbn10to13(code) {
  const c = code.replace(/[^0-9X]/gi, '');
  if (c.length !== 10) return null;
  const base = '978' + c.slice(0, 9);
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += +base[i] * (i % 2 ? 3 : 1);
  return base + ((10 - (sum % 10)) % 10);
}
function normalizeIsbn(s) {
  const c = norm(s).replace(/[^0-9X]/gi, '');
  if (c.length === 13) return isIsbn13(c) ? c : null;
  if (c.length === 10) return isbn10to13(c);
  return null;
}

/* ---------------- バーコード読み取り ---------------- */

let zxReader = null;
function getReader() {
  if (zxReader) return zxReader;
  const hints = new Map();
  hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.EAN_13]);
  hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
  zxReader = new ZXing.MultiFormatReader();
  zxReader.setHints(hints);
  return zxReader;
}
function decodeCanvas(canvas) {
  try {
    const src = new ZXing.HTMLCanvasElementLuminanceSource(canvas);
    const bmp = new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(src));
    return getReader().decodeWithState(bmp).getText();
  } catch (e) {
    return null;
  } finally {
    try { getReader().reset(); } catch (e) { /* noop */ }
  }
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('画像を読み込めませんでした')); };
    img.src = url;
  });
}

function cropTo(img, sx, sy, sw, sh, maxDim) {
  const scale = Math.min(1, maxDim / Math.max(sw, sh));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(sw * scale));
  c.height = Math.max(1, Math.round(sh * scale));
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
  return c;
}

const tick = () => new Promise((r) => setTimeout(r, 0));

// 1枚の写真から ISBN を全部拾う（日本の本は上段=ISBN・下段=価格コードの2段なので、帯状に切って何度も読む）
async function scanImageFile(file) {
  const { img, url } = await loadImage(file);
  const W = img.naturalWidth, H = img.naturalHeight;
  const found = new Set();
  const take = (txt) => { if (txt && isIsbn13(txt)) found.add(txt); };

  const regions = [[0, 0, W, H, 1600], [0, 0, W, H, 900]];
  for (const n of [3, 4, 6]) {
    const sh = H / n, sw = W / n;
    for (let i = 0; i < n * 2 - 1; i++) {
      regions.push([0, (i * sh) / 2, W, sh, 1400]); // 横帯
      regions.push([(i * sw) / 2, 0, sw, H, 1400]); // 縦帯（横向きの写真用）
    }
  }
  try {
    let n = 0;
    for (const [x, y, w, h, m] of regions) {
      take(decodeCanvas(cropTo(img, x, y, w, h, m)));
      if (++n % 4 === 0) await tick(); // UI を固めない
    }
  } finally {
    URL.revokeObjectURL(url);
  }
  return [...found];
}

/* ---------------- 書誌情報の検索 ---------------- */

async function fetchJson(url, ms = 8000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}
async function fetchText(url, ms = 8000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw new Error(r.status);
    return await r.text();
  } finally { clearTimeout(t); }
}

async function fromOpenBD(isbn) {
  const j = await fetchJson(`https://api.openbd.jp/v1/get?isbn=${isbn}`);
  const d = j && j[0];
  if (!d || !d.summary) return null;
  const s = d.summary;
  let label = s.series || '';
  try {
    const col = d.onix?.DescriptiveDetail?.Collection?.TitleDetail?.TitleElement;
    const arr = Array.isArray(col) ? col : col ? [col] : [];
    const lab = arr.map((e) => e?.TitleText?.content).filter(Boolean).join(' ');
    if (lab) label = lab;
  } catch (e) { /* noop */ }
  return { title: s.title, volumeHint: s.volume, author: s.author, publisher: s.publisher, label, cover: s.cover || '' };
}

async function fromGoogle(isbn) {
  const j = await fetchJson(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`);
  const v = j?.items?.[0]?.volumeInfo;
  if (!v) return null;
  const title = [v.title, v.subtitle].filter(Boolean).join(' ');
  return {
    title, volumeHint: '', author: (v.authors || []).join('、'), publisher: v.publisher || '', label: '',
    cover: (v.imageLinks?.thumbnail || '').replace(/^http:/, 'https:'),
  };
}

async function fromNDL(isbn) {
  const xml = await fetchText(`https://ndlsearch.ndl.go.jp/api/opensearch?isbn=${isbn}`);
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const item = doc.getElementsByTagName('item')[0];
  if (!item) return null;
  const tag = (name) => item.getElementsByTagName(name)[0]?.textContent || '';
  return {
    title: tag('title'), volumeHint: tag('dcndl:volume'),
    author: tag('dc:creator') || tag('author'), publisher: tag('dc:publisher'),
    label: tag('dcndl:seriesTitle'), cover: '',
  };
}

const lookupCache = new Map();
async function lookup(isbn) {
  if (lookupCache.has(isbn)) return lookupCache.get(isbn);
  let info = null;
  for (const fn of [fromOpenBD, fromNDL, fromGoogle]) {
    try {
      const r = await fn(isbn);
      if (r && r.title) {
        if (!info) info = r;
        else {
          // 足りない項目だけ補完
          for (const k of Object.keys(r)) if (!info[k] && r[k]) info[k] = r[k];
        }
        if (info.label && info.author && info.publisher) break;
      }
    } catch (e) { /* 次の情報源へ */ }
  }
  const book = { isbn, title: '', series: '', volume: '', author: '', publisher: '', label: '', cover: '', found: !!info };
  if (info) {
    const { series, volume } = splitVolume(info.title, info.volumeHint);
    Object.assign(book, {
      title: norm(info.title), series, volume,
      author: cleanAuthor(info.author), publisher: norm(info.publisher), label: norm(info.label), cover: info.cover || '',
    });
  }
  book.shelf = classify(book);
  lookupCache.set(isbn, book);
  return book;
}

/* ---------------- 追加確認ダイアログ ---------------- */

function shelfOptions(selected) {
  return state.shelves.map((s) => `<option value="${esc(s.id)}"${s.id === selected ? ' selected' : ''}>${esc(s.name)}</option>`).join('');
}

let pendingCandidates = [];

async function openConfirm(isbns, statusText) {
  const dlg = $('#dlg-confirm');
  pendingCandidates = [];
  $('#confirm-list').innerHTML = '';
  $('#confirm-status').textContent = statusText || '';
  $('#confirm-ok').disabled = true;
  if (!dlg.open) dlg.showModal();

  for (const isbn of isbns) {
    const row = document.createElement('div');
    row.className = 'cand';
    row.innerHTML = `<div class="noimg"></div><div class="muted small">${esc(isbn)} を検索中…</div>`;
    $('#confirm-list').appendChild(row);
    const b = await lookup(isbn);
    const dup = state.books.some((x) => x.isbn === isbn);
    const c = { ...b, include: !dup, dup };
    pendingCandidates.push(c);
    renderCandidate(row, c);
  }
  $('#confirm-ok').disabled = false;
}

function renderCandidate(row, c) {
  row.innerHTML = `
    ${c.cover ? `<img src="${esc(c.cover)}" alt="" loading="lazy">` : '<div class="noimg"></div>'}
    <div class="fields">
      <label class="cand-head full"><input type="checkbox" data-k="include" ${c.include ? 'checked' : ''}> 追加する</label>
      <input data-k="series" value="${esc(c.series)}" placeholder="タイトル" aria-label="タイトル">
      <input data-k="volume" value="${esc(c.volume)}" placeholder="巻" inputmode="numeric" aria-label="巻">
      <input data-k="author" class="full" value="${esc(c.author)}" placeholder="著者" aria-label="著者">
      <select data-k="shelf" class="full" aria-label="分類">${shelfOptions(c.shelf)}</select>
      <div class="meta">
        ISBN ${esc(c.isbn)}${c.label ? ' ・ ' + esc(c.label) : ''}${c.publisher ? ' ・ ' + esc(c.publisher) : ''}
        ${c.found ? '' : '<div class="warn">書誌情報が見つかりませんでした。タイトルを入力してください。</div>'}
        ${c.dup ? '<div class="warn">すでに登録済みです。</div>' : ''}
      </div>
    </div>`;
  row.querySelectorAll('[data-k]').forEach((el) => {
    el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
      c[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value;
    });
  });
}

$('#dlg-confirm').addEventListener('close', () => {
  if ($('#dlg-confirm').returnValue !== 'ok') return;
  let added = 0;
  for (const c of pendingCandidates) {
    if (!c.include) continue;
    if (!norm(c.series)) c.series = c.title || `ISBN ${c.isbn}`;
    state.books.push(makeBook(c));
    added++;
  }
  save();
  render();
  if (added) toast(`${added}冊追加しました`);
});

function makeBook(c) {
  return {
    id: uid(),
    isbn: c.isbn || '',
    title: norm(c.title) || norm(c.series),
    series: norm(c.series),
    volume: norm(c.volume).replace(/[^\d.]/g, ''),
    author: norm(c.author),
    publisher: norm(c.publisher),
    label: norm(c.label),
    cover: c.cover || '',
    shelf: c.shelf || classify(c),
    read: !!c.read,
    memo: c.memo || '',
    addedAt: new Date().toISOString(),
  };
}

/* ---------------- 写真から追加 ---------------- */

$('#photo-input').addEventListener('change', async (e) => {
  const files = [...e.target.files];
  e.target.value = '';
  if (!files.length) return;
  toast('バーコードを読み取り中…', 0);
  const all = new Set();
  let failed = 0;
  for (const f of files) {
    try {
      const r = await scanImageFile(f);
      if (!r.length) failed++;
      r.forEach((x) => all.add(x));
    } catch (err) { failed++; }
  }
  $('#toast').hidden = true;
  if (!all.size) {
    if (confirm('バーコード（ISBN）を読み取れませんでした。\n裏表紙のバーコードが大きく・まっすぐ写るように撮り直すか、手入力してください。\n\n手入力しますか？')) openEdit(null);
    return;
  }
  const msg = `${all.size}冊のISBNを読み取りました` + (failed ? `（${failed}枚は読み取れず）` : '');
  openConfirm([...all], msg);
});

/* ---------------- 連続スキャン（カメラ映像） ---------------- */

let liveStream = null, liveTimer = null, liveFound = [];

$('#btn-live').addEventListener('click', async () => {
  if (!navigator.mediaDevices?.getUserMedia) {
    toast('この環境ではカメラを使えません（https で開いてください）');
    return;
  }
  liveFound = [];
  $('#live-found').innerHTML = '';
  $('#live-status').textContent = 'バーコード（978…で始まる上段）を枠に合わせてください';
  $('#dlg-live').showModal();
  try {
    liveStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false,
    });
    const v = $('#live-video');
    v.srcObject = liveStream;
    await v.play();
    liveLoop();
  } catch (err) {
    $('#live-status').textContent = 'カメラを起動できませんでした。設定でカメラへのアクセスを許可してください。';
  }
});

function liveLoop() {
  const v = $('#live-video');
  if (!liveStream) return;
  if (v.videoWidth) {
    const W = v.videoWidth, H = v.videoHeight;
    const txt = decodeCanvas(cropTo(v, W * 0.1, H * 0.3, W * 0.8, H * 0.4, 1200));
    if (txt) {
      if (isIsbn13(txt)) {
        if (!liveFound.includes(txt)) {
          liveFound.push(txt);
          const li = document.createElement('li');
          li.textContent = `${txt} 検索中…`;
          $('#live-found').prepend(li);
          $('#live-status').textContent = `${liveFound.length}冊 読み取り済み — 続けて次の本をどうぞ`;
          lookup(txt).then((b) => {
            const dup = state.books.some((x) => x.isbn === txt);
            li.textContent = `${b.series || '（不明）'} ${b.volume ? b.volume + '巻' : ''}${dup ? '（登録済み）' : ''}`;
          });
        }
      } else if (/^19[12]/.test(txt)) {
        $('#live-status').textContent = '下段（価格）のバーコードです。上段の 978… を読ませてください';
      }
    }
  }
  liveTimer = setTimeout(liveLoop, 120);
}
function stopLive() {
  clearTimeout(liveTimer);
  if (liveStream) liveStream.getTracks().forEach((t) => t.stop());
  liveStream = null;
}
$('#live-cancel').addEventListener('click', () => { stopLive(); $('#dlg-live').close(); });
$('#live-done').addEventListener('click', () => {
  stopLive();
  $('#dlg-live').close();
  if (liveFound.length) openConfirm(liveFound, `${liveFound.length}冊を読み取りました`);
});
$('#dlg-live').addEventListener('cancel', stopLive);

/* ---------------- 編集ダイアログ ---------------- */

let editingId = null;

function openEdit(id) {
  editingId = id;
  const f = $('#edit-form');
  const b = id ? state.books.find((x) => x.id === id) : { shelf: currentTab !== ALL ? currentTab : fallbackShelf().id };
  $('#edit-title').textContent = id ? '本を編集' : '本を手入力で追加';
  f.series.value = b.series || '';
  f.volume.value = b.volume || '';
  f.author.value = b.author || '';
  f.publisher.value = b.publisher || '';
  f.label.value = b.label || '';
  f.isbn.value = b.isbn || '';
  f.shelf.innerHTML = shelfOptions(b.shelf);
  f.read.checked = !!b.read;
  f.memo.value = b.memo || '';
  $('#edit-delete').hidden = !id;
  $('#dlg-edit').showModal();
}

$('#dlg-edit').addEventListener('close', () => {
  if ($('#dlg-edit').returnValue !== 'ok') return;
  const f = $('#edit-form');
  const data = {
    series: f.series.value, volume: f.volume.value, author: f.author.value, publisher: f.publisher.value,
    label: f.label.value, isbn: normalizeIsbn(f.isbn.value) || norm(f.isbn.value), shelf: f.shelf.value,
    read: f.read.checked, memo: f.memo.value,
  };
  if (editingId) {
    const b = state.books.find((x) => x.id === editingId);
    Object.assign(b, makeBook({ ...b, ...data }), { id: b.id, addedAt: b.addedAt, title: b.title || norm(data.series) });
  } else {
    state.books.push(makeBook(data));
    toast('追加しました');
  }
  save();
  render();
});
$('#edit-delete').addEventListener('click', () => {
  const b = state.books.find((x) => x.id === editingId);
  if (!b || !confirm(`「${b.series}${b.volume ? ' ' + b.volume + '巻' : ''}」を削除しますか？`)) return;
  state.books = state.books.filter((x) => x.id !== editingId);
  save();
  $('#dlg-edit').close('deleted');
  render();
  toast('削除しました');
});

// ISBN を手入力したら自動で書誌情報を補完
$('#edit-form').isbn.addEventListener('change', async (e) => {
  const isbn = normalizeIsbn(e.target.value);
  if (!isbn) return;
  const f = $('#edit-form');
  const b = await lookup(isbn);
  if (!b.found) { toast('書誌情報が見つかりませんでした'); return; }
  if (!f.series.value) f.series.value = b.series;
  if (!f.volume.value) f.volume.value = b.volume;
  if (!f.author.value) f.author.value = b.author;
  if (!f.publisher.value) f.publisher.value = b.publisher;
  if (!f.label.value) f.label.value = b.label;
  if (!editingId) f.shelf.value = b.shelf;
});

$('#btn-manual').addEventListener('click', () => openEdit(null));

/* ---------------- 一覧表示 ---------------- */

function compressVolumes(nums) {
  const out = [];
  let i = 0;
  while (i < nums.length) {
    let j = i;
    while (j + 1 < nums.length && nums[j + 1] === nums[j] + 1) j++;
    out.push(j > i + 1 ? `${nums[i]}–${nums[j]}` : j === i + 1 ? `${nums[i]}, ${nums[j]}` : `${nums[i]}`);
    i = j + 1;
  }
  return out.join(', ');
}
function missingVolumes(nums) {
  const miss = [];
  for (let k = 1; k < (nums[nums.length - 1] || 0); k++) if (!nums.includes(k)) miss.push(k);
  return miss;
}

const seriesKey = (b) => norm(b.series).toLowerCase().replace(/\s+/g, '') + '|' + b.shelf;

function render() {
  // タブ
  const counts = {};
  for (const b of state.books) counts[b.shelf] = (counts[b.shelf] || 0) + 1;
  const tabs = [{ id: ALL, name: 'すべて', n: state.books.length }, ...state.shelves.map((s) => ({ id: s.id, name: s.name, n: counts[s.id] || 0 }))];
  if (currentTab !== ALL && !state.shelves.some((s) => s.id === currentTab)) currentTab = ALL;
  $('#tabs').innerHTML = tabs.map((t) =>
    `<button class="tab${t.id === currentTab ? ' active' : ''}" role="tab" data-tab="${esc(t.id)}">${esc(t.name)}<span class="n">${t.n}</span></button>`).join('');

  // 絞り込み
  const q = norm(query).toLowerCase();
  const books = state.books.filter((b) =>
    (currentTab === ALL || b.shelf === currentTab) &&
    (!q || norm([b.series, b.author, b.label, b.isbn].join(' ')).toLowerCase().includes(q)));

  // シリーズごとにまとめる
  const groups = new Map();
  for (const b of books) {
    const k = seriesKey(b);
    if (!groups.has(k)) groups.set(k, { key: k, series: b.series, author: b.author, shelf: b.shelf, books: [] });
    const g = groups.get(k);
    g.books.push(b);
    if (!g.author && b.author) g.author = b.author;
  }
  const list = [...groups.values()].sort((a, b) => a.series.localeCompare(b.series, 'ja'));
  const shelfName = (id) => state.shelves.find((s) => s.id === id)?.name || '';

  $('#summary').textContent = books.length ? `${list.length}作品 ・ ${books.length}冊` : '';

  if (!books.length) {
    $('#list').innerHTML = state.books.length
      ? '<div class="empty">該当する本がありません</div>'
      : '<div class="empty">まだ本が登録されていません。<br>下の「📷 写真で追加」から、<br>裏表紙のバーコードを撮影してください。</div>';
    return;
  }

  const rows = list.map((g) => {
    g.books.sort((a, b) => (parseFloat(a.volume) || 0) - (parseFloat(b.volume) || 0));
    const nums = [...new Set(g.books.map((b) => parseInt(b.volume, 10)).filter((n) => n > 0))].sort((a, b) => a - b);
    const noVol = g.books.filter((b) => !(parseInt(b.volume, 10) > 0)).length;
    const volText = [nums.length ? compressVolumes(nums) + '巻' : '', noVol ? (nums.length ? `＋巻数なし${noVol}` : '単巻') : ''].filter(Boolean).join(' ');
    const miss = missingVolumes(nums);
    const open = openSeries.has(g.key);
    const sub = [g.author, currentTab === ALL ? shelfName(g.shelf) : ''].filter(Boolean).join(' ・ ');
    let html = `<tr class="series" data-key="${esc(g.key)}">
      <td><div class="t-title">${esc(g.series)}</div>${sub ? `<div class="t-author">${esc(sub)}</div>` : ''}</td>
      <td><div class="t-vols">${esc(volText)}</div>${miss.length ? `<div class="t-missing">抜け: ${esc(compressVolumes(miss))}</div>` : ''}</td>
      <td class="t-count">${g.books.length}冊</td></tr>`;
    if (open) {
      html += `<tr class="detail"><td colspan="3"><div class="vol-chips">${g.books.map((b) =>
        `<button class="vol-chip${b.read ? ' read' : ''}" data-id="${esc(b.id)}">${b.volume ? esc(b.volume) + '巻' : '編集'}</button>`).join('')}</div></td></tr>`;
    }
    return html;
  }).join('');

  $('#list').innerHTML = `<table class="books"><thead><tr><th>タイトル</th><th>所持巻</th><th class="t-count">冊数</th></tr></thead><tbody>${rows}</tbody></table>`;
}

$('#tabs').addEventListener('click', (e) => {
  const t = e.target.closest('[data-tab]');
  if (!t) return;
  currentTab = t.dataset.tab;
  render();
  window.scrollTo({ top: 0 });
});
$('#list').addEventListener('click', (e) => {
  const chip = e.target.closest('.vol-chip');
  if (chip) { openEdit(chip.dataset.id); return; }
  const row = e.target.closest('tr.series');
  if (!row) return;
  const k = row.dataset.key;
  openSeries.has(k) ? openSeries.delete(k) : openSeries.add(k);
  render();
});
$('#search').addEventListener('input', (e) => { query = e.target.value; render(); });

/* ---------------- 設定（タブ編集・バックアップ） ---------------- */

function renderShelfEditor() {
  $('#shelf-editor').innerHTML = state.shelves.map((s, i) => `
    <div class="shelf-row" data-i="${i}">
      <input data-f="name" value="${esc(s.name)}" aria-label="タブ名">
      <div class="ops">
        <button type="button" class="btn" data-op="up" ${i === 0 ? 'disabled' : ''} aria-label="上へ">↑</button>
        <button type="button" class="btn" data-op="down" ${i === state.shelves.length - 1 ? 'disabled' : ''} aria-label="下へ">↓</button>
        ${s.fallback ? '' : '<button type="button" class="btn danger" data-op="del" aria-label="削除">✕</button>'}
      </div>
      ${s.fallback ? '<div class="kw muted small">どのキーワードにも当てはまらない本が入ります</div>'
        : `<input class="kw" data-f="keywords" value="${esc((s.keywords || []).join(', '))}" placeholder="キーワード（例: ジャンプコミックス, ジャンプ）" aria-label="キーワード">`}
    </div>`).join('');
}
$('#shelf-editor').addEventListener('input', (e) => {
  const row = e.target.closest('.shelf-row');
  if (!row) return;
  const s = state.shelves[+row.dataset.i];
  if (e.target.dataset.f === 'name') s.name = e.target.value;
  if (e.target.dataset.f === 'keywords') s.keywords = e.target.value.split(/[,、，]/).map((x) => x.trim()).filter(Boolean);
  save();
  render();
});
$('#shelf-editor').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-op]');
  if (!btn) return;
  const i = +btn.closest('.shelf-row').dataset.i;
  const sh = state.shelves;
  if (btn.dataset.op === 'up' && i > 0) [sh[i - 1], sh[i]] = [sh[i], sh[i - 1]];
  if (btn.dataset.op === 'down' && i < sh.length - 1) [sh[i + 1], sh[i]] = [sh[i], sh[i + 1]];
  if (btn.dataset.op === 'del') {
    const n = state.books.filter((b) => b.shelf === sh[i].id).length;
    if (!confirm(`タブ「${sh[i].name}」を削除しますか？` + (n ? `\n入っている${n}冊は「${fallbackShelf().name}」に移ります。` : ''))) return;
    const fb = fallbackShelf().id;
    state.books.forEach((b) => { if (b.shelf === sh[i].id) b.shelf = fb; });
    sh.splice(i, 1);
  }
  save();
  renderShelfEditor();
  render();
});
$('#shelf-add').addEventListener('click', () => {
  const name = prompt('新しいタブの名前（例: 少年ガンガン）');
  if (!name) return;
  const idx = state.shelves.findIndex((s) => s.fallback);
  const shelf = { id: uid(), name: name.trim(), keywords: [name.trim()] };
  idx >= 0 ? state.shelves.splice(idx, 0, shelf) : state.shelves.push(shelf);
  save();
  renderShelfEditor();
  render();
});
$('#btn-settings').addEventListener('click', () => { renderShelfEditor(); $('#dlg-settings').showModal(); });

async function shareOrDownload(blob, filename) {
  const file = new File([blob], filename, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
const today = () => new Date().toISOString().slice(0, 10);

$('#export-json').addEventListener('click', () => {
  shareOrDownload(new Blob([JSON.stringify({ app: 'hondana', version: 1, ...state }, null, 2)], { type: 'application/json' }), `hondana-${today()}.json`);
});
$('#export-csv').addEventListener('click', () => {
  const name = (id) => state.shelves.find((s) => s.id === id)?.name || '';
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [['分類', 'タイトル', '巻', '著者', '出版社', 'レーベル', 'ISBN', '読了', '追加日', 'メモ'].map(q).join(',')];
  for (const b of state.books) {
    lines.push([name(b.shelf), b.series, b.volume, b.author, b.publisher, b.label, b.isbn, b.read ? '済' : '', b.addedAt.slice(0, 10), b.memo].map(q).join(','));
  }
  shareOrDownload(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv' }), `hondana-${today()}.csv`);
});
$('#import-json').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (!Array.isArray(d.books) || !Array.isArray(d.shelves)) throw new Error('形式が違います');
    if (!confirm(`${d.books.length}冊のデータを読み込みます。\n現在のデータ（${state.books.length}冊）は置き換えられます。よろしいですか？`)) return;
    state = { books: d.books, shelves: d.shelves };
    save();
    renderShelfEditor();
    render();
    toast('読み込みました');
  } catch (err) {
    alert('読み込みに失敗しました: ' + err.message);
  }
});

/* ---------------- 起動 ---------------- */

render();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
// 保存データが消されにくくする（対応ブラウザのみ）
navigator.storage?.persist?.().catch(() => {});

// テスト用に一部の関数を公開
window.__hondana = { splitVolume, classify, isIsbn13, normalizeIsbn, scanImageFile, compressVolumes, cleanAuthor };
