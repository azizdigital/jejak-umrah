/* Jejak Umrah — Peti Kiriman Doa + Sync online keluarga (Google Apps Script web app)  v2
 *
 * Simpan kiriman doa yang SUDAH DISULITKAN di telefon pengirim. Skrip dan pemilik Google Sheet ini
 * tidak boleh membaca isi doa, nama pengirim atau nombor telefon: kunci hanya ada dalam pautan
 * yang dikongsi oleh jemaah, dan dalam telefon jemaah (bahagian # pautan tidak pernah dihantar ke sini).
 *
 * Pasang: Google Sheet baharu › Extensions › Apps Script › tampal fail ini › Deploy › New deployment ›
 *         Web app · Execute as: Me · Who has access: Anyone › Deploy › salin URL /exec.
 *
 * API (POST, badan JSON sebagai text/plain):
 *   {a:'add',  b, ct}        kiriman baharu ke peti b (sesiapa yang ada pautan)
 *   {a:'list', r, since?}    senarai peti; r = kunci baca, peti = boxOf(r)
 *   {a:'mark', r, id, ct}    tanda "sudah didoakan" (tersulit) untuk kiriman id
 *   {a:'del',  r, id}        buang kiriman id (spam)
 *
 * Sync online (v2) — SATU keluarga sahaja. Keluarga pertama yang menekan "Hidupkan sync online" menuntut peti ini;
 * selepas itu peti lain ditolak ('closed'). Data disulitkan di telefon; skrip hanya simpan teks tersulit.
 *   {a:'sclaim', r}            tuntut peti sync (sekali sahaja)
 *   {a:'sget',   r}            {ver, at, d}   d = data tersulit terkini ('' jika belum ada)
 *   {a:'sput',   r, base, d}   simpan jika base === ver semasa, jika tidak {ok:0, e:'stale'}
 *   Untuk buka semula kepada keluarga lain: Project Settings › Script properties › padam SYNC_BOX.
 * GET → {ok:1, app:'jejak-doa', v:2}
 */
var SHEET = 'doa', MAX_CT = 8000, MAX_BOX_ROWS = 2000, MAX_ROWS = 20000;   // MAX_ROWS: had keseluruhan (elak spam membesarkan helaian)
var RE_B = /^[A-Za-z0-9_-]{22}$/, RE_R = /^[A-Za-z0-9_-]{43}$/, RE_CT = /^[A-Za-z0-9_-]+$/, RE_ID = /^[0-9a-f-]{36}$/;

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName(SHEET);
  if (!s) { s = ss.insertSheet(SHEET); s.appendRow(['masa', 'peti', 'jenis', 'id', 'data']); s.setFrozenRows(1); }
  return s;
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function b64u_(bytes) { return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, ''); }
/* peti = base64url(SHA-256("jejak-doa/box\0" + r)) 22 aksara pertama — pengirim tahu peti, tetapi tidak boleh meneka r */
function boxOf_(r) { return b64u_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'jejak-doa/box\u0000' + r, Utilities.Charset.UTF_8)).slice(0, 22); }
function rows_(b) {
  var v = sheet_().getDataRange().getValues(), o = [];
  for (var i = 1; i < v.length; i++) if (v[i][1] === b) o.push([String(v[i][0]), String(v[i][2]), String(v[i][3]), String(v[i][4])]);
  return o;
}
function append_(b, kind, id, data) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (kind === 'm' && (sheet_().getLastRow() >= MAX_ROWS || rows_(b).length >= MAX_BOX_ROWS)) return false;
    sheet_().appendRow([new Date().toISOString(), b, kind, id, data]); return true;
  } finally { lock.releaseLock(); }
}

function doGet() { return out_({ ok: 1, app: 'jejak-doa', v: 2 }); }

