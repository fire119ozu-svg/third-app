'use strict';

/* ====================================================================
 * 本棚管理 — 写真のバーコード(ISBN)から本を登録し、掲載誌ごとのタブで管理する
 * ==================================================================== */

const STORE_KEY = 'hondana.v1';
const ALL = '__all__';

// タブ名ごとの振り分けキーワード（レーベル名など）
const SHELF_PRESETS = [
  { id: 'jump', names: ['ジャンプ', '少年ジャンプ'], keywords: ['ジャンプコミックス', 'ジャンプ・コミックス', 'JUMP COMICS', '少年ジャンプ', 'ジャンプ'] },
  { id: 'sunday', names: ['サンデー', '少年サンデー'], keywords: ['少年サンデーコミックス', '少年サンデー', 'サンデー'] },
  { id: 'magazine', names: ['マガジン', '少年マガジン'], keywords: ['講談社コミックス', '少年マガジン', 'マガジン'] },
  { id: 'gangan', names: ['ガンガン', '少年ガンガン'], keywords: ['ガンガンコミックス', '少年ガンガン', 'ガンガン'] },
  { id: 'champion', names: ['チャンピオン', '少年チャンピオン'], keywords: ['少年チャンピオン', 'チャンピオン'] },
  { id: 'blade', names: ['ブレイドコミック', 'ブレイドコミックス', 'ブレイド'], keywords: ['ブレイドコミックス', 'BLADE COMICS', 'ブレイド'] },
  { id: 'gfantasy', names: ['Gファンタジー'], keywords: ['Gファンタジーコミックス', 'Gファンタジー'] },
  { id: 'dragonage', names: ['ドラゴンコミックAGE', 'ドラゴンコミックスエイジ', 'ドラゴンエイジ'], keywords: ['ドラゴンコミックスエイジ', 'ドラゴンコミックス', 'ドラゴンエイジ', 'DRAGON COMICS AGE'] },
  { id: 'sirius', names: ['シリウス', 'シリウスコミックス', '月刊少年シリウス'], keywords: ['講談社コミックス シリウス', '講談社コミックスシリウス', 'シリウスコミックス', 'SIRIUS COMICS', '少年シリウス', 'シリウス', 'SKC'] },
  { id: 'yj', names: ['ヤンジャン', 'ヤングジャンプ'], keywords: ['ヤングジャンプ', 'ヤンジャン'] },
  { id: 'yanmaga', names: ['ヤンマガ', 'ヤングマガジン'], keywords: ['講談社コミックスヤングマガジン', 'ヤングマガジン', 'ヤンマガ'] },
  { id: 'gekkanmaga', names: ['月刊マガジン', '月刊少年マガジン'], keywords: ['講談社コミックス月刊マガジン', '月刊少年マガジン', '月刊マガジン', '月マガ'] },
  { id: 'afternoon', names: ['アフタヌーン'], keywords: ['講談社コミックスアフタヌーン', 'アフタヌーンKC', 'アフタヌーン'] },
  { id: 'morning', names: ['モーニング'], keywords: ['講談社コミックスモーニング', 'モーニングKC', 'モーニング'] },
  { id: 'bessatsumaga', names: ['別冊マガジン', '別マガ'], keywords: ['講談社コミックス別冊少年マガジン', '別冊少年マガジン', '別マガ'] },
  { id: 'magapoke', names: ['マガポケ', 'マガジンポケット'], keywords: ['マガジンポケット', 'マガポケ'] },
  { id: 'jumpplus', names: ['ジャンプ+', '少年ジャンプ+'], keywords: ['ジャンプコミックス+', 'ジャンプ+', '少年ジャンプ+'] },
  { id: 'jsq', names: ['ジャンプSQ', 'ジャンプスクエア'], keywords: ['ジャンプコミックスSQ', 'ジャンプSQ', 'ジャンプスクエア'] },
  { id: 'big', names: ['ビッグコミックス', 'ビッグコミック'], keywords: ['ビッグコミックス', 'ビッグコミック', 'スピリッツ'] },
  { id: 'gbunko', names: ['少年サンデーS'], keywords: ['少年サンデーコミックススペシャル'] },
  { id: 'kadokawa', names: ['角川コミックス・エース', '角川'], keywords: ['角川コミックス・エース', 'カドカワコミックス・エース', '角川コミックス', 'カドカワコミックス', '少年エース'] },
  { id: 'dengeki', names: ['電撃コミックス'], keywords: ['電撃コミックス', '電撃大王'] },
  { id: 'mf', names: ['MFコミックス'], keywords: ['MFコミックス', 'コミックアライブ'] },
  { id: 'margaret', names: ['マーガレット'], keywords: ['マーガレットコミックス', 'マーガレット'] },
  { id: 'ribon', names: ['りぼん'], keywords: ['りぼんマスコットコミックス', 'りぼん'] },
  { id: 'hanayume', names: ['花とゆめ'], keywords: ['花とゆめコミックス', '花とゆめ'] },
  // ライトノベルのレーベル
  { id: 'gcnovels', names: ['GCノベルズ', 'GC novels', 'GC NOVELS'], keywords: ['GCノベルズ', 'GC novels', 'GCノベルス'] },
  { id: 'dengekibunko', names: ['電撃文庫'], keywords: ['電撃文庫'] },
  { id: 'mfbunko', names: ['MF文庫J'], keywords: ['MF文庫J', 'MF文庫'] },
  { id: 'mfbooks', names: ['MFブックス'], keywords: ['MFブックス', 'MF books'] },
  { id: 'sneaker', names: ['スニーカー文庫'], keywords: ['角川スニーカー文庫', 'スニーカー文庫'] },
  { id: 'fantasia', names: ['ファンタジア文庫'], keywords: ['富士見ファンタジア文庫', 'ファンタジア文庫'] },
  { id: 'gagaga', names: ['ガガガ文庫'], keywords: ['ガガガ文庫'] },
  { id: 'gabunko', names: ['GA文庫'], keywords: ['GA文庫'] },
  { id: 'famitsu', names: ['ファミ通文庫'], keywords: ['ファミ通文庫'] },
  { id: 'overlap', names: ['オーバーラップ文庫'], keywords: ['オーバーラップ文庫', 'オーバーラップノベルス'] },
  { id: 'dashx', names: ['ダッシュエックス文庫'], keywords: ['ダッシュエックス文庫'] },
  { id: 'hjbunko', names: ['HJ文庫'], keywords: ['HJ文庫', 'HJノベルス'] },
  { id: 'ranobe', names: ['講談社ラノベ文庫'], keywords: ['講談社ラノベ文庫'] },
  { id: 'kadokawabooks', names: ['カドカワBOOKS'], keywords: ['カドカワBOOKS', 'カドカワブックス'] },
  { id: 'earthstar', names: ['アース・スターノベル'], keywords: ['アース・スターノベル', 'アース・スター ノベル'] },
];
// タブは本が追加されたときに自動で作られる。レーベルも出版社も分からない本は「その他」
const NO_TAB_NAME = 'その他';
const DEFAULT_SHELVES = [
  { id: 'other', name: NO_TAB_NAME, keywords: [], fallback: true },
];

/* ---------------- 状態 ---------------- */

let state = load();
let currentTab = ALL;
let openSeries = new Set();
let query = '';
let filterNew = false; // 「新刊あり」の作品だけ表示

