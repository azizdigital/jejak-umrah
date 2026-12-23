/* Pelayan tiruan Google Apps Script untuk ujian: jalankan tools/doa/Code.gs SEBENAR dalam vm,
   dengan SpreadsheetApp/Utilities/ContentService/LockService palsu (data dalam memori).
   node tests/doa_server.js [port]  → cetak "DOA_API http://127.0.0.1:<port>/exec" */
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');

function makeGas() {
  const sheets = {};
  const mkSheet = () => { const rows = []; return { rows, appendRow: r => rows.push(r.slice()), setFrozenRows() {}, getLastRow: () => rows.length, clearContents() { rows.length = 0; },
    getRange: (r0, c0, n) => ({ setValues: v => { for (let i = 0; i < n; i++) rows[r0 - 1 + i] = v[i].slice(); } }),
    getDataRange: () => ({ getValues: () => rows.map(r => r.slice()) }) }; };
  const props = {};
  const ctx = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = mkSheet()) }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      computeDigest: (alg, s) => [...crypto.createHash('sha256').update(Buffer.from(s, 'utf8')).digest()].map(b => (b > 127 ? b - 256 : b)),
      base64EncodeWebSafe: bytes => Buffer.from(bytes.map(b => b & 255)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'),
      getUuid: () => crypto.randomUUID().toUpperCase(),
    },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: t => ({ setMimeType() { return this; }, text: t }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => (k in props ? props[k] : null), setProperties: o => Object.assign(props, o), deleteProperty: k => delete props[k] }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Date, JSON, String,
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'tools', 'doa', 'Code.gs'), 'utf8'), ctx);
  return { ctx, sheets, props };
}

if (require.main === module) {
  const { ctx, sheets, props } = makeGas(); const port = +(process.argv[2] || 0);
  const srv = http.createServer((req, res) => {
    const h = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
    if (req.method === 'OPTIONS') { res.writeHead(400, h); return res.end('{"preflight":"not allowed — use text/plain"}'); }   // Apps Script tidak sokong preflight
    if (req.url.startsWith('/_props')) { res.writeHead(200, h); return res.end(JSON.stringify(props)); }
    if (req.url.startsWith('/_rows')) { res.writeHead(200, h); return res.end(JSON.stringify((sheets.doa || { rows: [] }).rows)); }
    if (req.method === 'GET') { res.writeHead(200, h); return res.end(ctx.doGet({}).text); }
    let body = ''; req.on('data', c => body += c); req.on('end', () => {
      if (process.env.DOA_DOWN) { res.writeHead(503, h); return res.end(''); }
      res.writeHead(200, h); res.end(ctx.doPost({ postData: { contents: body } }).text); });
  });
  srv.listen(port, '127.0.0.1', () => console.log('DOA_API http://127.0.0.1:' + srv.address().port + '/exec'));
}
module.exports = { makeGas };
