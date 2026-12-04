import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  EXPECTED_INITIAL_AMOUNT_KOBO,
  FulfillmentCoordinator,
  PLAN_PRICING,
  buildWelcomeEmail,
  escapeHtml,
  generatePaymentReference,
  isValidPaymentReference,
  sanitizeHttpUrl,
  sanitizeSheetCell,
  validateCheckoutInput,
  validatePaystackTransaction,
  verifyPaystackSignature,
} from './paymentLogic';

test('validateCheckoutInput rejects empty or invalid fields and missing confirmations', () => {
  const res = validateCheckoutInput({
    fullName: 'A',
    email: 'not-an-email',
    whatsapp: '123',
    githubUsername: '-bad-user-',
    confirmComputer: false,
    confirmAgent: false,
    confirmApiSeparate: false,
  });

  assert.equal(res.valid, false);
  assert.ok(res.errors.fullName);
  assert.ok(res.errors.email);
  assert.ok(res.errors.whatsapp);
  assert.ok(res.errors.githubUsername);
  assert.ok(res.errors.confirmComputer);
  assert.ok(res.errors.confirmAgent);
  assert.ok(res.errors.confirmApiSeparate);
});

test('validateCheckoutInput accepts clean valid customer payload and strips @ from GitHub username', () => {
  const res = validateCheckoutInput({
    fullName: '  Tunde   Adebayo ',
    email: 'Tunde@Example.com ',
    whatsapp: '+234 801 234 5678',
    githubUsername: '@tunde-creates',
    confirmComputer: true,
    confirmAgent: true,
    confirmApiSeparate: true,
    utm: { utm_source: 'youtube', utm_campaign: 'bene-mentorship' },
  });

  assert.equal(res.valid, true);
  assert.equal(res.data?.fullName, 'Tunde Adebayo');
  assert.equal(res.data?.firstName, 'Tunde');
  assert.equal(res.data?.email, 'tunde@example.com');
  assert.equal(res.data?.githubUsername, 'tunde-creates');
  assert.equal(res.data?.utm.utm_source, 'youtube');
});

test('verifyPaystackSignature validates authentic HMAC SHA-512 and rejects tampering', () => {
  const secret = 'sk_test_super_secret_key';
  const body = Buffer.from(
    JSON.stringify({ event: 'charge.success', data: { reference: 'YTA_12345678' } })
  );
  const validSig = crypto.createHmac('sha512', secret).update(body).digest('hex');

  assert.equal(verifyPaystackSignature(body, validSig, secret), true);
  assert.equal(
    verifyPaystackSignature(
      body,
      validSig.replace(/^./, validSig[0] === 'a' ? 'b' : 'a'),
      secret
    ),
    false
  );
  assert.equal(verifyPaystackSignature(Buffer.from('tampered'), validSig, secret), false);
  assert.equal(verifyPaystackSignature(body, undefined, secret), false);
});

test('validatePaystackTransaction enforces server-controlled amount (3,000,000 kobo), NGN currency, and success status', () => {
  const ref = generatePaymentReference();
  assert.equal(isValidPaymentReference(ref), true);

  assert.equal(
    validatePaystackTransaction(
      { reference: ref, status: 'success', amount: EXPECTED_INITIAL_AMOUNT_KOBO, currency: 'NGN' },
      ref
    ).valid,
    true
  );

  // Underpayment attack must be rejected
  assert.equal(
    validatePaystackTransaction(
      { reference: ref, status: 'success', amount: 100000, currency: 'NGN' },
      ref
    ).valid,
    false
  );

  // Wrong currency must be rejected
  assert.equal(
    validatePaystackTransaction(
      { reference: ref, status: 'success', amount: EXPECTED_INITIAL_AMOUNT_KOBO, currency: 'USD' },
      ref
    ).valid,
    false
  );

  // Abandoned / failed status must be rejected
  assert.equal(
    validatePaystackTransaction(
      { reference: ref, status: 'abandoned', amount: EXPECTED_INITIAL_AMOUNT_KOBO, currency: 'NGN' },
      ref
    ).valid,
    false
  );
});

