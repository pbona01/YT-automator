/**
 * YT Automator — Simple Google Sheets Order Tracker (Google Apps Script)
 *
 * HOW IT WORKS:
 * 1. When someone clicks "Pay ₦30,000" on your site, a row is added immediately with status:
 *    "Pending" (yellow highlight).
 * 2. When Paystack confirms their payment, that SAME row updates automatically to:
 *    "Paid" (green highlight), with Amount Paid = 30000 and Payment Date filled in.
 *
 * SETUP (takes 2 minutes):
 * 1. Open your Google Sheet -> click Extensions -> Apps Script.
 * 2. Delete everything in Code.gs and paste this entire script, then click Save.
 * 3. Click Project Settings (gear icon) -> Script Properties -> Add script property:
 *      Property: WEBHOOK_SECRET
 *      Value:    <exact same secret as GOOGLE_SHEETS_WEBHOOK_SECRET in Vercel>
 * 4. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 *    Copy the Web App URL (ends with /exec) into GOOGLE_SHEETS_WEBHOOK_URL in Vercel & redeploy.
 *
 * QUICK SELF-TEST:
 * Select "testSheetTracker" in the top toolbar inside Apps Script and click Run.
 * Check your "Customers" tab: you will see a test row get added as Pending and update to Paid.
 */

const SHEET_NAME = 'Customers';

const HEADERS = [
  'Date',
  'Full Name',
  'Email',
  'WhatsApp',
  'GitHub Username',
  'Payment Reference',
  'Expected (₦)',
  'Amount Paid (₦)',
  'Payment Status',
  'Payment Date',
  'GitHub Invite',
  'Community Access',
  'Plan',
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

function formatReadableDate(isoValue) {
  if (!isoValue) return '';
  try {
    const d = new Date(isoValue);
    if (isNaN(d.getTime())) return sanitizeText(isoValue);
    return Utilities.formatDate(d, Session.getScriptTimeZone() || 'Africa/Lagos', 'yyyy-MM-dd HH:mm');
  } catch (err) {
    return sanitizeText(isoValue);
  }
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
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#1F1610');
    headerRange.setFontColor('#FBF4EB');
  }
  return sheet;
}

function styleStatusCell(sheet, rowIndex, statusText) {
  const cell = sheet.getRange(rowIndex, 9);
  cell.setFontWeight('bold');
  if (statusText === 'Paid') {
    cell.setBackground('#DCFCE7');
    cell.setFontColor('#166534');
  } else {
    cell.setBackground('#FEF3C7');
    cell.setFontColor('#92400E');
  }
}

function findRowByReference(sheet, paymentReference) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  // Column 6 is Payment Reference (works with both old and new header labels)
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
  return jsonResponse({ ok: true, service: 'yt-automator-sheets-tracker' });
}

function processOrderEvent(action, rec) {
  const paymentReference = String(rec.paymentReference || '').trim();
  if (!paymentReference) {
    return { ok: false, error: 'Missing paymentReference.' };
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    const sheet = getOrCreateSheet();
    const existingRowIndex = findRowByReference(sheet, paymentReference);

    if (existingRowIndex === -1) {
      const statusText =
        action === 'mark_paid' ? 'Paid' : sanitizeText(rec.paymentStatus || 'Pending (Not Paid)');
      const expectedAmount = Number(rec.amountExpected || 30000);
      const paidAmount = statusText === 'Paid' ? Number(rec.amountPaid || expectedAmount) : Number(rec.amountPaid || 0);
      const paidDate = statusText === 'Paid' ? formatReadableDate(rec.paymentDate || new Date().toISOString()) : '';
      const planLabel = sanitizeText(
        rec.paymentType ||
          (expectedAmount === 15000 ? 'Mobile Edition — ₦15,000 (1-Time)' : 'PC Edition — ₦30,000 (1-Time)')
      );
      const githubInviteLabel = sanitizeText(
        rec.githubInvitationStatus ||
          (String(rec.githubUsername || '').indexOf('Mobile') !== -1 ? 'N/A (Mobile)' : 'Not Sent Yet')
      );

      const rowValues = [
        formatReadableDate(rec.dateRegistered || new Date().toISOString()),
        sanitizeText(rec.fullName),
        sanitizeText(rec.email),
        sanitizeText(rec.whatsapp),
        sanitizeText(rec.githubUsername),
        sanitizeText(paymentReference),
        expectedAmount,
        paidAmount,
        statusText,
        paidDate,
        githubInviteLabel,
        'Not Added Yet',
        planLabel,
        sanitizeText(rec.notes || ''),
      ];
      sheet.appendRow(rowValues);
      const appendedRow = sheet.getLastRow();
      // Keep user-entered columns as plain text so phone numbers & formulas stay clean
      sheet.getRange(appendedRow, 1, 1, 6).setNumberFormat('@');
      sheet.getRange(appendedRow, 14, 1, 1).setNumberFormat('@');
      styleStatusCell(sheet, appendedRow, statusText);
      SpreadsheetApp.flush();
      return { ok: true, operation: 'inserted', row: appendedRow, status: statusText };
    }

    const current = sheet.getRange(existingRowIndex, 1, 1, HEADERS.length).getValues()[0];

    if (action === 'mark_paid') {
      const alreadyPaid = String(current[8]).trim() === 'Paid';
      const fallbackExpected = Number(current[6] || rec.amountExpected || 30000);
      const updatedAmountPaid = Number(rec.amountPaid || current[7] || fallbackExpected);
      const updatedPaymentDate = alreadyPaid
        ? current[9]
        : formatReadableDate(rec.paymentDate || new Date().toISOString());

      sheet.getRange(existingRowIndex, 8).setValue(updatedAmountPaid);
      sheet.getRange(existingRowIndex, 9).setValue('Paid');
      sheet.getRange(existingRowIndex, 10).setValue(updatedPaymentDate);
      styleStatusCell(sheet, existingRowIndex, 'Paid');
      SpreadsheetApp.flush();

      return {
        ok: true,
        operation: alreadyPaid ? 'idempotent_already_paid' : 'updated_to_paid',
        row: existingRowIndex,
        status: 'Paid',
      };
    }

    return { ok: true, operation: 'noop', row: existingRowIndex };
  } catch (err) {
    return { ok: false, error: String(err) };
  } finally {
    lock.releaseLock();
  }
}

