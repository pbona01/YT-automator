/**
 * YT Automator — Google Sheets Customer Management Web App (Google Apps Script)
 *
 * Setup instructions:
 * 1. Open your Google Sheet -> Extensions -> Apps Script and paste this entire file into Code.gs.
 * 2. Go to Project Settings -> Script Properties and add:
 *      Key:   WEBHOOK_SECRET
 *      Value: <exact same string as GOOGLE_SHEETS_WEBHOOK_SECRET in Vercel>
 *    (Optional: if you created a standalone script instead of opening Extensions -> Apps Script
 *     from inside your Sheet, also add Script Property SPREADSHEET_ID with your Sheet's ID.)
 * 3. Click Deploy -> New deployment (or Manage deployments -> Edit -> New version) -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 4. Copy the Web App URL (ending in /exec) into GOOGLE_SHEETS_WEBHOOK_URL in Vercel and redeploy.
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
  const props = PropertiesService.getScriptProperties();
  let ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    const spreadsheetId = String(props.getProperty('SPREADSHEET_ID') || '').trim();
    if (spreadsheetId) {
      ss = SpreadsheetApp.openById(spreadsheetId);
    }
  }
  if (!ss) {
    throw new Error(
      'No active spreadsheet found. Open Extensions -> Apps Script from inside your Google Sheet, or set SPREADSHEET_ID in Script Properties.'
    );
  }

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
  return jsonResponse({ ok: true, service: 'yt-automator-sheets-webhook' });
}

function doPost(e) {
  const expectedSecret = String(
    PropertiesService.getScriptProperties().getProperty('WEBHOOK_SECRET') || ''
  ).trim();
  if (!expectedSecret) {
    return jsonResponse({ ok: false, error: 'WEBHOOK_SECRET not configured in Script Properties.' });
  }

  let body;
  try {
    const rawContents =
      (e && e.postData && e.postData.contents) || (e && e.parameter && e.parameter.payload) || '{}';
    body = JSON.parse(rawContents);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' });
  }

  const providedSecret = String(body.secret || '').trim();
  if (!constantTimeEquals(providedSecret, expectedSecret)) {
    return jsonResponse({ ok: false, error: 'Unauthorized request: secret mismatch.' });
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
        sanitizeText(rec.communityAccessStatus || 'Pending Bene Mentorship Onboarding (1 Month Free)'),
        sanitizeText(rec.paymentType || 'One-Time Payment (Optional ₦5,000/mo after month 1)'),
        sanitizeText(rec.notes || ''),
      ];
      sheet.appendRow(rowValues);
      // Force plain text formatting on user-entered columns to prevent formula evaluation
      const appendedRow = sheet.getLastRow();
      sheet.getRange(appendedRow, 1, 1, 6).setNumberFormat('@');
      sheet.getRange(appendedRow, 14, 1, 1).setNumberFormat('@');
      SpreadsheetApp.flush();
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
      SpreadsheetApp.flush();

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
