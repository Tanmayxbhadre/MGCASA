// Bind the web app to a firm-approved spreadsheet; keep its Script Properties private.
// The API is the only client. Do not share the bridge token with browser code.
function doPost(e) {
  const respond = (value) => ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
  try {
    const properties = PropertiesService.getScriptProperties();
    const expected = properties.getProperty('BRIDGE_TOKEN') || '';
    const body = e && e.postData && e.postData.contents;
    if (!body || body.length > 12288 || expected.length < 32) return respond({ ok: false });
    const data = JSON.parse(body);
    if (data.token !== expected || !/^[0-9a-f-]{36}$/i.test(data.id) || data.website) return respond({ ok: false });
    const fields = ['name', 'email', 'phone', 'company', 'desk', 'service', 'message'];
    const limits = [120, 254, 40, 160, 100, 100, 1600];
    if (!fields.every((key,i) => typeof data[key] === 'string' && data[key].length <= limits[i]) ||
        data.name.length < 2 || data.message.length < 8 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || !/^\d{7,15}$/.test(data.phone.replace(/\D/g, ''))) {
      return respond({ ok: false });
    }
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(4000)) return respond({ ok: false });
    try {
      const sheet = SpreadsheetApp.openById(properties.getProperty('SHEET_ID')).getSheetByName('Enquiries');
      if (!sheet || sheet.getRange('A1').getValue() !== 'Receipt') return respond({ ok: false });
      const count = sheet.getLastRow();
      if (count > 1 && sheet.getRange(2, 1, count - 1, 1).createTextFinder(data.id).matchEntireCell(true).findNext()) {
        return respond({ ok: true, receipt: data.id });
      }
      const cache = CacheService.getScriptCache();
      const bucket = 'enquiries_' + Math.floor(Date.now() / 60000);
      const hits = Number(cache.get(bucket)) || 0;
      if (hits >= 20) return respond({ ok: false, code: 'rate_limited' });
      // Escape user text before handing it to spreadsheet cells.
      const safeText = value => /^[\s]*[=+@-]/.test(value) ? "'" + value : value;
      sheet.appendRow([data.id, new Date(), ...fields.map(key => safeText(data[key]))]);
      SpreadsheetApp.flush();
      cache.put(bucket, String(hits + 1), 90);
      return respond({ ok: true, receipt: data.id });
    } finally {
      lock.releaseLock();
    }
  } catch (_) {
    return respond({ ok: false });
  }
}

// Optional time-driven trigger. Sends only the number of new enquiries, not their contents.
function notifyPendingEnquiries() {
  const props = PropertiesService.getScriptProperties();
  const address = props.getProperty('ENQUIRY_NOTIFY_TO');
  if (!address || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(4000)) return;
  try {
    const sheet = SpreadsheetApp.openById(props.getProperty('SHEET_ID')).getSheetByName('Enquiries');
    if (!sheet || sheet.getRange('J1').getValue() !== 'Notification queued at') return;
    const count = sheet.getLastRow();
    if (count < 2 || MailApp.getRemainingDailyQuota() < 1) return;
    const pending = [];
    // Work through the earliest unnotified enquiries in bounded batches.
    const range = sheet.getRange(2, 10, count - 1, 1).getValues();
    for (let i = 0; i < range.length && pending.length < 25; i++) {
      if (!range[i][0]) pending.push(i + 2);
    }
    if (!pending.length) return;
    MailApp.sendEmail(address, 'MGCASA: ' + pending.length + ' new website enquiries',
      'Open the private Enquiries sheet to review the new records. No visitor details are included in this email.');
    sheet.getRangeList(pending.map(row => 'J' + row)).setValue(new Date());
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}
