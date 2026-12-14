/* Jejak Umrah — Peti Kiriman Doa (Google Apps Script web app)  v1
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
 * GET → {ok:1, app:'jejak-doa', v:1}
 */
var SHEET = 'doa', MAX_CT = 8000, MAX_BOX_ROWS = 2000;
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
    if (kind === 'm' && rows_(b).length >= MAX_BOX_ROWS) return false;
    sheet_().appendRow([new Date().toISOString(), b, kind, id, data]); return true;
  } finally { lock.releaseLock(); }
}

function doGet() { return out_({ ok: 1, app: 'jejak-doa', v: 1 }); }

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