function load() {
  let s = null;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const j = JSON.parse(raw);
      if (Array.isArray(j.books) && Array.isArray(j.shelves)) s = j;
    }
  } catch (e) { /* 読めなければ初期化 */ }
  return upgrade(s || { books: [], shelves: structuredClone(DEFAULT_SHELVES) });
}
// 古い形式のデータに足りない項目を補う
function upgrade(s) {
  s.complete = s.complete && typeof s.complete === 'object' ? s.complete : {}; // 作品名キー → true（完結・全巻そろい）
  s.aliases = s.aliases && typeof s.aliases === 'object' ? s.aliases : {}; // 検索で出た作品名 → 自分の表での作品名
  s.meta = s.meta && typeof s.meta === 'object' ? s.meta : {}; // 作品名キー → 表紙・あらすじ
  s.latest = s.latest && typeof s.latest === 'object' ? s.latest : {}; // 作品名キー → { volume, checkedAt, source } 既刊の最新巻
  return s;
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

// 文中で最も前に出てくるキーワードを優先し、同じ位置なら長い方を採用（空白は無視）
// （「ヤングジャンプコミックス」を「ジャンプ」ではなく「ヤンジャン」に振り分けるため）
// 戻り値: 既存タブの id / 'preset:<id>'（まだ無い既知のタブ）/ 'label:<レーベル名>'（新しいタブ）/ 「その他」の id
const squash = (x) => norm(x).toLowerCase().replace(/\s+/g, '');
function presetExists(p) {
  return state.shelves.some((sh) => sh.id === p.id || p.names.some((n) => nameKey(n) === nameKey(sh.name)));
}
function classify(book) {
  // レーベル名だけで判定（出版社名「マイクロマガジン社」が「マガジン」に当たる、などを防ぐ）
  const text = squash(book.label || '');
  let best = null;
  const consider = (keywords, id) => {
    for (const kw of keywords || []) {
      const k = squash(kw);
      const pos = k ? text.indexOf(k) : -1;
      if (pos < 0) continue;
      if (!best || pos < best.pos || (pos === best.pos && k.length > best.len)) best = { pos, len: k.length, id };
    }
  };
  for (const sh of state.shelves) consider([...(sh.keywords || []), sh.fallback ? '' : sh.name], sh.id);
  for (const p of SHELF_PRESETS) if (!presetExists(p)) consider(p.keywords, 'preset:' + p.id);
  if (best) return best.id;
  // 合うタブが無い → レーベル名、無ければ出版社名で新しいタブ
  const label = cleanLabel(book.label) || norm(book.publisher).slice(0, 20);
  return label ? 'label:' + label : fallbackShelf().id;
}
// 種類（マンガ / ライトノベル）をレーベル名から判定
const KINDS = { manga: 'マンガ', novel: 'ライトノベル' };
function kindOf(book) {
  const l = norm(book.label);
  if (/コミック|comic/i.test(l)) return 'manga';
  if (/文庫|ノベル|novel|ブックス|books|新文芸|ラノベ/i.test(l)) return 'novel';
  return 'manga';
}
const bookKind = (b) => (b.kind === 'novel' ? 'novel' : 'manga');
let currentKind = (() => { try { return localStorage.getItem('hondana.kind') === 'novel' ? 'novel' : 'manga'; } catch (e) { return 'manga'; } })();
function setKind(k) {
  currentKind = k;
  try { localStorage.setItem('hondana.kind', k); } catch (e) { /* noop */ }
}
function kindOptions(selected) {
  return Object.entries(KINDS).map(([k, v]) => `<option value="${k}"${k === selected ? ' selected' : ''}>${v}</option>`).join('');
}

function cleanLabel(label) {
  const l = norm(label).replace(/[\s　]+/g, ' ').replace(/^(講談社|集英社|小学館|KADOKAWA|秋田書店|スクウェア・エニックス)\s*/, '').trim();
  return l.length > 20 ? l.slice(0, 20) : l;
}
// 'preset:' / 'label:' の仮の id を、実際のタブ（無ければ作る）に変える
function ensureShelf(id) {
  if (!id) return fallbackShelf().id;
  let sh = null;
  if (id.startsWith('preset:')) {
    const p = SHELF_PRESETS.find((x) => x.id === id.slice(7));
    if (!p) return fallbackShelf().id;
    sh = state.shelves.find((x) => x.id === p.id || p.names.some((n) => nameKey(n) === nameKey(x.name)));
    if (!sh) sh = { id: p.id, name: p.names[0], keywords: [...p.keywords] };
  } else if (id.startsWith('label:')) {
    const name = id.slice(6);
    sh = state.shelves.find((x) => nameKey(x.name) === nameKey(name));
    if (!sh) sh = { id: uid(), name, keywords: [name] };
  } else {
    return state.shelves.some((x) => x.id === id) ? id : fallbackShelf().id;
  }
  if (!state.shelves.includes(sh)) {
    const idx = state.shelves.findIndex((x) => x.fallback);
    idx >= 0 ? state.shelves.splice(idx, 0, sh) : state.shelves.push(sh);
  }
  return sh.id;
}
function shelfLabel(id) {
  if (id.startsWith('preset:')) return (SHELF_PRESETS.find((x) => x.id === id.slice(7))?.names[0] || '') + '（新しいタブ）';
  if (id.startsWith('label:')) return id.slice(6) + '（新しいタブ）';
  return state.shelves.find((x) => x.id === id)?.name || '';
}
// select に仮の id の選択肢が無ければ足してから選ぶ
function selectShelf(select, id) {
  if (![...select.options].some((o) => o.value === id)) select.insertAdjacentHTML('beforeend', `<option value="${esc(id)}">${esc(shelfLabel(id))}</option>`);
  select.value = id;
}

/* ---------------- タイトル・巻数 ---------------- */

// 漢数字（四十一 など）を数字に
function kanjiNum(k) {
  const d = { 〇: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  let total = 0, cur = 0;
  for (const ch of k) {
    if (ch in d) cur = cur * 10 + d[ch];
    else if (ch === '十') { total += (cur || 1) * 10; cur = 0; }
    else if (ch === '百') { total += (cur || 1) * 100; cur = 0; }
  }
  return total + cur;
}
const KANJI_DIGITS = '〇一二三四五六七八九十百';
// 「One piece 巻1」のように前に区切りがある単独の「巻」も巻数の印として扱う（「絵巻」などは対象外）
const VOL_MARK = '(?:巻ノ|巻の|巻之|第|vol\\.?|#|(?<=[\\s.．・,、])巻)';
// 作品名の末尾に残った「.」「巻ノ」などを落とす
function cleanSeriesName(t) {
  return fixSentenceCase(norm(t).replace(new RegExp(`[\\s.．。・,、:：]*${VOL_MARK}?[\\s.．。・,、:：]*$`, 'i'), '').trim());
}
// 国会図書館の「One piece」「Hunter x hunter」のような書き方（先頭だけ大文字）は、マンガの表記に多い大文字に直す
function fixSentenceCase(t) {
  return /^[A-Z][a-z]+(?: [a-z×x]+)+$/.test(t) ? t.toUpperCase().replace(/ X /g, '×') : t;
}
// 「Naruto. 巻ノ41 (自来也の選択!!)」「ONE PIECE 107」「鬼滅の刃 第23巻」などを 作品名 と 巻数 に分ける
const VOL_NUM = '(\\d{1,4}(?:\\.\\d{1,2})?)'; // 13.5 のような小数の巻にも対応
const volStr = (v) => String(parseFloat(v));
// 「転生したらスライムだった件 = Regarding Reincarnated to Slime 13」の「= 英語の題名」を取り除く（巻数は残す）
function stripParallelTitle(t) {
  const m = t.match(/^(.*?)\s*[=＝]\s*(.*)$/);
  if (!m || !m[1].trim()) return t;
  const left = m[1].trim();
  const num = m[2].match(new RegExp(`[\\s.．,]${VOL_NUM}\\s*巻?\\s*$`))?.[1];
  return num && !/\d\s*巻?$/.test(left) ? `${left} ${num}` : left;
}
// 「Naruto. 巻ノ41 (自来也の選択!!)」「ONE PIECE 107」「鬼滅の刃 第23巻」「転スラ 13.5」などを 作品名 と 巻数 に分ける
function splitVolume(title, volumeHint) {
  const toArabic = (x) => norm(x).replace(new RegExp(`(巻ノ|巻の|巻之|第)\\s*([${KANJI_DIGITS}]+)`, 'g'), (_, mk, k) => mk + kanjiNum(k));
  let t = stripParallelTitle(toArabic(title).replace(/\s+/g, ' '));
  let vol = toArabic(volumeHint).match(/\d+(?:\.\d+)?/)?.[0] || '';
  // 「作品名 番外編 ～サブタイトル～」→ 作品名の番外編（巻数なし）
  const ex = t.match(/^(.+?)[\s.．・:：]*(番外編|外伝|短編集|EX)(?:[\s.．・:：~〜～(（「『【\-―].*)?$/i);
  if (ex && cleanSeriesName(ex[1]) && !/\d\s*$/.test(ex[1])) return { series: cleanSeriesName(ex[1]), volume: '', extra: true };
  // 末尾の (ジャンプコミックス) のようなレーベル表記を除去
  t = t.replace(/\s*[(（][^()（）]*(コミックス|COMICS|文庫|ノベルス)[^()（）]*[)）]\s*$/i, '');
  const sub = '(?:\\s*[(（「『〈【―\\-‐:：].*)?';
  const patterns = [
    // 「巻ノ41」「第23巻」「Vol.3」のように印が付いた巻数（後ろにサブタイトルがあってもよい）
    new RegExp(`^(.*?)[\\s.．・,、]*${VOL_MARK}\\s*${VOL_NUM}\\s*巻?(?:[\\s(（「『〈【―\\-‐:：].*)?$`, 'i'),
    // 「ONE PIECE 107」「BLEACH 74 (サブタイトル)」「転スラ 13.5」のように末尾の数字
    new RegExp(`^(.*?)[\\s・]*[(（]?\\s*${VOL_NUM}\\s*[)）]?\\s*巻?${sub}$`),
  ];
  for (const re of patterns) {
    const m = t.match(re);
    if (!m || !cleanSeriesName(m[1])) continue;
    const v = volStr(m[2]);
    if (!vol) vol = v;
    if (volStr(vol) === v) { t = cleanSeriesName(m[1]); break; }
  }
  return { series: cleanSeriesName(t) || t, volume: vol ? volStr(vol) : '' };
}

function cleanAuthor(a) {
  // 国会図書館の「姓, 名」形式（岸本, 斉史）は1人の名前としてつなげる
  a = norm(a).replace(/\s*[,、，]\s*(\d{4})?\s*-\s*(\d{4})?\s*$/, ''); // 末尾の「, 1961-」「, -」（生没年）
  a = a.replace(/^([^\s,、，]{1,3})\s*[,、，]\s*([^\s,、，]{1,3})$/, '$1$2');
  return norm(a)
    .split(/\s*[,、，;；]\s*|\s+[/／]\s+/)
    .map((x) => x
      .replace(/[／/]?\s*(著者|原作|漫画|作画|監修|キャラクター原案|著|作|画|絵|文|編)$/, '')
      .replace(/\s*\d{4}-?(\d{4})?$/, '')
      .trim())
    .filter(Boolean)
    .filter((x, i, arr) => arr.indexOf(x) === i)
    .join('、');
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
  let item = null;
  // 古い本は ISBN-10 でしか登録されていないことがあるので、見つからなければ10桁でも探す
  for (const q of [isbn, isbn13to10(isbn)].filter(Boolean)) {
    const xml = await fetchText(`https://ndlsearch.ndl.go.jp/api/opensearch?isbn=${q}`);
    item = new DOMParser().parseFromString(xml, 'application/xml').getElementsByTagName('item')[0];
    if (item) break;
  }
  if (!item) return null;
  const tag = (name) => item.getElementsByTagName(name)[0]?.textContent || '';
  return {
    title: tag('title'), volumeHint: tag('dcndl:volume'),
    author: tag('dc:creator') || tag('author'), publisher: tag('dc:publisher'),
    label: tag('dcndl:seriesTitle'), cover: '',
  };
}

// タイトルで検索（ISBN の無い本・読み取れない本用）
async function searchByTitle(q) {
  q = norm(q);
  if (!q) return [];
  const out = [];
  const push = (r) => {
    const { series, volume } = splitVolume(r.title, r.volumeHint);
    const isbn = normalizeIsbn(r.isbn || '') || '';
    const item = { title: norm(r.title), series, volume, author: cleanAuthor(r.author), publisher: norm(r.publisher), label: norm(r.label), isbn, cover: r.cover || '' };
    const dup = out.find((x) => (isbn && x.isbn === isbn) || (nameKey(x.series) === nameKey(series) && x.volume === volume && nameKey(x.publisher) === nameKey(item.publisher)));
    if (dup) { for (const k of Object.keys(item)) if (!dup[k] && item[k]) dup[k] = item[k]; } else out.push(item);
  };
  const jobs = [
    fetchText(`https://ndlsearch.ndl.go.jp/api/opensearch?title=${encodeURIComponent(q)}&cnt=40`).then((xml) => {
      const doc = new DOMParser().parseFromString(xml, 'application/xml');
      for (const item of doc.getElementsByTagName('item')) {
        const tag = (name) => item.getElementsByTagName(name)[0]?.textContent || '';
        const isbn = [...item.getElementsByTagName('dc:identifier')].find((e) => /ISBN/i.test(e.getAttribute('xsi:type') || ''))?.textContent || '';
        push({ title: tag('title'), volumeHint: tag('dcndl:volume'), author: tag('dc:creator') || tag('author'), publisher: tag('dc:publisher'), label: tag('dcndl:seriesTitle'), isbn });
      }
    }),
    fetchJson(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent('intitle:' + q)}&maxResults=40&langRestrict=ja`).then((j) => {
      for (const it of j.items || []) {
        const v = it.volumeInfo || {};
        const ids = v.industryIdentifiers || [];
        const isbn = (ids.find((x) => x.type === 'ISBN_13') || ids.find((x) => x.type === 'ISBN_10'))?.identifier || '';
        push({ title: [v.title, v.subtitle].filter(Boolean).join(' '), volumeHint: '', author: (v.authors || []).join('、'), publisher: v.publisher || '', label: '', isbn,
          cover: (v.imageLinks?.thumbnail || '').replace(/^http:/, 'https:') });
      }
    }),
  ];
  const res = await Promise.allSettled(jobs);
  if (res.every((r) => r.status === 'rejected')) throw new Error('検索サービスにつながりませんでした');
  const qk = nameKey(q);
  return out
    .filter((x) => x.series)
    .sort((a, b) => (nameKey(b.series).startsWith(qk) - nameKey(a.series).startsWith(qk))
      || a.series.localeCompare(b.series, 'ja') || (parseFloat(a.volume) || 0) - (parseFloat(b.volume) || 0))
    .slice(0, 60);
}

$('#title-search-btn').addEventListener('click', async () => {
  const f = $('#edit-form');
  const box = $('#title-results');
  const q = f.series.value;
  if (!norm(q)) { toast('タイトルを入力してから検索してください'); f.series.focus(); return; }
  box.innerHTML = '<p class="muted small">検索中…</p>';
  try {
    const list = await searchByTitle(q);
    if (!list.length) { box.innerHTML = '<p class="muted small">見つかりませんでした。そのまま手入力で保存できます。</p>'; return; }
    box.innerHTML = '<p class="muted small">該当する本をタップすると入力されます</p>' + list.map((x, i) =>
      `<button type="button" class="result" data-i="${i}"><b>${esc(x.series)}${x.volume ? ' ' + esc(x.volume) + '巻' : ''}</b>
       <span>${esc([x.author, x.label || x.publisher].filter(Boolean).join(' ・ '))}</span></button>`).join('');
    box.onclick = (e) => {
      const btn = e.target.closest('.result');
      if (!btn) return;
      const x = list[+btn.dataset.i];
      const r = resolveSeries(x.series);
      f.series.value = r.series;
      f.volume.value = x.volume;
      f.author.value = x.author;
      f.publisher.value = x.publisher;
      f.label.value = x.label;
      f.isbn.value = x.isbn;
      if (!editingId) selectShelf(f.shelf, r.shelf || classify(x));
      box.innerHTML = '';
    };
  } catch (err) {
    box.innerHTML = `<p class="muted small">${esc(err.message)}</p>`;
  }
});

const lookupCache = new Map();
async function lookup(isbn) {
  if (lookupCache.has(isbn)) return lookupCache.get(isbn);
  let info = null;
  const titles = []; // 各情報源のタイトル（巻数が取れなかったときに別の情報源のタイトルから探す）
  for (const fn of [fromOpenBD, fromNDL, fromGoogle]) {
    try {
      const r = await fn(isbn);
      if (r && r.title) {
        titles.push(r);
        if (!info) info = { ...r };
        else {
          // 足りない項目だけ補完
          for (const k of Object.keys(r)) if (!info[k] && r[k]) info[k] = r[k];
        }
        if (info.label && info.author && info.publisher && splitVolume(info.title, info.volumeHint).volume) break;
      }
    } catch (e) { /* 次の情報源へ */ }
  }
  const book = { isbn, title: '', series: '', volume: '', author: '', publisher: '', label: '', cover: '', found: !!info };
  if (info) {
    let { series, volume, extra } = splitVolume(info.title, info.volumeHint);
    if (!volume && !extra) {
      // 例: 国会図書館「遊・戯・王 王国に嵐吹く!!」（巻数なし）→ Google Books「遊☆戯☆王 12」から巻数を取る
      for (const r of titles) {
        const sp = splitVolume(r.title, r.volumeHint);
        if (sp.volume) { volume = sp.volume; if (nameKey(series).startsWith(nameKey(sp.series))) series = sp.series; break; }
      }
    }
    Object.assign(book, {
      title: norm(info.title), series, volume,
      author: cleanAuthor(info.author), publisher: norm(info.publisher), label: norm(info.label), cover: info.cover || '',
    });
  }
  book.shelf = classify(book);
  book.kind = kindOf(book);
  lookupCache.set(isbn, book);
  return book;
}

/* ---------------- 作品名の照合 ---------------- */

// 表記ゆれ（全角半角・空白・記号）を無視して比べるためのキー
const nameKey = (s) => norm(s).toLowerCase().replace(/[\s・･\-‐―ー〜~!?！？☆★♪✙+＋:：.。、,]/g, '');
const volKey = (v) => (norm(v) === '' ? '' : String(parseFloat(norm(v))));

// 検索で得た作品名を、すでに表にある作品名（または以前に直した名前）に合わせる
function resolveSeries(fetched, volume = '') {
  const k = nameKey(fetched);
  if (!k) return { series: fetched, shelf: null };
  const alias = state.aliases[k];
  const target = alias ? nameKey(alias) : k;
  const hit = state.books.find((b) => nameKey(b.series) === target);
  if (hit) return { series: hit.series, shelf: hit.shelf };
  // 「遊・戯・王 王国に嵐吹く!!」のように、既にある作品名の後ろにサブタイトルが付いたもの → その作品（いちばん長く一致する作品名）
  // ただし同じ巻を既に持っている場合は別作品（「ドラゴンボール超 1」を「ドラゴンボール」の1巻にしない）
  let best = null;
  for (const b of state.books) {
    const bk = nameKey(b.series);
    if (bk.length >= 2 && target.startsWith(bk) && target.length > bk.length && (!best || bk.length > nameKey(best.series).length)) best = b;
  }
  if (best && !(volume && findSame(best.series, volume))) return { series: best.series, shelf: best.shelf };
  return { series: alias || fetched, shelf: null };
}
function findSame(series, volume) {
  const k = nameKey(series), v = volKey(volume);
  if (!k || v === '') return null;
  return state.books.find((b) => nameKey(b.series) === k && volKey(b.volume) === v) || null;
}

/* ---------------- 追加確認ダイアログ ---------------- */

function shelfOptions(selected) {
  const opts = state.shelves.map((s) => `<option value="${esc(s.id)}"${s.id === selected ? ' selected' : ''}>${esc(s.name)}</option>`);
  if (selected && !state.shelves.some((s) => s.id === selected)) opts.push(`<option value="${esc(selected)}" selected>${esc(shelfLabel(selected))}</option>`);
  return opts.join('');
}

let pendingCandidates = [];

// items: ISBN の文字列、または AI が読み取った本 { series, volume, author, publisher, label, isbn, confident }
async function openConfirm(items, statusText) {
  const dlg = $('#dlg-confirm');
  pendingCandidates = [];
  $('#confirm-list').innerHTML = '';
  $('#confirm-status').textContent = statusText || '';
  $('#confirm-ok').disabled = true;
  if (!dlg.open) dlg.showModal();

  for (const item of items) {
    const row = document.createElement('div');
    row.className = 'cand';
    const label = typeof item === 'string' ? item : `${item.series} ${item.volume || ''}`;
    row.innerHTML = `<div class="noimg"></div><div class="muted small">${esc(label)} を検索中…</div>`;
    $('#confirm-list').appendChild(row);
    const c = typeof item === 'string' ? await candidateFromIsbn(item) : await candidateFromRead(item);
    c.dup = (!!c.isbn && state.books.some((x) => x.isbn === c.isbn)) || !!findSame(c.series, c.volume);
    c.include = !c.dup && c.confident !== false;
    pendingCandidates.push(c);
    renderCandidate(row, c);
  }
  $('#confirm-ok').disabled = false;
}

// ISBN から追加候補を作る（作品名を既存の作品に合わせ、巻数が無ければタイトル検索で同じ ISBN の巻数を探す）
async function candidateFromIsbn(isbn) {
  const b = await lookup(isbn);
  const r = resolveSeries(b.series, b.volume);
  const c = { ...b, origSeries: b.series, series: r.series, shelf: r.shelf || b.shelf };
  if (b.found && !c.volume) {
    const hits = await searchByTitle(c.series).catch(() => []);
    const h = hits.find((x) => normalizeIsbn(x.isbn || '') === isbn && x.volume);
    if (h) c.volume = h.volume;
  }
  return c;
}
async function candidateFromRead(item) {
  const b = await enrichReadBook(item);
  const r = resolveSeries(b.series, b.volume);
  return { ...b, origSeries: b.series, series: r.series, shelf: r.shelf || b.shelf };
}

// AI が読み取った本に、ISBN・著者などを書誌検索で補う（見つからなくても読み取り結果のまま使う）
const titleSearchCache = new Map();
async function enrichReadBook(item) {
  const isbn = normalizeIsbn(item.isbn || '');
  if (isbn) {
    const b = await lookup(isbn);
    if (b.found) return { ...b, confident: item.confident };
  }
  const book = {
    isbn: isbn || '', title: norm(item.series) + (item.volume ? ' ' + item.volume : ''), series: norm(item.series),
    volume: volKey(item.volume) === 'NaN' ? '' : volKey(item.volume), author: cleanAuthor(item.author || ''),
    publisher: norm(item.publisher), label: norm(item.label), cover: '', found: true, confident: item.confident, fromAi: true,
    kind: item.kind === 'novel' || item.kind === 'manga' ? item.kind : '',
  };
  try {
    const key = nameKey(book.series);
    if (!titleSearchCache.has(key)) titleSearchCache.set(key, searchByTitle(book.series).catch(() => []));
    const hits = await titleSearchCache.get(key);
    const hit = hits.find((h) => nameKey(h.series) === key && volKey(h.volume) === book.volume && book.volume !== '');
    if (hit) for (const k of ['isbn', 'author', 'publisher', 'label']) if (!book[k] && hit[k]) book[k] = hit[k];
  } catch (e) { /* 検索できなくても続行 */ }
  book.shelf = classify(book);
  if (!book.kind) book.kind = kindOf(book);
  return book;
}

function renderCandidate(row, c) {
  row.innerHTML = `
    ${c.cover ? `<img src="${esc(c.cover)}" alt="" loading="lazy">` : '<div class="noimg"></div>'}
    <div class="fields">
      <label class="cand-head full"><input type="checkbox" data-k="include" ${c.include ? 'checked' : ''}> 追加する</label>
      <input data-k="series" value="${esc(c.series)}" placeholder="タイトル" aria-label="タイトル" list="series-list">
      <input data-k="volume" value="${esc(c.volume)}" placeholder="巻" inputmode="decimal" aria-label="巻">
      <input data-k="author" class="full" value="${esc(c.author)}" placeholder="著者" aria-label="著者">
      <select data-k="shelf" class="full" aria-label="分類">${shelfOptions(c.shelf)}</select>
      <select data-k="kind" class="full" aria-label="種類">${kindOptions(c.kind || 'manga')}</select>
      <div class="meta">
        ${c.isbn ? 'ISBN ' + esc(c.isbn) : (c.fromAi ? 'AI読み取り' : '')}${c.label ? ' ・ ' + esc(c.label) : ''}${c.publisher ? ' ・ ' + esc(c.publisher) : ''}
        ${c.found ? '' : '<div class="warn">書誌情報が見つかりませんでした。タイトルを入力してください。</div>'}
        ${c.confident === false ? '<div class="warn">写真からはっきり読み取れませんでした。内容を確認してください。</div>' : ''}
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
    // 作品名を手で直した場合は覚えておき、次回から自動で合わせる
    if (c.origSeries && nameKey(c.origSeries) !== nameKey(c.series)) state.aliases[nameKey(c.origSeries)] = norm(c.series);
    const nb = makeBook(c);
    joinSeries(nb);
    state.books.push(nb);
    added++;
  }
  // 追加した本が今の表示（マンガ/ライトノベル）に1冊も無ければ、その種類に切り替える
  const addedKinds = pendingCandidates.filter((c) => c.include).map((c) => (c.kind === 'novel' ? 'novel' : 'manga'));
  if (addedKinds.length && !addedKinds.includes(currentKind)) { setKind(addedKinds[0]); currentTab = ALL; }
  save();
  render();
  if (added) toast(`${added}冊追加しました`);
});

// 同じ作品の本はすべて同じタブ・同じ種類に置く（いちばん冊数の多いタブ・種類に合わせる）
function seriesHome(series, exceptId) {
  const k = nameKey(series);
  const others = state.books.filter((b) => b.id !== exceptId && nameKey(b.series) === k);
  if (!others.length) return null;
  const top = (arr) => { const c = {}; arr.forEach((x) => { c[x] = (c[x] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1])[0][0]; };
  return { shelf: top(others.map((b) => b.shelf)), kind: top(others.map(bookKind)) };
}
function joinSeries(book) {
  const home = seriesHome(book.series, book.id);
  if (home) { book.shelf = home.shelf; book.kind = home.kind; }
}
function moveSeries(series, shelf, kind) {
  const k = nameKey(series);
  for (const b of state.books) if (nameKey(b.series) === k) { b.shelf = shelf; b.kind = kind; }
}
function removeEmptyShelves() {
  const used = new Set(state.books.map((b) => b.shelf));
  state.shelves = state.shelves.filter((x) => x.fallback || used.has(x.id));
}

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
    shelf: ensureShelf(c.shelf || classify(c)),
    kind: c.kind === 'novel' || c.kind === 'manga' ? c.kind : kindOf(c),
    read: !!c.read,
    memo: c.memo || '',
    addedAt: new Date().toISOString(),
    ...(c.source ? { source: c.source } : {}), // 'excel' = Excel から読み込んだ本
  };
}

/* ---------------- 文字認識（OCR）で ISBN を読む ---------------- */
// バーコードが無い本でも、裏表紙や奥付に印刷された「ISBN978-4-06-376578-6」の文字から読み取る

function isIsbn10(c) {
  if (!/^\d{9}[\dX]$/.test(c)) return false;
  let sum = 0;
  for (let i = 0; i < 10; i++) sum += (c[i] === 'X' ? 10 : +c[i]) * (10 - i);
  return sum % 11 === 0;
}

// OCR の結果の文字列から ISBN を拾う（チェックディジットが合うものだけ）
function findIsbnsInText(text) {
  const found = new Set();
  const fixed = norm(text).toUpperCase().replace(/O/g, '0');
  for (const line of fixed.split(/\n/)) {
    const digits = line.replace(/[^0-9X]/g, '');
    for (let i = 0; i + 13 <= digits.length; i++) {
      const c = digits.slice(i, i + 13);
      if (isIsbn13(c)) found.add(c);
    }
    // 古い本の10桁 ISBN（「ISBN」の後ろにあるものだけ）
    const m = line.match(/ISBN[^0-9]{0,3}([0-9][0-9\s\-‐−]{8,16}[0-9X])/);
    if (m) {
      const c = m[1].replace(/[^0-9X]/g, '');
      if (c.length === 10 && isIsbn10(c)) found.add(isbn10to13(c));
    }
  }
  return [...found];
}

let ocrWorkerPromise = null;
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.onload = resolve;
    el.onerror = () => reject(new Error('文字認識の準備に失敗しました（通信を確認してください）'));
    document.head.appendChild(el);
  });
}
function getOcrWorker() {
  if (!ocrWorkerPromise) {
    ocrWorkerPromise = (async () => {
      const base = new URL('vendor/tesseract/', location.href).href;
      if (!window.Tesseract) await loadScript(base + 'tesseract.min.js');
      const w = await Tesseract.createWorker('eng', 1, {
        workerPath: base + 'worker.min.js', corePath: base + 'core/', langPath: base + 'lang',
      });
      await w.setParameters({ tessedit_char_whitelist: 'ISBN0123456789-X', tessedit_pageseg_mode: '11' });
      return w;
    })().catch((e) => { ocrWorkerPromise = null; throw e; });
  }
  return ocrWorkerPromise;
}