test('sanitizeSheetCell neutralizes spreadsheet formula injection', () => {
  assert.equal(sanitizeSheetCell('=CMD("calc")'), `'=CMD("calc")`);
  assert.equal(sanitizeSheetCell('+2348012345678'), `'+2348012345678`);
  assert.equal(sanitizeSheetCell('-2+3'), `'-2+3`);
  assert.equal(sanitizeSheetCell('@SUM(A1:A5)'), `'@SUM(A1:A5)`);
  assert.equal(sanitizeSheetCell('Tunde Adebayo'), 'Tunde Adebayo');
});

test('buildWelcomeEmail escapes HTML user inputs and blocks javascript: URLs', () => {
  const email = buildWelcomeEmail({
    firstName: '<script>alert(1)</script>',
    paymentReference: 'YTA_REF_001',
    githubUsername: 'creator-1',
    links: {
      installationTutorialUrl: 'javascript:alert(1)',
      setupInstructionsUrl: 'https://ytautomator.com/setup',
      communityAccessInstructions: 'Approved via Bene Mentorship',
      supportEmail: 'support@ytautomator.com',
      supportWhatsapp: 'https://wa.me/2348000000000',
    },
  });

  assert.equal(email.subject, 'Welcome to YT Automator — Next Steps via Bene Mentorship');
  assert.equal(email.idempotencyKey, 'yt-automator-welcome-YTA_REF_001');
  assert.ok(!email.html.includes('<script>'));
  assert.ok(!email.html.includes('javascript:alert'));
  assert.ok(email.html.includes(escapeHtml('<script>alert(1)</script>')));
  assert.equal(sanitizeHttpUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeHttpUrl('https://ytautomator.com/setup'), 'https://ytautomator.com/setup');
});

test('FulfillmentCoordinator deduplicates repeated webhook confirmations and welcome emails', () => {
  const coordinator = new FulfillmentCoordinator();
  const validated = validateCheckoutInput({
    fullName: 'Ada Okafor',
    email: 'ada@example.com',
    whatsapp: '+2348091112222',
    githubUsername: 'adaokafor',
    confirmComputer: true,
    confirmAgent: true,
    confirmApiSeparate: true,
  });
  assert.ok(validated.data);

  const ref = 'YTA_TEST_IDEMPOTENT_01';
  coordinator.createPendingOrder(validated.data, ref);

  const first = coordinator.markOrderPaid(ref, {
    amountPaidNgn: 30000,
    paymentDate: '2026-11-27T12:00:00.000Z',
  });
  assert.equal(first.alreadyPaid, false);
  assert.equal(first.record.paymentStatus, 'Paid');
  assert.equal(first.record.paymentType, PLAN_PRICING.pc.sheetPlanLabel);

  const second = coordinator.markOrderPaid(ref, {
    amountPaidNgn: 30000,
    paymentDate: '2026-11-27T12:05:00.000Z',
  });
  assert.equal(second.alreadyPaid, true);

  assert.equal(coordinator.acquireWelcomeEmailLock(ref), true);
  assert.equal(coordinator.acquireWelcomeEmailLock(ref), false);
  coordinator.releaseWelcomeEmailLock(ref, 'Sent');
  assert.equal(coordinator.acquireWelcomeEmailLock(ref), false);
});