function getConfiguredSecret() {
  const props = PropertiesService.getScriptProperties();
  const raw =
    props.getProperty('WEBHOOK_SECRET') ||
    props.getProperty('GOOGLE_SHEETS_WEBHOOK_SECRET') ||
    '';
  return String(raw).trim().replace(/^["']|["']$/g, '');
}

function doPost(e) {
  const expectedSecret = getConfiguredSecret();
  if (!expectedSecret) {
    return jsonResponse({
      ok: false,
      error: 'WEBHOOK_SECRET not configured in Apps Script Project Settings -> Script Properties.',
    });
  }

  let body;
  try {
    const rawContents =
      (e && e.postData && e.postData.contents) || (e && e.parameter && e.parameter.payload) || '{}';
    body = JSON.parse(rawContents);
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' });
  }

  const providedSecret = String(body.secret || '')
    .trim()
    .replace(/^["']|["']$/g, '');
  if (!constantTimeEquals(providedSecret, expectedSecret)) {
    return jsonResponse({ ok: false, error: 'Unauthorized request: secret mismatch.' });
  }

  const action = String(body.action || '').trim();
  if (action === 'ping') {
    try {
      const sheet = getOrCreateSheet();
      return jsonResponse({
        ok: true,
        action: 'ping',
        sheetName: sheet.getName(),
        rows: sheet.getLastRow(),
      });
    } catch (err) {
      return jsonResponse({ ok: false, error: String(err) });
    }
  }

  const result = processOrderEvent(action, body.record || {});
  return jsonResponse(result);
}

/**
 * Run this inside Apps Script (Run -> testSheetTracker) to verify your Sheet immediately!
 * Step 1: Checks if WEBHOOK_SECRET is saved in Script Properties
 * Step 2: Adds a test customer as "Pending (Not Paid)" (yellow)
 * Step 3: Updates that same row to "Paid" (green) with ₦30,000
 */
function testSheetTracker() {
  const secret = getConfiguredSecret();
  if (!secret) {
    Logger.log(
      'WARNING: WEBHOOK_SECRET is NOT set in Project Settings -> Script Properties! Your live website CANNOT save rows until you add WEBHOOK_SECRET.'
    );
  } else {
    Logger.log('Secret check passed: WEBHOOK_SECRET is set (' + secret.length + ' chars).');
  }

  const testRef = 'YTA_TEST_' + Date.now();
  const pendingResult = processOrderEvent('upsert_pending', {
    dateRegistered: new Date().toISOString(),
    fullName: 'Test Buyer (Safe to Delete)',
    email: 'test@example.com',
    whatsapp: '+2349042149436',
    githubUsername: 'test-creator',
    paymentReference: testRef,
    amountExpected: 30000,
    amountPaid: 0,
    paymentStatus: 'Pending (Not Paid)',
  });
  Logger.log('Step 1 (Pending): ' + JSON.stringify(pendingResult));

  Utilities.sleep(1500);

  const paidResult = processOrderEvent('mark_paid', {
    paymentReference: testRef,
    amountPaid: 30000,
    paymentDate: new Date().toISOString(),
  });
  Logger.log('Step 2 (Paid): ' + JSON.stringify(paidResult));
}