async function ocrImageFile(file, onProgress) {
  const worker = await getOcrWorker();
  const { img, url } = await loadImage(file);
  const W = img.naturalWidth, H = img.naturalHeight;
  const found = new Set();
  try {
    // 写真全体 → 上半分・下半分を拡大、の順に試す（ISBN の文字は小さいことが多いため）
    const regions = [[0, 0, W, H, 2400], [0, 0, W, H * 0.55, 2400], [0, H * 0.45, W, H * 0.55, 2400]];
    for (let i = 0; i < regions.length; i++) {
      onProgress?.(i, regions.length);
      const [x, y, w, h, m] = regions[i];
      const { data } = await worker.recognize(cropTo(img, x, y, w, h, m));
      findIsbnsInText(data.text).forEach((c) => found.add(c));
      if (found.size) break;
    }
  } finally {
    URL.revokeObjectURL(url);
  }
  return [...found];
}

/* ---------------- 写真から追加 ---------------- */

$('#photo-input').addEventListener('change', async (e) => {
  const files = [...e.target.files];
  e.target.value = '';
  if (!files.length) return;
  const useAi = !!getApiKey();
  const isbns = new Set();
  const read = [];
  let failed = 0, aiError = null;
  for (const [n, f] of files.entries()) {
    const head = files.length > 1 ? `(${n + 1}/${files.length}) ` : '';
    try {
      toast(`${head}バーコードを読み取り中…`, 0);
      let r = await scanImageFile(f);
      if (r.length) { r.forEach((x) => isbns.add(x)); continue; }
      if (useAi) {
        // バーコードが無い → AI で背表紙・表紙・ISBN の文字を読む
        toast(`${head}AIが写真の本を読み取り中…`, 0);
        const books = await readBooksWithClaude(f);
        if (!books.length) failed++;
        for (const b of books) {
          const i = normalizeIsbn(b.isbn || '');
          if (i && !b.series) isbns.add(i); else read.push(b);
        }
        continue;
      }
      // AI 未設定 → 印刷された ISBN の文字を OCR で読む
      toast(`${head}バーコードが無いので、ISBNの文字を読み取り中…${ocrWorkerPromise ? '' : '（初回は準備に少し時間がかかります）'}`, 0);
      r = await ocrImageFile(f);
      if (!r.length) failed++;
      r.forEach((x) => isbns.add(x));
    } catch (err) {
      failed++;
      if (useAi) aiError = new Error(describeApiError(err));
      console.warn(err);
    }
  }
  $('#toast').hidden = true;
  // 同じ本の重複（AIで読んだ本と ISBN で読んだ本）を除く
  const items = [...isbns, ...read.filter((b, i, arr) => arr.findIndex((x) => nameKey(x.series) === nameKey(b.series) && volKey(x.volume) === volKey(b.volume)) === i)];
  if (!items.length) {
    const why = aiError ? `\n\nAI読み取りのエラー: ${aiError.message}` : '';
    const tips = useAi
      ? '・本の背表紙や表紙の文字が、はっきり写るように撮り直す'
      : '・バーコードか「ISBN978-…」の文字が大きく・はっきり写るように撮り直す\n・⚙︎設定で「AI読み取り」を有効にすると、背表紙の写真からも登録できます';
    if (confirm(`本を読み取れませんでした。${why}\n\n${tips}\n・手入力画面の「タイトルで検索」を使う\n\n手入力画面を開きますか？`)) openEdit(null);
    return;
  }
  const msg = `${items.length}冊を読み取りました` + (failed ? `（${failed}枚は読み取れず）` : '');
  openConfirm(items, msg);
});