test('Mobile Edition requires GitHub username, skips coding-agent checkbox, and enforces 1,500,000 kobo (₦15,000)', () => {
  const missingGh = validateCheckoutInput({
    plan: 'mobile',
    fullName: 'Chidi Eze',
    email: 'chidi@example.com',
    whatsapp: '+2348011112222',
    confirmComputer: true,
    confirmApiSeparate: true,
  });
  assert.equal(missingGh.valid, false);
  assert.ok(missingGh.errors.githubUsername);

  const res = validateCheckoutInput({
    plan: 'mobile',
    fullName: 'Chidi Eze',
    email: 'chidi@example.com',
    whatsapp: '+2348011112222',
    githubUsername: '@chidi-mobile',
    confirmComputer: true,
    confirmApiSeparate: true,
  });

  assert.equal(res.valid, true);
  assert.equal(res.data?.plan, 'mobile');
  assert.equal(res.data?.githubUsername, 'chidi-mobile');

  const ref = generatePaymentReference();
  assert.equal(
    validatePaystackTransaction(
      {
        reference: ref,
        status: 'success',
        amount: 1500000,
        currency: 'NGN',
        metadata: { plan: 'mobile' },
      },
      ref
    ).valid,
    true
  );

  // Paying Mobile price (₦15,000) for a PC plan must be rejected
  assert.equal(
    validatePaystackTransaction(
      {
        reference: ref,
        status: 'success',
        amount: 1500000,
        currency: 'NGN',
        metadata: { plan: 'pc' },
      },
      ref
    ).valid,
    false
  );
});

test('FulfillmentCoordinator starts at 15/30 PC and 5/20 Mobile and increments once only on confirmed payments', () => {
  const coordinator = new FulfillmentCoordinator();
  assert.deepEqual(coordinator.getSlotCounts(), {
    pcClaimed: 15,
    pcTotal: 30,
    mobileClaimed: 5,
    mobileTotal: 20,
  });

  const pcInput = validateCheckoutInput({
    plan: 'pc',
    fullName: 'Emeka Nwosu',
    email: 'emeka@example.com',
    whatsapp: '+2348023334444',
    githubUsername: 'emeka-pc',
    confirmComputer: true,
    confirmAgent: true,
    confirmApiSeparate: true,
  });
  assert.ok(pcInput.data);

  const pcRef = 'YTA_PC_CONFIRM_01';
  // Pending order MUST NOT increment slot count
  coordinator.createPendingOrder(pcInput.data, pcRef);
  assert.equal(coordinator.getSlotCounts().pcClaimed, 15);

  // Confirmed PC payment increments PC from 15 -> 16
  coordinator.markOrderPaid(pcRef, {
    amountPaidNgn: 30000,
    paymentDate: '2026-12-03T12:00:00.000Z',
    plan: 'pc',
  });
  assert.equal(coordinator.getSlotCounts().pcClaimed, 16);
  assert.equal(coordinator.getSlotCounts().mobileClaimed, 5);

  // Repeated confirmation for same PC reference MUST NOT double-count
  coordinator.markOrderPaid(pcRef, {
    amountPaidNgn: 30000,
    paymentDate: '2026-12-03T12:05:00.000Z',
    plan: 'pc',
  });
  assert.equal(coordinator.getSlotCounts().pcClaimed, 16);

  // Failed Mobile order MUST NOT increment slot count
  const mobileInput = validateCheckoutInput({
    plan: 'mobile',
    fullName: 'Zainab Bello',
    email: 'zainab@example.com',
    whatsapp: '+2348035556666',
    githubUsername: 'zainab-mob',
    confirmComputer: true,
    confirmApiSeparate: true,
  });
  assert.ok(mobileInput.data);

  const failedMobileRef = 'YTA_MOB_FAILED_01';
  coordinator.createPendingOrder(mobileInput.data, failedMobileRef);
  coordinator.markOrderFailed(failedMobileRef, 'Cancelled');
  assert.equal(coordinator.getSlotCounts().mobileClaimed, 5);

  // Confirmed Mobile payment increments Mobile from 5 -> 6
  const paidMobileRef = 'YTA_MOB_CONFIRM_02';
  coordinator.createPendingOrder(mobileInput.data, paidMobileRef);
  coordinator.markOrderPaid(paidMobileRef, {
    amountPaidNgn: 15000,
    paymentDate: '2026-12-03T12:10:00.000Z',
    plan: 'mobile',
  });
  assert.equal(coordinator.getSlotCounts().mobileClaimed, 6);
  assert.equal(coordinator.getSlotCounts().pcClaimed, 16);
});