/* ---------- sync online keluarga ---------- */
var SYNC_SHEET = 'sync', SYNC_CHUNK = 45000, SYNC_MAX = 3000000, RE_D = /^[A-Za-z0-9_-]*$/;
function props_() { return PropertiesService.getScriptProperties(); }
function syncSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName(SYNC_SHEET);
  if (!s) { s = ss.insertSheet(SYNC_SHEET); }
  return s;
}
function syncRead_() {
  var v = syncSheet_().getDataRange().getValues(), d = '';
  for (var i = 0; i < v.length; i++) d += String(v[i][0] || '');
  return d;
}
function syncWrite_(d) {
  var s = syncSheet_(); s.clearContents(); var rows = [];
  for (var i = 0; i < d.length; i += SYNC_CHUNK) rows.push([d.slice(i, i + SYNC_CHUNK)]);
  if (rows.length) s.getRange(1, 1, rows.length, 1).setValues(rows);
}
function syncOp_(q, b) {
  var P = props_(), owner = P.getProperty('SYNC_BOX');
  if (q.a === 'sclaim') {
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      owner = P.getProperty('SYNC_BOX');
      if (!owner) { P.setProperties({ SYNC_BOX: b, SYNC_VER: '0', SYNC_AT: '' }); return { ok: 1, ver: 0 }; }
      return owner === b ? { ok: 1, ver: +(P.getProperty('SYNC_VER') || 0) } : { ok: 0, e: 'closed' };
    } finally { lock.releaseLock(); }
  }
  if (!owner) return { ok: 0, e: 'free' };
  if (owner !== b) return { ok: 0, e: 'closed' };
  if (q.a === 'sget') {   // baca di bawah kunci yang sama dengan sput — tiada bacaan separuh tulis
    var lg = LockService.getScriptLock(); lg.waitLock(25000);
    try {
      var ver = +(P.getProperty('SYNC_VER') || 0);
      return { ok: 1, ver: ver, at: P.getProperty('SYNC_AT') || '', d: ver ? syncRead_() : '' };
    } finally { lg.releaseLock(); }
  }
  if (q.a === 'sput') {
    var d = String(q.d || '');
    if (!d || d.length > SYNC_MAX || !RE_D.test(d)) return { ok: 0, e: 'bad' };
    var lk = LockService.getScriptLock(); lk.waitLock(25000);
    try {
      var cur = +(P.getProperty('SYNC_VER') || 0);
      if (+q.base !== cur) return { ok: 0, e: 'stale', ver: cur };
      syncWrite_(d); var at = new Date().toISOString();
      P.setProperties({ SYNC_VER: String(cur + 1), SYNC_AT: at });
      return { ok: 1, ver: cur + 1, at: at };
    } finally { lk.releaseLock(); }
  }
  return { ok: 0, e: 'op' };
}

function doPost(e) {
  var q;
  try { q = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: 0, e: 'json' }); }
  try {
    if (q.a === 'add') {
      if (!RE_B.test(q.b || '') || !RE_CT.test(q.ct || '') || q.ct.length > MAX_CT) return out_({ ok: 0, e: 'bad' });
      var id = Utilities.getUuid().toLowerCase();
      return out_(append_(q.b, 'm', id, q.ct) ? { ok: 1, id: id } : { ok: 0, e: 'full' });
    }
    if (!RE_R.test(q.r || '')) return out_({ ok: 0, e: 'key' });
    var b = boxOf_(q.r);
    if (q.a === 'sclaim' || q.a === 'sget' || q.a === 'sput') return out_(syncOp_(q, b));
    if (q.a === 'list') {
      var since = String(q.since || ''), rs = rows_(b).filter(function (x) { return x[0] > since; });
      return out_({ ok: 1, b: b, now: new Date().toISOString(), rows: rs });
    }
    if (q.a === 'mark') {
      if (!RE_ID.test(q.id || '') || !RE_CT.test(q.ct || '') || q.ct.length > MAX_CT) return out_({ ok: 0, e: 'bad' });
      append_(b, 'k', q.id, q.ct); return out_({ ok: 1 });
    }
    if (q.a === 'del') {
      if (!RE_ID.test(q.id || '')) return out_({ ok: 0, e: 'bad' });
      append_(b, 'x', q.id, ''); return out_({ ok: 1 });
    }
    return out_({ ok: 0, e: 'op' });
  } catch (x) { return out_({ ok: 0, e: 'server' }); }
}
