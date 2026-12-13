const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server.js');
const { closeDatabase } = require('../src/db/database.js');

describe('Student Market API (Bricks 2-6)', () => {
  let server;
  let baseUrl;
  let cookie;
  let userId;

  before(async () => {
    closeDatabase();
    const app = createApp(':memory:');
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    const registerRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Seller',
        email: 'seller@example.com',
        password: 'secret123',
        campusArea: 'Main Library'
      })
    });
    assert.equal(registerRes.status, 201);
    cookie = registerRes.headers.get('set-cookie').split(';')[0];
    userId = (await registerRes.json()).user.id;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    closeDatabase();
  });

  it('GET /api/health reports Brick 6 status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, {
      status: 'ok',
      brick: 6,
      db: 'sqlite',
      service: 'student-market-api'
    });
  });

  it('GET /api/listings returns all seeded listings newest first', async () => {
    const res = await fetch(`${baseUrl}/api/listings`);
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.count, 6);
    assert.equal(body.listings.length, 6);
    assert.equal(body.listings[0].id, '2');
    assert.equal(body.listings[body.listings.length - 1].id, '6');
  });

  it('GET /api/listings supports keyword search across fields including sellerName', async () => {
    const byTitle = await (await fetch(`${baseUrl}/api/listings?q=calculator`)).json();
    assert.equal(byTitle.count, 1);
    assert.equal(byTitle.listings[0].id, '3');

    const byCampus = await (await fetch(`${baseUrl}/api/listings?q=main+library`)).json();
    assert.equal(byCampus.count, 1);
    assert.equal(byCampus.listings[0].id, '4');

    const bySeller = await (await fetch(`${baseUrl}/api/listings?q=sovann`)).json();
    assert.equal(bySeller.count, 1);
    assert.equal(bySeller.listings[0].id, '1');
  });

  it('GET /api/listings filters by category, condition, and status', async () => {
    const reserved = await (await fetch(`${baseUrl}/api/listings?status=Reserved`)).json();
    assert.equal(reserved.count, 1);
    assert.equal(reserved.listings[0].title, 'Campus Commuter Bicycle');

    const combined = await (
      await fetch(`${baseUrl}/api/listings?category=Textbooks&condition=Like+New&status=Available`)
    ).json();
    assert.equal(combined.count, 1);
    assert.equal(combined.listings[0].id, '1');

    const allIgnored = await (
      await fetch(`${baseUrl}/api/listings?category=all&condition=all&status=all`)
    ).json();
    assert.equal(allIgnored.count, 6);

    const noMatch = await (await fetch(`${baseUrl}/api/listings?q=nonexistent-item-xyz`)).json();
    assert.equal(noMatch.count, 0);
    assert.deepEqual(noMatch.listings, []);
  });

  it('GET /api/listings/filters returns distinct categories, conditions, and statuses', async () => {
    const res = await fetch(`${baseUrl}/api/listings/filters`);
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.deepEqual(body.categories, [
      'Accessories',
      'Dorm & Desk',
      'Electronics',
      'Stationery',
      'Textbooks',
      'Transport'
    ]);
    assert.deepEqual(body.conditions, ['Fair', 'Good', 'Like New', 'New']);
    assert.deepEqual(body.statuses, ['Available', 'Reserved']);
  });

  it('GET /api/listings/:id returns a listing and 404 for unknown or invalid IDs', async () => {
    const foundRes = await fetch(`${baseUrl}/api/listings/5`);
    assert.equal(foundRes.status, 200);
    const foundBody = await foundRes.json();
    assert.equal(foundBody.listing.id, '5');
    assert.equal(foundBody.listing.status, 'Reserved');

    const missingRes = await fetch(`${baseUrl}/api/listings/999`);
    assert.equal(missingRes.status, 404);
    assert.deepEqual(await missingRes.json(), { error: 'Listing not found' });

    const invalidRes = await fetch(`${baseUrl}/api/listings/not-a-number`);
    assert.equal(invalidRes.status, 404);
  });

  it('GET / serves the static marketplace frontend', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /Student Market/);
    assert.match(html, /id="status-select"/);
    assert.match(html, /id="listing-form-modal"/);
  });

  it('POST /api/listings requires authentication', async () => {
    const res = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Anonymous Item',
        price: 5,
        category: 'Other',
        condition: 'Good',
        campusArea: 'Library',
        description: 'Should be rejected without a session.'
      })
    });
    assert.equal(res.status, 401);
  });

  it('POST /api/listings creates a listing owned by the signed-in seller', async () => {
    const res = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        title: 'Linear Algebra Done Right',
        price: 22.5,
        category: 'Textbooks',
        condition: 'Like New',
        sellerName: 'Ignored Name',
        campusArea: 'Math Annex',
        description: '4th edition paperback in clean shape.'
      })
    });
    assert.equal(res.status, 201);
    const { listing } = await res.json();

    assert.equal(listing.title, 'Linear Algebra Done Right');
    assert.equal(listing.price, 22.5);
    assert.equal(listing.status, 'Available');
    assert.equal(listing.sellerName, 'Test Seller');
    assert.equal(listing.sellerId, userId);
    assert.ok(listing.postedAt);

    const fetched = await fetch(`${baseUrl}/api/listings/${listing.id}`);
    assert.equal(fetched.status, 200);
    const fetchedBody = await fetched.json();
    assert.equal(fetchedBody.listing.sellerName, 'Test Seller');
  });

  it('POST /api/listings rejects invalid payloads with 400', async () => {
    const jsonHeaders = { 'Content-Type': 'application/json', Cookie: cookie };

    const missingFieldsRes = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ title: 'Incomplete Item' })
    });
    assert.equal(missingFieldsRes.status, 400);
    const missingBody = await missingFieldsRes.json();
    assert.ok(Array.isArray(missingBody.details));
    assert.ok(missingBody.details.length > 0);

    const badPriceRes = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({
        title: 'Bad Price Item',
        price: -5,
        category: 'Other',
        condition: 'Good',
        campusArea: 'Library',
        status: 'InvalidStatus',
        description: 'Should fail validation.'
      })
    });
    assert.equal(badPriceRes.status, 400);

    const baseFields = {
      title: 'Blank Price Item',
      category: 'Other',
      condition: 'Good',
      campusArea: 'Library',
      description: 'Should fail validation.'
    };
    for (const badPrice of [[], '   ', true, null]) {
      const res = await fetch(`${baseUrl}/api/listings`, {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ ...baseFields, price: badPrice })
      });
      assert.equal(res.status, 400, `expected 400 for price=${JSON.stringify(badPrice)}`);
    }
  });

  it('PATCH /api/listings/:id edits fields and marks status', async () => {
    const createdRes = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        title: 'USB-C Hub 7-in-1',
        price: 15,
        category: 'Electronics',
        condition: 'Good',
        campusArea: 'Tech Hub',
        description: 'Works with Mac and Windows.'
      })
    });
    const { listing } = await createdRes.json();

    const patchRes = await fetch(`${baseUrl}/api/listings/${listing.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        price: 12,
        status: 'Sold'
      })
    });
    assert.equal(patchRes.status, 200);
    const patchBody = await patchRes.json();
    assert.equal(patchBody.listing.price, 12);
    assert.equal(patchBody.listing.status, 'Sold');
    assert.equal(patchBody.listing.title, 'USB-C Hub 7-in-1');

    const filtersBody = await (await fetch(`${baseUrl}/api/listings/filters`)).json();
    assert.ok(filtersBody.statuses.includes('Sold'));

    const emptyPatch = await fetch(`${baseUrl}/api/listings/${listing.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({})
    });
    assert.equal(emptyPatch.status, 400);

    const missingPatch = await fetch(`${baseUrl}/api/listings/99999`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ status: 'Reserved' })
    });
    assert.equal(missingPatch.status, 404);
  });

  it('DELETE /api/listings/:id removes a listing and returns 404 thereafter', async () => {
    const createdRes = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        title: 'Temporary Fan',
        price: 8,
        category: 'Dorm & Desk',
        condition: 'Fair',
        campusArea: 'South Dorms',
        description: 'Small desk fan.'
      })
    });
    const { listing } = await createdRes.json();

    const delRes = await fetch(`${baseUrl}/api/listings/${listing.id}`, {
      method: 'DELETE',
      headers: { Cookie: cookie }
    });
    assert.equal(delRes.status, 200);
    assert.deepEqual(await delRes.json(), { deleted: true, id: listing.id });

    const getDeleted = await fetch(`${baseUrl}/api/listings/${listing.id}`);
    assert.equal(getDeleted.status, 404);

    const secondDelete = await fetch(`${baseUrl}/api/listings/${listing.id}`, {
      method: 'DELETE',
      headers: { Cookie: cookie }
    });
    assert.equal(secondDelete.status, 404);
  });

  it('POST /api/auth/register validates input and rejects duplicate emails', async () => {
    const invalid = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'not-an-email', password: '123', campusArea: '' })
    });
    assert.equal(invalid.status, 400);
    const invalidBody = await invalid.json();
    assert.ok(Array.isArray(invalidBody.details));
    assert.ok(invalidBody.details.length >= 3);

    const duplicate = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Seller',
        email: 'SELLER@example.com',
        password: 'secret123',
        campusArea: 'Main Library'
      })
    });
    assert.equal(duplicate.status, 409);
  });

  it('POST /api/auth/login checks credentials and issues a session', async () => {
    const wrong = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'seller@example.com', password: 'wrongpass' })
    });
    assert.equal(wrong.status, 401);

    const ok = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'seller@example.com', password: 'secret123' })
    });
    assert.equal(ok.status, 200);
    const body = await ok.json();
    assert.equal(body.user.name, 'Test Seller');
    assert.equal(body.user.email, 'seller@example.com');
    assert.equal(body.user.passwordHash, undefined);
    assert.ok(ok.headers.get('set-cookie').includes('sm_session='));
  });

  it('GET /api/auth/me reflects the session and logout clears it', async () => {
    const anonymous = await (await fetch(`${baseUrl}/api/auth/me`)).json();
    assert.deepEqual(anonymous, { user: null });

    const authed = await (await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } })).json();
    assert.equal(authed.user.id, userId);
    assert.equal(authed.user.name, 'Test Seller');

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'seller@example.com', password: 'secret123' })
    });
    const tempCookie = loginRes.headers.get('set-cookie').split(';')[0];

    const logout = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: tempCookie }
    });
    assert.equal(logout.status, 200);

    const afterLogout = await (await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: tempCookie } })).json();
    assert.deepEqual(afterLogout, { user: null });
  });

  it('GET /api/users/:id returns a public profile with active listings only', async () => {
    const res = await fetch(`${baseUrl}/api/users/${userId}`);
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.user.id, userId);
    assert.equal(body.user.name, 'Test Seller');
    assert.equal(body.user.email, undefined);
    assert.equal(body.user.campusArea, 'Main Library');
    assert.equal(body.activeListingCount, body.listings.length);
    assert.equal(body.activeListingCount, 1);
    assert.ok(body.listings.every((listing) => listing.sellerId === userId));
    assert.ok(body.listings.every((listing) => listing.status !== 'Sold'));

    const missing = await fetch(`${baseUrl}/api/users/99999`);
    assert.equal(missing.status, 404);
  });

  it('only the owner can update or delete a listing', async () => {
    const created = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        title: 'Owned Item',
        price: 9,
        category: 'Other',
        condition: 'Good',
        campusArea: 'Student Union',
        description: 'Owned by the primary test seller.'
      })
    });
    const { listing } = await created.json();

    const other = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Other Buyer',
        email: 'buyer@example.com',
        password: 'secret123',
        campusArea: 'North Dorms'
      })
    });
    const otherCookie = other.headers.get('set-cookie').split(';')[0];

    const forbiddenPatch = await fetch(`${baseUrl}/api/listings/${listing.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: otherCookie },
      body: JSON.stringify({ status: 'Sold' })
    });
    assert.equal(forbiddenPatch.status, 403);

    const forbiddenDelete = await fetch(`${baseUrl}/api/listings/${listing.id}`, {
      method: 'DELETE',
      headers: { Cookie: otherCookie }
    });
    assert.equal(forbiddenDelete.status, 403);

    const anonymousPatch = await fetch(`${baseUrl}/api/listings/${listing.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Sold' })
    });
    assert.equal(anonymousPatch.status, 401);

    const ownerPatch = await fetch(`${baseUrl}/api/listings/${listing.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ status: 'Reserved' })
    });
    assert.equal(ownerPatch.status, 200);
    assert.equal((await ownerPatch.json()).listing.status, 'Reserved');
  });

  it('enforces the Available -> Reserved -> Sold status flow', async () => {
    const created = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        title: 'Status Flow Item',
        price: 11,
        category: 'Other',
        condition: 'Good',
        campusArea: 'Science Quad',
        description: 'Used to exercise status transitions.'
      })
    });
    const { listing } = await created.json();

    const patch = (status) =>
      fetch(`${baseUrl}/api/listings/${listing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookie },
        body: JSON.stringify({ status })
      });

    assert.equal((await patch('Sold')).status, 200);
    assert.equal((await patch('Reserved')).status, 400);
    assert.equal((await patch('Available')).status, 200);
    assert.equal((await patch('Reserved')).status, 200);
  });

  it('supports buyer-to-seller inquiries and replies', async () => {
    const buyerLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'buyer@example.com', password: 'secret123' })
    });
    const buyerCookie = buyerLogin.headers.get('set-cookie').split(';')[0];

    const created = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        title: 'Inquiry Item',
        price: 14,
        category: 'Accessories',
        condition: 'Like New',
        campusArea: 'Main Library',
        description: 'Reachable for buyers to message about.'
      })
    });
    const { listing } = await created.json();

    const anonymous = await fetch(`${baseUrl}/api/listings/${listing.id}/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Hi' })
    });
    assert.equal(anonymous.status, 401);

    const ownInquiry = await fetch(`${baseUrl}/api/listings/${listing.id}/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ message: 'Talking to myself' })
    });
    assert.equal(ownInquiry.status, 400);

    const shortMessage = await fetch(`${baseUrl}/api/listings/${listing.id}/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: buyerCookie },
      body: JSON.stringify({ message: 'x' })
    });
    assert.equal(shortMessage.status, 400);

    const interest = await fetch(`${baseUrl}/api/listings/${listing.id}/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: buyerCookie },
      body: JSON.stringify({ message: 'Is this still available?' })
    });
    assert.equal(interest.status, 201);
    const inquiryId = (await interest.json()).inquiry.id;

    const buyerInbox = await (
      await fetch(`${baseUrl}/api/inquiries`, { headers: { Cookie: buyerCookie } })
    ).json();
    const buyerThread = buyerInbox.inquiries.find((item) => item.id === inquiryId);
    assert.ok(buyerThread);
    assert.equal(buyerThread.role, 'buyer');
    assert.equal(buyerThread.otherPartyName, 'Test Seller');
    assert.equal(buyerThread.messageCount, 1);

    const sellerInbox = await (
      await fetch(`${baseUrl}/api/inquiries`, { headers: { Cookie: cookie } })
    ).json();
    const sellerThread = sellerInbox.inquiries.find((item) => item.id === inquiryId);
    assert.ok(sellerThread);
    assert.equal(sellerThread.role, 'seller');
    assert.equal(sellerThread.otherPartyName, 'Other Buyer');

    const buyerThreadRes = await (
      await fetch(`${baseUrl}/api/inquiries/${inquiryId}`, { headers: { Cookie: buyerCookie } })
    ).json();
    assert.equal(buyerThreadRes.messages.length, 1);
    assert.equal(buyerThreadRes.messages[0].senderName, 'Other Buyer');

    const reply = await fetch(`${baseUrl}/api/inquiries/${inquiryId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ message: 'Yes, it is still available.' })
    });
    assert.equal(reply.status, 201);

    const afterReply = await (
      await fetch(`${baseUrl}/api/inquiries/${inquiryId}`, { headers: { Cookie: buyerCookie } })
    ).json();
    assert.equal(afterReply.messages.length, 2);
    assert.equal(afterReply.messages[1].senderName, 'Test Seller');
    assert.equal(afterReply.inquiry.messageCount, 2);
    assert.equal(afterReply.inquiry.lastMessage, 'Yes, it is still available.');

    const outsider = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Nosy Student',
        email: 'nosy@example.com',
        password: 'secret123',
        campusArea: 'Student Union'
      })
    });
    const outsiderCookie = outsider.headers.get('set-cookie').split(';')[0];

    const forbiddenThread = await fetch(`${baseUrl}/api/inquiries/${inquiryId}`, {
      headers: { Cookie: outsiderCookie }
    });
    assert.equal(forbiddenThread.status, 403);

    const forbiddenReply = await fetch(`${baseUrl}/api/inquiries/${inquiryId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: outsiderCookie },
      body: JSON.stringify({ message: 'Can I join?' })
    });
    assert.equal(forbiddenReply.status, 403);
  });

  it('rejects invalid or over-length listing field values', async () => {
    const longTitle = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        title: 'x'.repeat(121),
        price: 5,
        category: 'Other',
        condition: 'Good',
        campusArea: 'Student Union',
        description: 'Too long a title.'
      })
    });
    assert.equal(longTitle.status, 400);
    assert.match((await longTitle.json()).error, /title/);

    const longDescription = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        title: 'Valid Title',
        price: 5,
        category: 'Other',
        condition: 'Good',
        campusArea: 'Student Union',
        description: 'y'.repeat(2001)
      })
    });
    assert.equal(longDescription.status, 400);
    assert.match((await longDescription.json()).error, /description/);

    const malformed = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: '{"title": '
    });
    assert.equal(malformed.status, 400);
    assert.deepEqual(await malformed.json(), { error: 'Invalid JSON body' });
  });

  it('assigns the admin role to the first account and gates moderation routes', async () => {
    const me = await (await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } })).json();
    assert.equal(me.user.role, 'admin');

    const buyerLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'buyer@example.com', password: 'secret123' })
    });
    const buyerCookie = buyerLogin.headers.get('set-cookie').split(';')[0];
    const buyerMe = await (
      await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: buyerCookie } })
    ).json();
    assert.equal(buyerMe.user.role, 'student');

    const forbidden = await fetch(`${baseUrl}/api/reports`, { headers: { Cookie: buyerCookie } });
    assert.equal(forbidden.status, 403);

    const anonymous = await fetch(`${baseUrl}/api/reports`);
    assert.equal(anonymous.status, 401);

    const adminQueue = await fetch(`${baseUrl}/api/reports`, { headers: { Cookie: cookie } });
    assert.equal(adminQueue.status, 200);
  });

  it('lets buyers report listings, blocks duplicates and self-reports, and lets admins dismiss', async () => {
    const buyerLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'buyer@example.com', password: 'secret123' })
    });
    const buyerCookie = buyerLogin.headers.get('set-cookie').split(';')[0];

    const created = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        title: 'Reportable Item',
        price: 20,
        category: 'Electronics',
        condition: 'Good',
        campusArea: 'North Dorms',
        description: 'A listing buyers can report.'
      })
    });
    const { listing } = await created.json();

    const anonymous = await fetch(`${baseUrl}/api/listings/${listing.id}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'Scam or fraud' })
    });
    assert.equal(anonymous.status, 401);

    const selfReport = await fetch(`${baseUrl}/api/listings/${listing.id}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ reason: 'Scam or fraud' })
    });
    assert.equal(selfReport.status, 400);

    const badReason = await fetch(`${baseUrl}/api/listings/${listing.id}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: buyerCookie },
      body: JSON.stringify({ reason: 'Not a real reason' })
    });
    assert.equal(badReason.status, 400);

    const report = await fetch(`${baseUrl}/api/listings/${listing.id}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: buyerCookie },
      body: JSON.stringify({ reason: 'Scam or fraud', details: 'Asks for payment off-platform.' })
    });
    assert.equal(report.status, 201);
    const { report: createdReport } = await report.json();
    assert.equal(createdReport.status, 'Open');
    assert.equal(createdReport.listingId, listing.id);

    const duplicate = await fetch(`${baseUrl}/api/listings/${listing.id}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: buyerCookie },
      body: JSON.stringify({ reason: 'Other' })
    });
    assert.equal(duplicate.status, 409);

    const queue = await (
      await fetch(`${baseUrl}/api/reports?status=Open`, { headers: { Cookie: cookie } })
    ).json();
    assert.ok(queue.reports.some((item) => item.id === createdReport.id));

    const dismiss = await fetch(`${baseUrl}/api/reports/${createdReport.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ status: 'Dismissed' })
    });
    assert.equal(dismiss.status, 200);
    const dismissed = (await dismiss.json()).report;
    assert.equal(dismissed.status, 'Dismissed');
    assert.equal(dismissed.resolvedBy, userId);

    const afterDismiss = await (
      await fetch(`${baseUrl}/api/reports?status=Open`, { headers: { Cookie: cookie } })
    ).json();
    assert.ok(!afterDismiss.reports.some((item) => item.id === createdReport.id));
  });

  it('lets admins remove reported listings and cascades their reports', async () => {
    const buyerLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'buyer@example.com', password: 'secret123' })
    });
    const buyerCookie = buyerLogin.headers.get('set-cookie').split(';')[0];

    const created = await fetch(`${baseUrl}/api/listings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        title: 'Removable Reported Item',
        price: 30,
        category: 'Other',
        condition: 'Good',
        campusArea: 'Science Quad',
        description: 'An admin will remove this listing.'
      })
    });
    const { listing } = await created.json();

    const reportRes = await fetch(`${baseUrl}/api/listings/${listing.id}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: buyerCookie },
      body: JSON.stringify({ reason: 'Prohibited item' })
    });
    const { report } = await reportRes.json();

    const remove = await fetch(`${baseUrl}/api/listings/${listing.id}`, {
      method: 'DELETE',
      headers: { Cookie: cookie }
    });
    assert.equal(remove.status, 200);
    assert.equal((await remove.json()).deleted, true);

    const allReports = await (
      await fetch(`${baseUrl}/api/reports`, { headers: { Cookie: cookie } })
    ).json();
    assert.ok(!allReports.reports.some((item) => item.id === report.id));

    const gone = await fetch(`${baseUrl}/api/listings/${listing.id}`);
    assert.equal(gone.status, 404);
  });
});
