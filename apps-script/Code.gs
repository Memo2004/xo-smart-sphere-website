/**
 * XO Smart Sphere — lead receiver (Google Apps Script web app).
 *
 * Kept in the website repo for reference. The website's POST /lead route forwards each lead here.
 *
 * Setup (once):
 * 1. Create a Google Sheet. Extensions → Apps Script. Paste this file as Code.gs.
 * 2. Project Settings → Script properties → add:
 *      LEAD_SHARED_SECRET = <a long random string>   (same value as LEAD_SHARED_SECRET in the VPS .env)
 *      NOTIFY_EMAIL       = support@xosmartsphere.com (optional; this is the default)
 * 3. Deploy → New deployment → type "Web app":
 *      Execute as: Me    Who has access: Anyone
 *    Copy the web app URL (ends in /exec) into GOOGLE_SCRIPT_URL in the VPS .env.
 * 4. After changing this code, use Deploy → Manage deployments → Edit → "New version",
 *    so the same URL serves the new code.
 */

var SHEET_NAME = 'Leads';
var HEADERS = [
  'Timestamp (Cairo)', 'Name', 'Phone', 'Type of unit', 'Message', 'Service', 'Locale',
  'Page', 'Referrer', 'Landing page', 'utm_source', 'utm_medium', 'utm_campaign',
  'utm_content', 'utm_term', 'gclid', 'fbclid', 'Status'
];

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var expected = props.getProperty('LEAD_SHARED_SECRET');

  var data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply({ ok: false, error: 'invalid_json' });
  }

  if (!expected || data.secret !== expected) {
    return reply({ ok: false, error: 'unauthorized' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = getSheet();
    var timestamp = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd HH:mm:ss');
    sheet.appendRow([
      timestamp,
      safe(data.name),
      safe(data.phone),
      safe(data.unitType),
      safe(data.message),
      safe(data.service),
      safe(data.locale),
      safe(data.page),
      safe(data.referrer),
      safe(data.landingPage),
      safe(data.utm_source),
      safe(data.utm_medium),
      safe(data.utm_campaign),
      safe(data.utm_content),
      safe(data.utm_term),
      safe(data.gclid),
      safe(data.fbclid),
      'New'
    ]);
  } finally {
    lock.releaseLock();
  }

  try {
    sendEmail(data, props.getProperty('NOTIFY_EMAIL') || 'support@xosmartsphere.com');
  } catch (err) {
    // The row is saved; don't fail the request because of email.
    console.error('Email failed: ' + err);
  }

  return reply({ ok: true });
}

function getSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function sendEmail(data, to) {
  var service = data.service ? String(data.service) : 'General';
  var subject = 'New consultation request — ' + String(data.name || '').slice(0, 80) + ' — ' + service;
  var lines = [
    'Name: ' + (data.name || ''),
    'Phone: ' + (data.phone || ''),
    'Type of unit: ' + (data.unitType || '-'),
    'Service: ' + service,
    'Message: ' + (data.message || '-'),
    '',
    'Language: ' + (data.locale || ''),
    'Page: ' + (data.page || ''),
    'Referrer: ' + (data.referrer || '-'),
    'Landing page: ' + (data.landingPage || '-'),
    'UTM: ' + [data.utm_source, data.utm_medium, data.utm_campaign, data.utm_content, data.utm_term]
      .filter(function (v) { return v; }).join(' / '),
    '',
    'WhatsApp: https://wa.me/' + String(data.phone || '').replace(/\D/g, '')
  ];
  MailApp.sendEmail({ to: to, subject: subject, body: lines.join('\n') });
}

/** Stops spreadsheet formula injection (values starting with = + - @) and trims long input. */
function safe(value) {
  if (value === undefined || value === null) return '';
  var s = String(value).slice(0, 2000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