/* ---------------- AI（Claude）で背表紙・表紙を読む ---------------- */
// 利用者自身の Anthropic API キーで、ブラウザから直接 Claude API を呼ぶ（キーはこの端末にだけ保存）

const API_KEY_STORE = 'hondana.anthropicKey';
function getApiKey() {
  try { return localStorage.getItem(API_KEY_STORE) || ''; } catch (e) { return ''; }
}
function setApiKey(v) {
  try { v ? localStorage.setItem(API_KEY_STORE, v) : localStorage.removeItem(API_KEY_STORE); } catch (e) { /* noop */ }
}

let anthropicModule = null;
async function getClaude() {
  const key = getApiKey();
  if (!key) throw new Error('APIキーが設定されていません');
  if (!anthropicModule) anthropicModule = await import('./vendor/anthropic-sdk.min.js');
  const Anthropic = anthropicModule.default;
  return new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 2 });
}

// 写真を長辺 1568px の JPEG にして送る（通信量と料金を抑える）
async function imageToBase64(file) {
  const { img, url } = await loadImage(file);
  try {
    const c = cropTo(img, 0, 0, img.naturalWidth, img.naturalHeight, 1568);
    return c.toDataURL('image/jpeg', 0.88).split(',')[1];
  } finally { URL.revokeObjectURL(url); }
}

const READ_SCHEMA = {
  type: 'object',
  properties: {
    books: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          series: { type: 'string', description: '作品名（巻数は含めない）' },
          volume: { type: 'string', description: '巻数の数字のみ。不明なら空文字' },
          author: { type: 'string' },
          publisher: { type: 'string' },
          label: { type: 'string', description: 'レーベル名（例: ジャンプコミックス、シリウスコミックス）' },
          isbn: { type: 'string', description: 'はっきり読める ISBN のみ。無ければ空文字' },
          confident: { type: 'boolean', description: '作品名と巻数を確実に読み取れたか' },
          kind: { type: 'string', enum: ['manga', 'novel'], description: 'マンガなら manga、ライトノベル・小説なら novel' },
        },
        required: ['series', 'volume', 'author', 'publisher', 'label', 'isbn', 'confident', 'kind'],
        additionalProperties: false,
      },
    },
  },
  required: ['books'],
  additionalProperties: false,
};

async function readBooksWithClaude(file) {
  const client = await getClaude();
  const data = await imageToBase64(file);
  const known = [...new Set(state.books.map((b) => b.series))].slice(0, 800);
  const prompt = [
    'この写真に写っている本（マンガの単行本やライトノベル）を、左から順に1冊ずつすべて挙げてください。',
    'マンガかライトノベル（小説）かを kind で区別してください。',
    '背表紙・表紙・裏表紙に印刷された文字（作品名、巻数、作者、出版社、レーベル、ISBN）を読み取ってください。',
    '同じ作品が何冊も並んでいる場合も、1冊ずつ別の項目にしてください。',
    '見えない情報は推測せず空文字にし、作品名か巻数が確実に読めない本は confident を false にしてください。',
    '写真の端で切れていて作品名が読めない本は含めないでください。',
    known.length ? `\n利用者がすでに登録している作品名の一覧です。同じ作品なら、この一覧の表記に合わせてください:\n${known.join(' / ')}` : '',
  ].join('\n');

  const res = await client.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: READ_SCHEMA } },
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } },
        { type: 'text', text: prompt },
      ],
    }],
  });
  if (res.stop_reason === 'refusal') throw new Error('AIがこの写真の読み取りを断りました');
  if (res.stop_reason === 'max_tokens') throw new Error('読み取り結果が長すぎました。写す冊数を減らしてください');
  const text = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  let parsed;
  try { parsed = JSON.parse(text); } catch (e) { throw new Error('AIの応答を読み取れませんでした'); }
  return (parsed.books || []).filter((b) => norm(b.series) || normalizeIsbn(b.isbn || ''));
}

function describeApiError(err) {
  const st = err?.status;
  if (st === 401) return 'APIキーが正しくありません';
  if (st === 403) return 'このAPIキーでは利用できません（権限を確認してください）';
  if (st === 429) return '利用上限に達しました。しばらく待つか、残高を確認してください';
  if (st === 400 && /credit|balance/i.test(err.message || '')) return 'APIの残高が不足しています';
  if (st >= 500) return 'AIのサーバーが混み合っています。少し待って再度お試しください';
  return err?.message || String(err);
}

$('#api-key-save').addEventListener('click', () => {
  setApiKey(norm($('#api-key').value));
  renderAiStatus();
  toast(getApiKey() ? 'APIキーを保存しました' : 'APIキーを削除しました');
});
$('#api-key-test').addEventListener('click', async () => {
  const v = norm($('#api-key').value);
  if (v) setApiKey(v);
  $('#ai-status').textContent = '接続を確認中…';
  try {
    const client = await getClaude();
    await client.models.retrieve('claude-opus-5-5');
    $('#ai-status').textContent = '✓ 使えます。バーコードの無い写真はAIで読み取ります。';
  } catch (err) {
    $('#ai-status').textContent = '× ' + describeApiError(err);
  }
});
function renderAiStatus() {
  $('#api-key').value = getApiKey();
  $('#ai-status').textContent = getApiKey() ? 'AI読み取り: 有効' : 'AI読み取り: 未設定（APIキーを入れると有効になります）';
}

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

function openEdit(id, preset) {
  editingId = id;
  const f = $('#edit-form');
  const b = id ? state.books.find((x) => x.id === id) : { shelf: currentTab !== ALL ? currentTab : fallbackShelf().id, kind: currentKind, ...preset };
  $('#edit-title').textContent = id ? '本を編集' : '本を手入力で追加';
  f.series.value = b.series || '';
  f.volume.value = b.volume ?? '';
  f.author.value = b.author || '';
  f.publisher.value = b.publisher || '';
  f.label.value = b.label || '';
  f.isbn.value = b.isbn || '';
  f.shelf.innerHTML = shelfOptions(b.shelf);
  f.kind.innerHTML = kindOptions(bookKind(b));
  f.read.checked = !!b.read;
  f.memo.value = b.memo || '';
  $('#edit-delete').hidden = !id;
  $('#title-results').innerHTML = '';
  $('#dlg-edit').showModal();
}

