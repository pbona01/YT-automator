/**
 * YT Automator — Google Sheets Customer Management Web App (Google Apps Script)
 *
 * Setup instructions:
 * 1. Open a private Google Sheet and create a sheet tab named "Customers".
 * 2. Go to Extensions -> Apps Script and paste this entire file into Code.gs.
 * 3. Go to Project Settings -> Script Properties and add:
 *      Key:   WEBHOOK_SECRET
 *      Value: <a strong random 32+ character string matching GOOGLE_SHEETS_WEBHOOK_SECRET>
 * 4. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone (requests without the exact WEBHOOK_SECRET are rejected)
 * 5. Copy the Web App URL into GOOGLE_SHEETS_WEBHOOK_URL in your server environment variables.
 */

const SHEET_NAME = 'Customers';

const HEADERS = [
  'Date registered',
  'Full name',
  'Email address',
  'WhatsApp number',
  'GitHub username',
  'Payment reference',
  'Amount expected',
  'Amount paid',
  'Payment status',
  'Payment date',
  'GitHub invitation status',
  'Bene Mentorship access status',
  'Payment type',
  'Notes',
];

function sanitizeText(value) {
  if (value === null || value === undefined) return '';
  const str = String(value).replace(/\r\n|\r|\n/g, ' ').trim();
  if (!str) return '';
  const first = str.charAt(0);
  if (first === '=' || first === '+' || first === '-' || first === '@' || first === '\t') {
    return "'" + str;
  }
  return str;
}

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function findRowByReference(sheet, paymentReference) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  // Column 6 is "Payment reference"
  const refs = sheet.getRange(2, 6, lastRow - 1, 1).getValues();
  for (let i = 0; i < refs.length; i++) {
    if (String(refs[i][0]).trim() === paymentReference) {
      return i + 2;
    }
  }
  return -1;
}

function constantTimeEquals(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet() {
  return jsonResponse({ ok: false, error: 'Unauthorized' });
}

function doPost(e) {
  const expectedSecret = PropertiesService.getScriptProperties().getProperty('WEBHOOK_SECRET');
  if (!expectedSecret) {
    return jsonResponse({ ok: false, error: 'WEBHOOK_SECRET not configured in Script Properties.' });
  }

  let body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' });
  }

  if (!constantTimeEquals(String(body.secret || ''), String(expectedSecret))) {
    return jsonResponse({ ok: false, error: 'Unauthorized request.' });
  }

  const action = String(body.action || '');
  const rec = body.record || {};
  const paymentReference = String(rec.paymentReference || '').trim();

  if (!paymentReference) {
    return jsonResponse({ ok: false, error: 'Missing paymentReference.' });
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    const sheet = getOrCreateSheet();
    const existingRowIndex = findRowByReference(sheet, paymentReference);

    if (existingRowIndex === -1) {
      const rowValues = [
        sanitizeText(rec.dateRegistered || new Date().toISOString()),
        sanitizeText(rec.fullName),
        sanitizeText(rec.email),
        sanitizeText(rec.whatsapp),
        sanitizeText(rec.githubUsername),
        sanitizeText(paymentReference),
        Number(rec.amountExpected || 30000),
        Number(rec.amountPaid || 0),
        sanitizeText(rec.paymentStatus || 'Pending'),
        sanitizeText(rec.paymentDate || ''),
        sanitizeText(rec.githubInvitationStatus || 'Pending Manual Invite'),
        sanitizeText(rec.communityAccessStatus || 'Pending Bene Mentorship Onboarding'),
        sanitizeText(rec.paymentType || 'One-Time Payment'),
        sanitizeText(rec.notes || ''),
      ];
      sheet.appendRow(rowValues);
      // Force plain text formatting on user-entered columns to prevent formula evaluation
      const appendedRow = sheet.getLastRow();
      sheet.getRange(appendedRow, 1, 1, 6).setNumberFormat('@');
      sheet.getRange(appendedRow, 14, 1, 1).setNumberFormat('@');
      return jsonResponse({ ok: true, operation: 'inserted', row: appendedRow });
    }

    // Read existing row so duplicate webhooks never overwrite manual onboarding statuses
    const current = sheet.getRange(existingRowIndex, 1, 1, HEADERS.length).getValues()[0];

    if (action === 'mark_paid') {
      const alreadyPaid = String(current[8]).trim() === 'Paid';
      const updatedAmountPaid = Number(rec.amountPaid || current[7] || 30000);
      const updatedPaymentDate = alreadyPaid
        ? current[9]
        : sanitizeText(rec.paymentDate || new Date().toISOString());

      sheet.getRange(existingRowIndex, 8).setValue(updatedAmountPaid);
      sheet.getRange(existingRowIndex, 9).setValue('Paid');
      sheet.getRange(existingRowIndex, 10).setValue(updatedPaymentDate);

      return jsonResponse({
        ok: true,
        operation: alreadyPaid ? 'idempotent_already_paid' : 'updated_to_paid',
        row: existingRowIndex,
      });
    }

    return jsonResponse({ ok: true, operation: 'noop', row: existingRowIndex });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
