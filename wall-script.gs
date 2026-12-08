/**
 * Wishing Wall receiver for the island wedding invitation.
 *
 * Use a NEW Google Sheet for this (e.g. "Wedding Wall"), then:
 *   Extensions > Apps Script > paste this whole file > Save.
 *   Run "setup" once (Run button), allow permissions.
 *   Deploy > New deployment > type "Web app" > Execute as: Me > Who has access: Anyone > Deploy.
 *   Copy the Web app URL and give it to Claude (or paste it into CFG.wallEndpoint in index.html).
 *
 * Sheet tab "Wall": one row per note. To hide a note, type x in the "Hidden" column.
 */
var WALL = 'Wall';
var HEADERS = ['Time', 'ID', 'Name', 'Avatar', 'Message', 'Hidden', 'Client', 'Lang'];
var MAX_SHOW = 150;

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone('Asia/Kuala_Lumpur');
  sheet_();
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(WALL) || ss.insertSheet(WALL, 0);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sh.setColumnWidth(3, 140);
    sh.setColumnWidth(5, 380);
    // plain text so nothing a guest types is ever run as a formula
    sh.getRange('B:H').setNumberFormat('@');
  }
  return sh;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function clean_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
}

function doGet(e) {
  try {
    var cache = CacheService.getScriptCache();
    var hit = cache.get('wall');
    if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);

    var sh = sheet_();
    var last = sh.getLastRow();
    var items = [];
    if (last > 1) {
      var from = Math.max(2, last - 400);
      var rows = sh.getRange(from, 1, last - from + 1, 6).getValues();
      for (var i = rows.length - 1; i >= 0 && items.length < MAX_SHOW; i--) {
        var r = rows[i];
        if (String(r[5]).trim() !== '') continue;           // hidden
        items.push({ id: String(r[1]), n: String(r[2]), a: Number(r[3]) || 0, m: String(r[4]), t: new Date(r[0]).getTime() });
      }
    }
    var out = JSON.stringify({ ok: true, items: items });
    cache.put('wall', out, 8);                               // many guests polling = one sheet read per 8s
    return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var d = JSON.parse(e.postData.contents);
    if (d.website) return json_({ ok: true });                // bots fill the hidden field
    if (d.action !== 'wall') return json_({ ok: false, error: 'bad action' });

    var name = clean_(d.name, 30), msg = clean_(d.message, 120);
    if (!name || !msg) return json_({ ok: false, error: 'empty' });
    if (/https?:\/\/|www\./i.test(msg)) return json_({ ok: false, error: 'links not allowed' });

    // one note per device every 20 seconds
    var client = clean_(d.client, 64) || 'anon';
    var cache = CacheService.getScriptCache();
    var key = 'rl_' + client;
    if (cache.get(key)) return json_({ ok: false, error: 'wait' });
    cache.put(key, '1', 20);

    var av = Math.max(0, Math.min(5, Number(d.avatar) || 0));
    sheet_().appendRow([new Date(), clean_(d.id, 80), name, av, msg, '', client, clean_(d.lang, 8)]);
    cache.remove('wall');
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}