$('#dlg-edit').addEventListener('close', () => {
  if ($('#dlg-edit').returnValue !== 'ok') return;
  const f = $('#edit-form');
  const data = {
    series: f.series.value, volume: f.volume.value, author: f.author.value, publisher: f.publisher.value,
    label: f.label.value, isbn: normalizeIsbn(f.isbn.value) || norm(f.isbn.value), shelf: f.shelf.value, kind: f.kind.value,
    read: f.read.checked, memo: f.memo.value,
  };
  if (editingId) {
    const b = state.books.find((x) => x.id === editingId);
    const before = { series: b.series, shelf: b.shelf, kind: bookKind(b) };
    Object.assign(b, makeBook({ ...b, ...data }), { id: b.id, addedAt: b.addedAt, title: b.title || norm(data.series) });
    const renamed = nameKey(before.series) !== nameKey(b.series);
    if (b.shelf !== before.shelf || bookKind(b) !== before.kind) {
      // タブ・種類を変えたら作品ごと移す
      moveSeries(b.series, b.shelf, bookKind(b));
    } else if (renamed) {
      // 既にある作品名に変えたら、その作品のタブ・種類に合わせる
      joinSeries(b);
    }
  } else {
    const same = findSame(data.series, data.volume);
    if (same && !confirm(`「${same.series} ${same.volume}巻」はすでに登録されています。追加しますか？`)) return;
    const nb = makeBook(data);
    joinSeries(nb);
    state.books.push(nb);
    toast('追加しました');
  }
  removeEmptyShelves();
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
  if (!editingId) selectShelf(f.shelf, b.shelf);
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
// 13.5 のような小数の巻も順番どおりに並べる（1–13, 13.5, 14–23）
function compressMixed(vals) {
  const sorted = [...new Set(vals)].sort((a, b) => a - b);
  const out = [];
  let run = [];
  const flush = () => { if (run.length) out.push(compressVolumes(run)); run = []; };
  for (const v of sorted) {
    if (Number.isInteger(v) && (!run.length || v === run[run.length - 1] + 1)) run.push(v);
    else if (Number.isInteger(v)) { flush(); run.push(v); } else { flush(); out.push(String(v)); }
  }
  flush();
  return out.join(', ');
}
function missingVolumes(nums) {
  const miss = [];
  for (let k = 1; k < (nums[nums.length - 1] || 0); k++) if (!nums.includes(k)) miss.push(k);
  return miss;
}

const seriesKey = (b) => nameKey(b.series) + '|' + b.shelf;
const hasVol = (b) => volKey(b.volume) !== '' && volKey(b.volume) !== 'NaN';

function render() {
  // マンガ / ライトノベルの切り替え
  const kindCounts = { manga: 0, novel: 0 };
  for (const b of state.books) kindCounts[bookKind(b)]++;
  $('#kinds').innerHTML = Object.entries(KINDS).map(([k, v]) =>
    `<button class="kind${k === currentKind ? ' active' : ''}" data-kind="${k}">${v}<span class="n">${kindCounts[k]}</span></button>`).join('');
  const kindBooks = state.books.filter((b) => bookKind(b) === currentKind);

  // タブ（今の種類の本だけで数える）
  const counts = {};
  for (const b of kindBooks) counts[b.shelf] = (counts[b.shelf] || 0) + 1;
  // 本が入っているタブだけ表示（空のタブは設定画面にだけ出る）
  // 並び順は冊数の多い順（同数なら設定画面の順）。「その他」は常に最後
  const order = new Map(state.shelves.map((s, i) => [s.id, i]));
  const tabs = [{ id: ALL, name: 'すべて', n: kindBooks.length },
    ...state.shelves.filter((s) => counts[s.id] || s.id === currentTab)
      .map((s) => ({ id: s.id, name: s.name, n: counts[s.id] || 0, fallback: !!s.fallback }))
      .sort((a, b) => (a.fallback - b.fallback) || (b.n - a.n) || (order.get(a.id) - order.get(b.id)))];
  if (currentTab !== ALL && !state.shelves.some((s) => s.id === currentTab)) currentTab = ALL;
  $('#tabs').innerHTML = tabs.map((t) =>
    `<button class="tab${t.id === currentTab ? ' active' : ''}" role="tab" data-tab="${esc(t.id)}">${esc(t.name)}<span class="n">${t.n}</span></button>`).join('');

  // 絞り込み
  const q = norm(query).toLowerCase();
  const books = kindBooks.filter((b) =>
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
  let list = [...groups.values()].sort((a, b) => a.series.localeCompare(b.series, 'ja'));
  for (const g of list) g.info = seriesInfo(g);
  const newCount = list.filter((g) => g.info.hasNew).length;
  if (!newCount) filterNew = false;
  if (filterNew) list = list.filter((g) => g.info.hasNew);
  const shelfName = (id) => state.shelves.find((s) => s.id === id)?.name || '';

  // 作品名の入力候補
  const names = [...new Set(state.books.map((b) => b.series))].sort((a, b) => a.localeCompare(b, 'ja'));
  $('#series-list').innerHTML = names.map((n) => `<option value="${esc(n)}"></option>`).join('');

  $('#summary').innerHTML = books.length ? `<span>${list.length}作品 ・ ${list.reduce((n, g) => n + g.books.length, 0)}冊</span>
    ${newCount ? `<button class="chip-btn${filterNew ? ' on' : ''}" data-act="filter-new">新刊あり ${newCount}作品${filterNew ? ' ✕' : ''}</button>` : ''}
    <button class="chip-btn" data-act="check-latest">既刊を調べる</button>` : '';

  if (!books.length) {
    $('#list').innerHTML = state.books.length
      ? `<div class="empty">${kindBooks.length ? '該当する本がありません' : `${KINDS[currentKind]}はまだ登録されていません`}</div>`
      : '<div class="empty">まだ本が登録されていません。<br>下の「📷 写真で追加」から、<br>裏表紙のバーコードを撮影してください。</div>';
    return;
  }

  const rows = list.map((g) => {
    g.books.sort((a, b) => (hasVol(a) ? parseFloat(a.volume) : 1e9) - (hasVol(b) ? parseFloat(b.volume) : 1e9)); // 番外編は最後
    const nums = [...new Set(g.books.filter(hasVol).map((b) => parseFloat(b.volume)).filter(Number.isInteger))].sort((a, b) => a - b);
    const decimals = [...new Set(g.books.filter(hasVol).map((b) => parseFloat(b.volume)).filter((v) => !Number.isInteger(v)))].sort((a, b) => a - b);
    const noVol = g.books.filter((b) => !hasVol(b)).length;
    const done = !!state.complete[nameKey(g.series)];
    const { latest, newer } = g.info;
    const volText = [nums.length || decimals.length ? compressMixed([...nums, ...decimals]) + '巻' : '', noVol ? (nums.length || decimals.length ? `＋番外編${noVol}` : '単巻') : ''].filter(Boolean).join(' ');
    const miss = missingVolumes(nums);
    const open = openSeries.has(g.key);
    const sub = [g.author, currentTab === ALL ? shelfName(g.shelf) : ''].filter(Boolean).join(' ・ ');
    let html = `<tr class="series" data-key="${esc(g.key)}">
      <td><div class="t-title">${esc(g.series)}${done ? ' <span class="badge">完結</span>' : ''}</div>${sub ? `<div class="t-author">${esc(sub)}</div>` : ''}${
        latest ? `<div class="t-latest-label">${latestLabel(latest, done)}</div>` : ''}</td>
      <td><div class="t-vols">${esc(volText)}</div>${miss.length ? `<div class="t-missing">抜け: ${esc(compressVolumes(miss))}</div>` : ''}${
        latest ? (g.info.hasNew
          ? `<div class="t-latest new">未所持 ${esc([newer.length ? compressVolumes(newer) + '巻' : '', g.info.extrasMissing ? `番外編${g.info.extrasMissing}冊` : ''].filter(Boolean).join('、'))}</div>`
          : `<div class="t-latest ok">${done ? '全巻所持' : `${latestLabel(latest)}まで所持`}</div>`) : ''}</td>
      <td class="t-count">${g.books.length}冊</td></tr>`;
    if (open) {
      html += `<tr class="detail" data-key="${esc(g.key)}"><td colspan="3">${seriesHeadHtml(g)}<div class="vol-chips">${g.books.map((b) =>
        `<button class="vol-chip${b.read ? ' read' : ''}" data-id="${esc(b.id)}">${hasVol(b) ? esc(b.volume) + '巻' : (g.books.some(hasVol) ? '番外編' : '編集')}</button>`).join('')}</div>
        <div class="series-ops">
          <button class="btn small-btn" data-sop="add">＋巻を追加</button>
          <button class="btn small-btn" data-sop="complete">${done ? '完結を解除' : '完結にする'}</button>
          <button class="btn small-btn" data-sop="kind">${currentKind === 'novel' ? 'マンガに変更' : 'ライトノベルに変更'}</button>
          <button class="btn small-btn" data-sop="latest">既刊を調べる</button>
          <button class="btn small-btn" data-sop="latest-manual">既刊を入力</button>
          <button class="btn small-btn" data-sop="move">タブを移動</button>
          <button class="btn small-btn" data-sop="rename">作品名を変更</button>
        </div>${latest ? `<p class="muted small latest-note">既刊情報: ${latestLabel(latest, !!state.complete[nameKey(g.series)])}（${esc(SOURCE_NAMES[latest.source] || '')}・${esc(String(latest.checkedAt).slice(0, 10))}確認）</p>` : ''}</td></tr>`;
    }
    return html;
  }).join('');

  $('#list').innerHTML = `<table class="books"><thead><tr><th>タイトル</th><th>所持巻</th><th class="t-count">冊数</th></tr></thead><tbody>${rows}</tbody></table>`;
  fitAllSynopses();
}

$('#kinds').addEventListener('click', (e) => {
  const k = e.target.closest('[data-kind]');
  if (!k || k.dataset.kind === currentKind) return;
  setKind(k.dataset.kind);
  currentTab = ALL;
  filterNew = false;
  render();
  window.scrollTo({ top: 0 });
});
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
  const act = e.target.closest('[data-act]');
  if (act?.dataset.act === 'syn-more') {
    const head = act.closest('.series-head');
    const k = act.closest('tr.detail').dataset.key;
    synOpen.has(k) ? synOpen.delete(k) : synOpen.add(k);
    fitSynopsis(head, k);
    return;
  }
  if (act?.dataset.act === 'meta-retry') {
    const key = act.closest('tr.detail').dataset.key;
    const books = state.books.filter((b) => seriesKey(b) === key);
    if (books.length) { delete state.meta[nameKey(books[0].series)]; loadSeriesMeta({ series: books[0].series, books }, true); render(); }
    return;
  }
  if (e.target.closest('a')) return;
  const op = e.target.closest('[data-sop]');
  if (op) { seriesOp(op.dataset.sop, op.closest('tr.detail').dataset.key); return; }
  const row = e.target.closest('tr.series');
  if (!row) return;
  const k = row.dataset.key;
  openSeries.has(k) ? openSeries.delete(k) : openSeries.add(k);
  render();
});
function seriesOp(op, key) {
  const books = state.books.filter((b) => seriesKey(b) === key);
  if (!books.length) return;
  const name = books[0].series, k = nameKey(name);
  if (op === 'add') {
    const vols = books.filter(hasVol).map((b) => parseFloat(b.volume));
    openEdit(null, { series: name, author: books[0].author, shelf: books[0].shelf, volume: vols.length ? String(Math.max(...vols) + 1) : '' });
    return;
  }
  if (op === 'kind') {
    const to = currentKind === 'novel' ? 'manga' : 'novel';
    books.forEach((b) => { b.kind = to; });
    openSeries.delete(key);
    toast(`「${name}」を${KINDS[to]}に移しました`);
  }
  if (op === 'complete') {
    if (state.complete[k]) delete state.complete[k]; else state.complete[k] = true;
  }
  if (op === 'move') {
    openMoveDialog(books, key);
    return;
  }
  if (op === 'latest') {
    checkLatest([{ series: name, books }], { interactive: true });
    return;
  }
  if (op === 'latest-manual') {
    const l = state.latest[k];
    const cur = l ? `${l.volume}${l.extras ? '+' + l.extras : ''}` : '';
    const v = prompt(`「${name}」の既刊（最新巻の番号）を入力してください。\n巻数の無い番外編がある場合は「23+1」のように、番外編の冊数を + の後ろに入れます（13.5巻のような巻は番外編に含めません）。\n空にすると消去します。`, cur);
    if (v === null) return;
    const m = norm(v).match(/^(\d+)\s*(?:[+＋]\s*(\d+))?/);
    const n = m ? parseInt(m[1], 10) : 0;
    if (n > 0) state.latest[k] = { volume: n, ...(m[2] && +m[2] > 0 ? { extras: +m[2] } : {}), checkedAt: new Date().toISOString(), source: 'manual' };
    else delete state.latest[k];
  }
  if (op === 'rename') {
    const nn = norm(prompt('新しい作品名', name) || '');
    if (!nn || nn === name) return;
    books.forEach((b) => { b.series = nn; });
    if (state.complete[k]) { delete state.complete[k]; state.complete[nameKey(nn)] = true; }
    if (state.latest[k]) { state.latest[nameKey(nn)] = state.latest[k]; delete state.latest[k]; }
    state.aliases[k] = nn;
    for (const [a, v] of Object.entries(state.aliases)) if (nameKey(v) === k) state.aliases[a] = nn;
    openSeries.delete(key);
    openSeries.add(nameKey(nn) + '|' + books[0].shelf);
  }
  save();
  render();
}
/* ---------------- 作品の表紙（1巻）と Wikipedia のあらすじ ---------------- */
// state.meta[作品名キー] = { covers: [画像URL...], wiki: { title, text, url } | null, fetchedAt }

const metaLoading = new Set();

function seriesHeadHtml(g) {
  const k = nameKey(g.series);
  const m = state.meta[k];
  if (!m) {
    loadSeriesMeta(g);
    return '<div class="series-head"><div class="cover noimg"></div><p class="muted small">表紙とあらすじを読み込み中…</p></div>';
  }
  const covers = m.covers || [];
  const img = covers.length
    ? `<img class="cover" src="${esc(covers[0])}" data-alts="${esc(covers.slice(1).join('\n'))}" alt="${esc(g.series)} 1巻の表紙" loading="lazy" referrerpolicy="no-referrer">`
    : '<div class="cover noimg"><span>表紙なし</span></div>';
  const w = m.wiki;
  const syn = w
    ? `<div class="synopsis"><p class="syn-text">${esc(String(w.text).split('\n')[0])}</p>
        <p class="syn-src"><button type="button" class="linkish syn-more" data-act="syn-more" hidden>続きを表示</button>
        出典: <a href="${esc(w.url)}" target="_blank" rel="noopener">Wikipedia「${esc(w.title)}」</a></p></div>`
    : '<div class="synopsis"><p class="muted small">Wikipedia にあらすじが見つかりませんでした。</p></div>';
  return `<div class="series-head">${img}${syn}</div>
    <p class="meta-retry"><button type="button" class="linkish" data-act="meta-retry">表紙・あらすじを取り直す</button></p>`;
}

async function loadSeriesMeta(g, force = false) {
  const k = nameKey(g.series);
  if (metaLoading.has(k) || (!force && state.meta[k])) return;
  metaLoading.add(k);
  try {
    const [covers, wiki] = await Promise.all([
      findCovers(g).catch(() => []),
      fetchWikiSynopsis(g.series, g.books[0]?.kind).catch(() => null),
    ]);
    state.meta[k] = { covers, wiki, fetchedAt: new Date().toISOString() };
    save();
  } finally {
    metaLoading.delete(k);
    render();
  }
}

// ISBN-13（978〜）を ISBN-10 に
function isbn13to10(isbn) {
  if (!/^978\d{10}$/.test(isbn)) return '';
  const b = isbn.slice(3, 12);
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += +b[i] * (10 - i);
  const c = (11 - (sum % 11)) % 11;
  return b + (c === 10 ? 'X' : String(c));
}
// 1巻（無ければいちばん若い巻）の表紙画像の候補（上から順に試し、読めなければ次へ）
async function findCovers(g) {
  const vols = g.books.filter(hasVol).sort((a, b) => parseFloat(a.volume) - parseFloat(b.volume));
  const first = g.books.find((b) => volKey(b.volume) === '1') || vols[0] || g.books[0];
  let isbn = normalizeIsbn(first?.isbn || '') || '';
  let extra = first?.cover ? [first.cover] : [];
  if (!isbn || volKey(first.volume) !== '1') {
    // 1巻を持っていない・ISBN が無い → タイトル検索で1巻の ISBN を探す
    const hits = await searchByTitle(g.series).catch(() => []);
    const one = hits.find((h) => nameKey(h.series) === nameKey(g.series) && h.volume === '1' && h.isbn);
    if (one) { isbn = one.isbn; if (one.cover) extra = [one.cover, ...extra]; }
  }
  const urls = [...extra];
  if (isbn) {
    // Google Books に表紙があれば候補に入れる
    try {
      const j = await fetchJson(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`);
      const t = j?.items?.[0]?.volumeInfo?.imageLinks;
      const u = t?.thumbnail || t?.smallThumbnail;
      if (u) urls.push(u.replace(/^http:/, 'https:').replace('&edge=curl', ''));
    } catch (e) { /* 無くてもよい */ }
    urls.push(`https://cover.openbd.jp/${isbn}.jpg`);
    const i10 = isbn13to10(isbn);
    if (i10) urls.push(`https://images-na.ssl-images-amazon.com/images/P/${i10}.09.LZZZZZZZ.jpg`);
    urls.push(`https://ndlsearch.ndl.go.jp/thumbnail/${isbn}.jpg`);
  }
  return [...new Set(urls)];
}

// Wikipedia（日本語版）で作品の記事を探し、「あらすじ」の最初の段落を取る
async function fetchWikiSynopsis(series, kind) {
  const api = 'https://ja.wikipedia.org/w/api.php?format=json&origin=*&';
  const word = kind === 'novel' ? 'ライトノベル' : '漫画';
  const sr = await fetchJson(api + `action=query&list=search&srlimit=8&srsearch=${encodeURIComponent(`${series} ${word}`)}`);
  const results = sr?.query?.search || [];
  if (!results.length) return null;
  const key = nameKey(series);
  const base = (t) => nameKey(t.replace(/\s*\(.*\)\s*$/, ''));
  // 「(アニメ)」「(映画)」などの派生記事より、原作（括弧なし・「(漫画)」）の記事を優先
  const paren = (t) => (t.match(/\(([^)]*)\)\s*$/) || [])[1] || '';
  const rank = (r) => {
    const p = paren(r.title);
    const nameScore = base(r.title) === key ? 0 : (base(r.title).startsWith(key) || key.startsWith(base(r.title))) ? 1 : base(r.title).includes(key) ? 2 : 9;
    const parenScore = !p ? 0 : /漫画|マンガ|ライトノベル|小説/.test(p) ? 0 : /アニメ|映画|ゲーム|ドラマ|舞台|実写|音楽|曲|アルバム|キャラクター|登場人物/.test(p) ? 2 : 1;
    return nameScore * 10 + parenScore;
  };
  const best = [...results].sort((a, b) => rank(a) - rank(b))[0];
  const pick = best && rank(best) < 90 ? best : null;
  if (!pick) return null;
  const title = pick.title;
  const url = `https://ja.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;

  const secs = await fetchJson(api + `action=parse&prop=sections&redirects=1&page=${encodeURIComponent(title)}`);
  const sections = secs?.parse?.sections || [];
  const sec = sections.find((x) => /^(あらすじ|ストーリー|物語)/.test(x.line)) || sections.find((x) => /あらすじ|ストーリー/.test(x.line));
  let text = '';
  if (sec) {
    const html = await fetchJson(api + `action=parse&prop=text&redirects=1&page=${encodeURIComponent(title)}&section=${sec.index}`);
    text = htmlToParagraphs(html?.parse?.text?.['*'] || '');
  }
  if (!text) {
    // あらすじの節が無ければ記事の冒頭
    const ex = await fetchJson(api + `action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&titles=${encodeURIComponent(title)}`);
    const pg = Object.values(ex?.query?.pages || {})[0];
    text = norm(pg?.extract || '').split(/\n+/).filter(Boolean)[0] || '';
  }
  return text ? { title, text: text.slice(0, 1200), url } : null;
}
// あらすじ節の HTML から、最初の「物語の本文」のまとまりを取り出す
// （「以下に示すあらすじは…」「詳細は別項」のような編集上の注記は飛ばす。段落 p のほか、箇条書きの dd / li も対象）
const EDITORIAL = /以下に示す|以下は|別項|ここでは省|簡便な|抜粋|詳細は|を参照|ネタバレ|について(は|も).*(記述|まとめ)|本節|この節|作者は|作者によ|章としている|に分けられ|に大別|構成されて/;
function htmlToParagraphs(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('sup, .mw-editsection, table, style, .hatnote, .dablink, figure, .thumb, .noprint, .reference, #toc, .toc, .mw-toc, .toclimit-2, .toclimit-3, .navbox, .gallery').forEach((e) => e.remove());
  doc.querySelectorAll('br').forEach((e) => e.replaceWith('\n'));
  const textOf = (el) => {
    const c = el.cloneNode(true);
    c.querySelectorAll('dl, ul, ol').forEach((x) => x.remove()); // 入れ子の箇条書きは別のまとまりとして扱う
    return c.textContent.replace(/\[\d+\]|\[注\s*\d+\]/g, '');
  };
  for (const el of doc.querySelectorAll('p, dd, li')) {
    // 物語の文章だけ（「。」を含む20文字以上）。目次や見出しのような「1.2 カカシ外伝〜」は飛ばす
    const first = textOf(el).split('\n').map((t) => t.trim()).find((t) => t.length >= 20 && /。/.test(t) && !/^\d+(\.\d+)*\s/.test(t));
    if (first && !EDITORIAL.test(first)) return first;
  }
  return '';
}

// あらすじが長いときは表紙の高さまで表示し、残りは「続きを表示」で開く
const synOpen = new Set();
function fitSynopsis(head, key) {
  const cover = head?.querySelector('.cover');
  const text = head?.querySelector('.syn-text');
  const btn = head?.querySelector('.syn-more');
  if (!cover || !text || !btn) return;
  const open = synOpen.has(key);
  text.style.maxHeight = '';
  const src = head.querySelector('.syn-src');
  const lh = parseFloat(getComputedStyle(text).lineHeight) || 22;
  const avail = Math.max(lh * 3, Math.floor((cover.offsetHeight - (src ? src.offsetHeight + 6 : 24)) / lh) * lh); // 行の途中で切らない
  const overflow = text.scrollHeight > avail + 4;
  btn.hidden = !overflow;
  btn.textContent = open ? '閉じる' : '続きを表示';
  text.classList.toggle('clamped', overflow && !open);
  text.style.maxHeight = overflow && !open ? `${avail}px` : '';
}
function fitAllSynopses() {
  document.querySelectorAll('tr.detail').forEach((tr) => fitSynopsis(tr.querySelector('.series-head'), tr.dataset.key));
}
window.addEventListener('resize', fitAllSynopses);

// 表紙が読めなければ次の候補へ（img の error はバブリングしないので capture で拾う）
$('#list').addEventListener('error', (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.classList.contains('cover')) return;
  const alts = (img.dataset.alts || '').split('\n').filter(Boolean);
  if (alts.length) { img.dataset.alts = alts.slice(1).join('\n'); img.src = alts[0]; } else img.replaceWith(Object.assign(document.createElement('div'), { className: 'cover noimg', innerHTML: '<span>表紙なし</span>' }));
}, true);
// 国会図書館のサムネイルは画像が無いとき 1px の画像を返すことがあるので、小さすぎる画像も次の候補へ
$('#list').addEventListener('load', (e) => {
  const img = e.target;
  if (img instanceof HTMLImageElement && img.classList.contains('cover') && img.naturalWidth < 20) { img.dispatchEvent(new Event('error')); return; }
  if (img instanceof HTMLImageElement && img.classList.contains('cover')) fitAllSynopses();
}, true);

/* ---------------- 既刊（最新巻）の確認 ---------------- */

const SOURCE_NAMES = { ndl: '国立国会図書館', google: 'Google Books', ai: 'AI調べ', manual: '手入力' };

// 作品ごとの「既刊」と「まだ持っていない新しい巻」
// 「既刊23巻＋番外編1冊」
// 完結済みの作品は「全○巻」、連載中は「既刊○巻」
const latestLabel = (l, done = false) => `${done ? '全' : '既刊'}${l.volume}巻${l.extras ? `＋番外編${l.extras}冊` : ''}`;
function seriesInfo(g) {
  const nums = g.books.filter(hasVol).map((b) => parseFloat(b.volume)).filter(Number.isInteger);
  const maxOwned = nums.length ? Math.max(...nums) : 0;
  const latest = state.latest[nameKey(g.series)] || null;
  const newer = [];
  if (latest && latest.volume > maxOwned) for (let v = maxOwned + 1; v <= latest.volume; v++) newer.push(v);
  // 番外編（13.5巻のような小数の巻）: 発売数と所持数
  const extrasOwned = g.books.filter((b) => !hasVol(b)).length; // 番外編 = 巻数の無い本
  const extrasMissing = latest?.extras ? Math.max(0, latest.extras - extrasOwned) : 0;
  return { latest, newer, maxOwned, extrasMissing, hasNew: newer.length > 0 || extrasMissing > 0 };
}

// 書誌データベースで、同じ作品名の本の最大巻数を調べる（無料）
async function fetchLatestVolume(series) {
  const key = nameKey(series);
  let best = 0, source = '';
  const extras = new Set();
  const take = (title, volumeHint, src) => {
    const { series: sr, volume, extra } = splitVolume(title, volumeHint);
    if (nameKey(sr) !== key) return;
    if (extra) { extras.add(nameKey(title)); return; } // 巻数の無い番外編
    const v = parseFloat(volume);
    if (!(v > 0 && v < 400) || !Number.isInteger(v)) return;
    if (v > best) { best = v; source = src; }
  };
  const jobs = [
    fetchText(`https://ndlsearch.ndl.go.jp/api/opensearch?title=${encodeURIComponent(series)}&cnt=200&mediatype=1`, 12000).then((xml) => {
      const doc = new DOMParser().parseFromString(xml, 'application/xml');
      for (const item of doc.getElementsByTagName('item')) {
        const tag = (n) => item.getElementsByTagName(n)[0]?.textContent || '';
        take(tag('title'), tag('dcndl:volume'), 'ndl');
      }
    }),
    fetchJson(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent('intitle:' + series)}&maxResults=40&orderBy=newest&langRestrict=ja`).then((j) => {
      for (const it of j.items || []) {
        const v = it.volumeInfo || {};
        take([v.title, v.subtitle].filter(Boolean).join(' '), '', 'google');
      }
    }),
  ];
  const res = await Promise.allSettled(jobs);
  if (res.every((r) => r.status === 'rejected')) throw new Error('検索サービスにつながりませんでした');
  return best ? { volume: best, ...(extras.size ? { extras: extras.size } : {}), source } : null;
}

// AI（Claude）に Web 検索で最新巻を調べてもらう（APIキーがある場合のみ・有料）
async function aiLatestVolume(series, hint, kind = 'manga') {
  const client = await getClaude();
  const schema = {
    type: 'object',
    properties: {
      found: { type: 'boolean' },
      latest_volume: { type: 'integer', description: '日本で発売済みの単行本の最新巻の番号。分からなければ 0' },
      extra_volumes: { type: 'integer', description: '巻番号の付いていない番外編・外伝の冊数（「13.5巻」のように番号の付いた巻は含めない）。無ければ 0' },
    },
    required: ['found', 'latest_volume', 'extra_volumes'],
    additionalProperties: false,
  };
  const messages = [{
    role: 'user',
    content: `日本の${kind === 'novel' ? 'ライトノベル' : 'マンガ単行本'}「${series}」${hint ? `（${hint}）` : ''}について、今日（${new Date().toISOString().slice(0, 10)}）時点で発売済みの最新巻の番号を Web で調べてください。`
      + '発売予定の巻は含めず、外伝・スピンオフ・小説版は別作品として数えないでください。確信が持てなければ found を false にしてください。',
  }];
  for (let turn = 0; turn < 4; turn++) {
    const res = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      tools: [{ type: 'web_search_20260209', name: 'web_search', max_uses: 3 }],
      output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
      messages,
    });
    if (res.stop_reason === 'refusal') throw new Error('AIが調査を断りました');
    if (res.stop_reason === 'pause_turn') { messages.push({ role: 'assistant', content: res.content }); continue; }
    const texts = res.content.filter((b) => b.type === 'text').map((b) => b.text);
    let out;
    try { out = JSON.parse(texts[texts.length - 1] || ''); } catch (e) { throw new Error('AIの応答を読み取れませんでした'); }
    return out.found && out.latest_volume > 0 ? { volume: out.latest_volume, ...(out.extra_volumes > 0 ? { extras: out.extra_volumes } : {}), source: 'ai' } : null;
  }
  throw new Error('AIの調査が終わりませんでした');
}

let checkingLatest = false;
// targets: [{ series, books }]
async function checkLatest(targets, { interactive = false } = {}) {
  if (checkingLatest) { toast('既刊を調べている途中です'); return; }
  checkingLatest = true;
  const failed = [];
  let updated = 0, done = 0, netError = 0;
  try {
    const queue = [...targets];
    const worker = async () => {
      while (queue.length) {
        const t = queue.shift();
        toast(`既刊を調べています… ${++done}/${targets.length}`, 0);
        try {
          const r = await fetchLatestVolume(t.series);
          if (r) { state.latest[nameKey(t.series)] = { ...r, checkedAt: new Date().toISOString() }; updated++; } else failed.push(t);
        } catch (e) { netError++; failed.push(t); }
      }
    };
    await Promise.all([worker(), worker()]);
    save();
    render();
    $('#toast').hidden = true;

    if (failed.length && getApiKey()) {
      const names = failed.slice(0, 8).map((t) => t.series).join('、') + (failed.length > 8 ? ' など' : '');
      if (confirm(`${failed.length}作品は無料の検索で既刊が見つかりませんでした（${names}）。\n\nAI（Web検索）で調べますか？\n1作品あたり十数円ほどのAPI利用料がかかります。`)) {
        let n = 0;
        for (const t of [...failed]) {
          toast(`AIで既刊を調べています… ${++n}/${failed.length}`, 0);
          try {
            const b = t.books[0] || {};
            const r = await aiLatestVolume(t.series, [b.author, b.label || b.publisher].filter(Boolean).join('、'), bookKind(b));
            if (r) { state.latest[nameKey(t.series)] = { ...r, checkedAt: new Date().toISOString() }; updated++; failed.splice(failed.indexOf(t), 1); }
          } catch (e) {
            toast(describeApiError(e));
            break;
          }
          save();
          render();
        }
        $('#toast').hidden = true;
      }
    }
    let msg = `${updated}作品の既刊を確認しました。`;
    if (failed.length) msg += `\n見つからなかった作品: ${failed.length}（作品を開いて「既刊を入力」で手入力できます）`;
    if (netError && netError === targets.length) msg = '検索サービスにつながりませんでした。通信状態を確認してください。';
    if (interactive && targets.length === 1) {
      const r = state.latest[nameKey(targets[0].series)];
      toast(failed.length ? `見つかりませんでした。「既刊を入力」で手入力できます` : `既刊${r.volume}巻でした`, 4000);
    } else {
      alert(msg);
    }
  } finally {
    checkingLatest = false;
  }
}

$('#summary').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  if (btn.dataset.act === 'filter-new') { filterNew = !filterNew; render(); return; }
  if (btn.dataset.act === 'check-latest') {
    // 表示中のタブの作品のうち、完結済みと 7日以内に確認済みのものは除く
    const recent = Date.now() - 7 * 864e5;
    const groups = new Map();
    for (const b of state.books) {
      if (bookKind(b) !== currentKind) continue;
      if (currentTab !== ALL && b.shelf !== currentTab) continue;
      const k = nameKey(b.series);
      if (state.complete[k]) continue;
      const l = state.latest[k];
      if (l && (l.source === 'manual' || Date.parse(l.checkedAt) > recent)) continue;
      if (!groups.has(k)) groups.set(k, { series: b.series, books: [] });
      groups.get(k).books.push(b);
    }
    const targets = [...groups.values()];
    if (!targets.length) { toast('調べる作品はありません（完結済み・7日以内に確認済みを除く）'); return; }
    if (!confirm(`${targets.length}作品の既刊を調べます（完結済み・最近確認した作品は除きます）。\n少し時間がかかります。よろしいですか？`)) return;
    checkLatest(targets);
  }
});

// 作品（全巻）をまとめて別のタブへ移す
let moving = null;
function openMoveDialog(books, key) {
  moving = { books, key };
  const cur = books[0].shelf;
  $('#move-title').textContent = `「${books[0].series}」（${books.length}冊）の移動先`;
  $('#move-list').innerHTML = state.shelves.map((sh) =>
    `<button type="button" class="move-opt${sh.id === cur ? ' current' : ''}" data-shelf="${esc(sh.id)}" ${sh.id === cur ? 'disabled' : ''}>
      ${esc(sh.name)}${sh.id === cur ? '<span>（今のタブ）</span>' : ''}</button>`).join('');
  $('#dlg-move').showModal();
}
$('#move-list').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-shelf]');
  if (!btn || !moving) return;
  const to = btn.dataset.shelf;
  moving.books.forEach((b) => { b.shelf = to; });
  openSeries.delete(moving.key);
  openSeries.add(nameKey(moving.books[0].series) + '|' + to);
  const name = state.shelves.find((sh) => sh.id === to)?.name || '';
  const n = moving.books.length;
  moving = null;
  $('#dlg-move').close();
  save();
  render();
  toast(`${n}冊を「${name}」に移動しました`);
});

$('#search').addEventListener('input', (e) => { query = e.target.value; render(); });

/* ---------------- 設定（タブ編集・バックアップ） ---------------- */

function renderShelfEditor() {
  $('#shelf-editor').innerHTML = state.shelves.map((s, i) => `
    <div class="shelf-row" data-i="${i}">
      <input data-f="name" value="${esc(s.name)}" aria-label="タブ名"${s.fallback ? ' readonly' : ''}>
      <div class="ops">
        <button type="button" class="btn" data-op="up" ${i === 0 ? 'disabled' : ''} aria-label="上へ">↑</button>
        <button type="button" class="btn" data-op="down" ${i === state.shelves.length - 1 ? 'disabled' : ''} aria-label="下へ">↓</button>
        ${s.fallback ? '' : '<button type="button" class="btn danger" data-op="del" aria-label="削除">✕</button>'}
      </div>
      ${s.fallback ? '<div class="kw muted small">レーベルも出版社も分からない本が入ります</div>'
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
$('#btn-settings').addEventListener('click', () => { renderShelfEditor(); renderAiStatus(); $('#dlg-settings').showModal(); });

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

/* ---------------- Excel（.xlsx）読み込み ---------------- */

// 外部ライブラリを使わず、ブラウザ標準機能だけで .xlsx（zip + XML）を読む
async function unzip(buf) {
  const dv = new DataView(buf);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Excelファイル（.xlsx）ではありません');
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const dec = new TextDecoder();
  const files = {};
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true);
    const csize = dv.getUint32(p + 20, true);
    const nameLen = dv.getUint16(p + 28, true), extraLen = dv.getUint16(p + 30, true), cmtLen = dv.getUint16(p + 32, true);
    const local = dv.getUint32(p + 42, true);
    const name = dec.decode(new Uint8Array(buf, p + 46, nameLen));
    files[name] = { method, csize, local };
    p += 46 + nameLen + extraLen + cmtLen;
  }
  return async (name) => {
    const f = files[name];
    if (!f) return null;
    const start = f.local + 30 + dv.getUint16(f.local + 26, true) + dv.getUint16(f.local + 28, true);
    const data = new Uint8Array(buf, start, f.csize);
    if (f.method === 0) return dec.decode(data);
    if (f.method !== 8) throw new Error('対応していない圧縮形式です');
    const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return await new Response(stream).text();
  };
}

const parseXml = (txt) => new DOMParser().parseFromString(txt, 'application/xml');
const byTag = (node, tag) => [...node.getElementsByTagNameNS('*', tag)];

// 戻り値: [{ name, rows: [[A, B, C, ...], ...] }]
async function readXlsx(file) {
  const get = await unzip(await file.arrayBuffer());
  const wb = parseXml(await get('xl/workbook.xml') || '');
  const rels = parseXml(await get('xl/_rels/workbook.xml.rels') || '<r/>');
  const target = {};
  for (const r of byTag(rels, 'Relationship')) target[r.getAttribute('Id')] = r.getAttribute('Target');
  // 共有文字列（ふりがな rPh は除く）
  const strings = [];
  const sst = await get('xl/sharedStrings.xml');
  if (sst) {
    for (const si of byTag(parseXml(sst), 'si')) {
      strings.push(byTag(si, 't').filter((t) => t.parentNode.localName !== 'rPh').map((t) => t.textContent).join(''));
    }
  }
  const sheets = [];
  for (const sh of byTag(wb, 'sheet')) {
    const rid = sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || sh.getAttribute('r:id');
    let path = target[rid] || '';
    path = path.startsWith('/') ? path.slice(1) : 'xl/' + path.replace(/^\.\//, '');
    const xml = await get(path);
    if (!xml) continue;
    const rows = [];
    for (const row of byTag(parseXml(xml), 'row')) {
      const cells = [];
      for (const c of byTag(row, 'c')) {
        const col = (c.getAttribute('r') || '').replace(/\d+/g, '').split('').reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1;
        const t = c.getAttribute('t');
        const v = byTag(c, 'v')[0]?.textContent;
        let val = null;
        if (t === 's') val = strings[+v] ?? '';
        else if (t === 'b') val = v === '1';
        else if (t === 'inlineStr') val = byTag(c, 't').map((x) => x.textContent).join('');
        else if (t === 'str' || t === 'e') val = v ?? '';
        else if (v != null && v !== '') val = Number(v);
        if (col >= 0) cells[col] = val;
      }
      rows.push(cells);
    }
    sheets.push({ name: sh.getAttribute('name'), rows });
  }
  return sheets;
}

// 「1～19」「0～66 80 88～107 111、112」「2  6~23」などを巻番号の配列にする
function parseVolumeSpec(spec) {
  const out = [];
  const txt = norm(spec).replace(/[〜～~―ー−–-]/g, '~').replace(/巻/g, '');
  for (const tok of txt.split(/[\s,、，・/]+/).filter(Boolean)) {
    let m;
    if ((m = tok.match(/^(\d+)~(\d+)$/))) {
      const a = +m[1], b = +m[2];
      if (b >= a && b - a < 500) for (let i = a; i <= b; i++) out.push(i);
    } else if ((m = tok.match(/^(\d+)(?:\.0+)?$/))) {
      out.push(+m[1]);
    } else {
      return null; // 解釈できない書き方
    }
  }
  return [...new Set(out)].sort((a, b) => a - b);
}

// シート名からタブを探す（なければ作る）
function shelfForSheet(sheetName) {
  const n = nameKey(sheetName);
  let sh = state.shelves.find((s) => nameKey(s.name) === n);
  if (sh) return sh;
  if (n === nameKey('その他')) return fallbackShelf();
  const preset = SHELF_PRESETS.find((p) => p.names.some((x) => nameKey(x) === n));
  sh = { id: preset && !state.shelves.some((s) => s.id === preset.id) ? preset.id : uid(), name: norm(sheetName), keywords: preset ? [...preset.keywords] : [norm(sheetName)] };
  const idx = state.shelves.findIndex((s) => s.fallback);
  idx >= 0 ? state.shelves.splice(idx, 0, sh) : state.shelves.push(sh);
  return sh;
}

// 列: A=チェック（完結） B=タイトル C,D=所持巻 F=冊数
function importSheets(sheets) {
  const result = { series: 0, books: 0, skipped: 0, notes: [] };
  const wasEmpty = state.books.length === 0;
  const usedShelves = new Set();
  for (const { name, rows } of sheets) {
    const meaningful = rows.filter((r) => r && norm(r[1]));
    if (!meaningful.length) continue;
    const shelf = shelfForSheet(name);
    usedShelves.add(shelf.id);
    for (const r of meaningful) {
      const title = norm(r[1]);
      const spec = [r[2], r[3], r[4]].filter((x) => x != null && x !== '' && typeof x !== 'boolean').join(' ');
      const count = typeof r[5] === 'number' ? r[5] : null;
      let vols = parseVolumeSpec(spec);
      if (vols === null) {
        result.notes.push(`${name}「${title}」: 巻数「${spec}」を読み取れませんでした`);
        vols = [];
      }
      if (r[0] === true) state.complete[nameKey(title)] = true;
      const add = (volume) => {
        if (volume !== '' && findSame(title, volume)) { result.skipped++; return; }
        state.books.push(makeBook({ series: title, title, volume: String(volume), shelf: shelf.id, source: 'excel' }));
        result.books++;
      };
      if (vols.length) vols.forEach(add);
      else if (!state.books.some((b) => nameKey(b.series) === nameKey(title))) add(''); // 巻数の書かれていない単巻
      else result.skipped++;
      result.series++;
      if (count != null && vols.length && count !== vols.length) {
        result.notes.push(`${name}「${title}」: 所持巻「${spec}」は${vols.length}冊分ですが、冊数欄は${count}`);
      }
    }
  }
  // 初回の取り込みでは、Excel に無い空のタブ（初期設定のもの）を片付ける
  if (wasEmpty) {
    state.shelves = state.shelves.filter((s) => s.fallback || usedShelves.has(s.id) || state.books.some((b) => b.shelf === s.id));
  }
  return result;
}

// Excel から読み込んだ本を見分ける。
// 目印（source: 'excel'）が付く前に読み込んだ本は、「ISBN・著者・レーベル・出版社・メモが無く、
// 同じ秒に20冊以上まとめて登録された本」を Excel 由来とみなす（写真や手入力の本は1冊ずつ登録されるため）
function excelBooks() {
  const perSecond = {};
  for (const b of state.books) { const k = String(b.addedAt).slice(0, 19); perSecond[k] = (perSecond[k] || 0) + 1; }
  return state.books.filter((b) => b.source === 'excel' || (!b.source && !b.isbn && !b.author && !b.label && !b.publisher && !b.memo
    && perSecond[String(b.addedAt).slice(0, 19)] >= 20));
}

$('#delete-excel').addEventListener('click', async () => {
  const targets = excelBooks();
  if (!targets.length) { alert('Excelから読み込んだ本はありません。'); return; }
  const others = state.books.length - targets.length;
  if (!confirm(`Excelから読み込んだ本 ${targets.length}冊を削除します。\n写真・手入力で登録した本（${others}冊）は残ります。\n\n念のため、先にバックアップを保存することをおすすめします。削除しますか？`)) return;
  const ids = new Set(targets.map((b) => b.id));
  state.books = state.books.filter((b) => !ids.has(b.id));
  // 本が無くなった作品の「完結」「既刊」情報も消す
  const left = new Set(state.books.map((b) => nameKey(b.series)));
  for (const k of Object.keys(state.complete)) if (!left.has(k)) delete state.complete[k];
  for (const k of Object.keys(state.latest)) if (!left.has(k) && state.latest[k].source !== 'manual') delete state.latest[k];
  openSeries.clear();
  save();
  renderShelfEditor();
  render();
  toast(`${targets.length}冊を削除しました`);
});

$('#import-xlsx').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const sheets = await readXlsx(f);
    const before = JSON.stringify(state);
    const r = importSheets(sheets);
    if (!r.books && !r.skipped) { state = JSON.parse(before); alert('読み込める行が見つかりませんでした。\nB列にタイトル、C列に巻数（例: 1～19）の形式に対応しています。'); return; }
    save();
    renderShelfEditor();
    render();
    let msg = `${r.series}作品・${r.books}冊を読み込みました。`;
    if (r.skipped) msg += `\n（登録済みの${r.skipped}冊は追加していません）`;
    if (r.notes.length) msg += `\n\n確認してほしい点（${r.notes.length}件）:\n` + r.notes.slice(0, 15).join('\n') + (r.notes.length > 15 ? '\n…' : '');
    alert(msg);
  } catch (err) {
    alert('Excelの読み込みに失敗しました: ' + err.message);
  }
});

/* ---------------- 起動 ---------------- */

// 既存データへの一度きりの変更（タブの追加など）
function runMigrations() {
  state.migrations = Array.isArray(state.migrations) ? state.migrations : [];
  const once = (id, fn) => { if (!state.migrations.includes(id)) { fn(); state.migrations.push(id); } };
  once('add-sirius-shelf', () => {
    if (!state.shelves.some((sh) => sh.id === 'sirius' || nameKey(sh.name).includes(nameKey('シリウス')))) {
      const p = SHELF_PRESETS.find((x) => x.id === 'sirius');
      const shelf = { id: p.id, name: p.names[0], keywords: [...p.keywords] };
      const idx = state.shelves.findIndex((sh) => sh.fallback);
      idx >= 0 ? state.shelves.splice(idx, 0, shelf) : state.shelves.push(shelf);
    }
    // 「その他」に入っているシリウスコミックスの本を移す
    const fb = fallbackShelf().id;
    for (const b of state.books) if (b.shelf === fb && b.label && /シリウス/.test(b.label)) b.shelf = 'sirius';
  });
  // 「その他」をやめて「タブなし」に。入っていた本は、レーベル・出版社が分かればそのタブへ
  once('no-other-tab', () => {
    const fb = fallbackShelf();
    if (fb) fb.name = NO_TAB_NAME;
    for (const b of state.books) {
      if (b.shelf !== fb.id) continue;
      const c = classify(b);
      if (c !== fb.id) b.shelf = ensureShelf(c);
    }
  });
  // 種類（マンガ / ライトノベル）をレーベルから判定して付ける
  once('add-kind', () => { for (const b of state.books) if (!b.kind) b.kind = kindOf(b); });
  // 「Naruto. 巻ノ41 (サブタイトル)」のように分け損ねていた作品名・巻数を直す
  once('resplit-titles', () => {
    for (const b of state.books) {
      const broken = b.series === b.title || new RegExp(`${VOL_MARK}\s*$`, 'i').test(b.series) || /[.．]\s*$/.test(b.series);
      if (!broken) continue;
      const r = splitVolume(b.title || b.series, b.volume);
      if (!r.volume || !nameKey(r.series)) continue;
      if (hasVol(b) && volKey(b.volume) !== volKey(r.volume)) continue;
      const alias = state.aliases[nameKey(r.series)];
      b.series = alias || r.series;
      b.volume = r.volume;
    }
    for (const b of state.books) {
      if (/^[^\s、]{1,3}、[^\s、]{1,3}$/.test(b.author || '')) b.author = b.author.replace('、', '');
    }
  });
  // 「One piece 巻」のように末尾に「巻」が残った作品名・先頭だけ大文字の英字名を直す
  once('fix-trailing-kan', () => {
    for (const b of state.books) {
      const fixed = cleanSeriesName(b.series);
      if (!fixed || fixed === b.series) continue;
      b.series = state.aliases[nameKey(fixed)] || fixed;
    }
  });
  // 表紙の取得元を増やしたので、保存済みの表紙・あらすじを取り直す
  once('refetch-meta-2', () => { state.meta = {}; });
  // あらすじの取り出し方を変えたので取り直す（表紙はそのまま）
  once('refetch-synopsis-3', () => { for (const k of Object.keys(state.meta)) delete state.meta[k]; });
  once('refetch-synopsis-4', () => { for (const k of Object.keys(state.meta)) delete state.meta[k]; });
  once('refetch-synopsis-5', () => { for (const k of Object.keys(state.meta)) delete state.meta[k]; });
  // 「高橋、和希、-」のような著者名を直す
  once('fix-author-years', () => {
    for (const b of state.books) if (b.author) b.author = cleanAuthor(b.author.replace(/、/g, ', '));
  });
  // 「= 英語の題名」付きの作品名をまとめ、出版社名で誤って振り分けた本を直す
  once('fix-parallel-and-publisher-shelf', () => {
    for (const b of state.books) {
      if (/[=＝]/.test(b.series)) b.series = cleanSeriesName(stripParallelTitle(b.series).replace(new RegExp(`\\s${VOL_NUM}\\s*$`), '')) || b.series;
      const sh = state.shelves.find((x) => x.id === b.shelf);
      if (!sh || sh.fallback) continue;
      const kws = [...(sh.keywords || []), sh.name].map(squash).filter(Boolean);
      const byLabel = kws.some((k) => squash(b.label || '').includes(k));
      const byPublisher = kws.some((k) => squash(b.publisher || '').includes(k));
      if (!byLabel && byPublisher) b.shelf = ensureShelf(classify(b));
    }
    const used = new Set(state.books.map((b) => b.shelf));
    state.shelves = state.shelves.filter((x) => x.fallback || used.has(x.id));
  });
  // 同じ作品がタブ・種類で分かれていたら、いちばん冊数の多いタブ・種類にまとめる
  once('unify-series-shelf', () => {
    const done = new Set();
    for (const b of state.books) {
      const k = nameKey(b.series);
      if (done.has(k)) continue;
      done.add(k);
      const all = state.books.filter((x) => nameKey(x.series) === k);
      if (all.length < 2) continue;
      const home = seriesHome(b.series, null);
      moveSeries(b.series, home.shelf, home.kind);
    }
    removeEmptyShelves();
  });
  // 「タブなし」を「その他」に戻す
  once('other-tab-back', () => { const fb = fallbackShelf(); if (fb) fb.name = NO_TAB_NAME; });
  // 本の入っていないタブを片付ける（必要になったら写真で追加したときに自動で作られる）
  once('remove-empty-shelves-2', () => {
    const used = new Set(state.books.map((b) => b.shelf));
    state.shelves = state.shelves.filter((sh) => sh.fallback || used.has(sh.id));
  });
  save();
}
runMigrations();

// 「遊・戯・王 王国に嵐吹く!!（10巻）」のように、作品名にサブタイトルが付いて別作品になった少数の本を本編にまとめる。
// 本編の抜けている巻（または次の巻・番外編）を埋める場合だけまとめ、巻が重なる別シリーズ（To LOVEる と To LOVEる ダークネス）はそのまま
function mergeSubtitleGroups() {
  const groups = new Map();
  for (const b of state.books) {
    const k = nameKey(b.series) + '|' + bookKind(b);
    if (!groups.has(k)) groups.set(k, { key: nameKey(b.series), kind: bookKind(b), books: [] });
    groups.get(k).books.push(b);
  }
  const list = [...groups.values()];
  let merged = 0;
  for (const g of list) {
    if (g.books.length > 3) continue;
    const mains = list.filter((m) => m !== g && m.kind === g.kind && m.books.length >= 2 && m.key.length >= 2 && g.key.startsWith(m.key) && g.key.length > m.key.length);
    const main = mains.sort((a, b) => b.key.length - a.key.length)[0];
    if (!main) continue;
    const owned = new Set(main.books.filter(hasVol).map((b) => volKey(b.volume)));
    const maxV = Math.max(0, ...main.books.filter(hasVol).map((b) => parseFloat(b.volume)));
    const fits = g.books.every((b) => !hasVol(b) || (!owned.has(volKey(b.volume)) && parseFloat(b.volume) <= maxV + 1));
    if (!fits) continue;
    for (const b of g.books) { b.series = main.books[0].series; b.shelf = main.books[0].shelf; }
    merged += g.books.length;
  }
  if (merged) removeEmptyShelves();
  return merged;
}

// 書誌情報が見つからなかった本（作品名が「ISBN …」）や、巻数が取れず別作品になった本を、起動時にもう一度調べ直す
async function repairBooks() {
  const today = new Date().toISOString().slice(0, 10);
  const keys = new Set(state.books.filter(hasVol).map((b) => nameKey(b.series)));
  const targets = state.books.filter((b) => {
    if (!normalizeIsbn(b.isbn || '') || b.repairTried === today) return false;
    if (/^ISBN\s/.test(b.series)) return true;
    const k = nameKey(b.series);
    return !hasVol(b) && [...keys].some((x) => x.length >= 2 && k.startsWith(x) && k.length > x.length);
  }).slice(0, 20);
  let fixed = 0;
  for (const b of targets) {
    b.repairTried = today;
    try {
      lookupCache.delete(b.isbn);
      const c = await candidateFromIsbn(normalizeIsbn(b.isbn));
      if (!c.found || !c.series) continue;
      Object.assign(b, { series: c.series, volume: c.volume || b.volume, title: c.title || b.title,
        author: b.author || c.author, publisher: b.publisher || c.publisher, label: b.label || c.label });
      joinSeries(b);
      fixed++;
    } catch (e) { /* 次回また試す */ }
  }
  fixed += mergeSubtitleGroups();
  save();
  if (fixed) { removeEmptyShelves(); save(); render(); toast(`${fixed}冊の作品名・巻数を調べ直して直しました`); }
}

render();
setTimeout(() => repairBooks().catch(() => {}), 1500);
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
// 保存データが消されにくくする（対応ブラウザのみ）
navigator.storage?.persist?.().catch(() => {});

// テスト用に一部の関数を公開
window.__hondana = { excelBooks, readBooksWithClaude, enrichReadBook, findIsbnsInText, ocrImageFile, searchByTitle, readXlsx, parseVolumeSpec, importSheets, splitVolume, classify, isIsbn13, normalizeIsbn, scanImageFile, compressVolumes, cleanAuthor };
