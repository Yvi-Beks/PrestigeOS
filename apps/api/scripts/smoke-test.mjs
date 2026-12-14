import assert from "node:assert/strict";

const base = process.env.SMOKE_API_URL ?? "http://127.0.0.1:4000/api";
const email = process.env.DEMO_EMAIL ?? "demo@prestigeos.app";
const password = process.env.DEMO_PASSWORD;
assert.ok(password, "DEMO_PASSWORD is required for the smoke test");

async function waitForApi() {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await fetch(`${base}/health`);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error("API did not become healthy within 30 seconds");
}

async function main() {
  await waitForApi();
  const loginResponse = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  assert.equal(loginResponse.status, 200, "Demo account should authenticate");
  const { token } = await loginResponse.json();
  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  const propertyResponse = await fetch(`${base}/properties`, { headers });
  assert.equal(propertyResponse.status, 200);
  const properties = await propertyResponse.json();
  assert.ok(properties.length >= 4, "Seed should provide at least four demo properties");

  const propertyCreate = await fetch(`${base}/properties`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      name: `CI Smoke Property ${Date.now()}`,
      address: "1 rue du Test",
      city: "Paris",
      bedrooms: 2,
      maxGuests: 4,
      nightlyRate: 100
    })
  });
  assert.equal(propertyCreate.status, 201, "Property creation should work");
  const property = await propertyCreate.json();

  const checkIn = new Date(Date.now() + 60 * 86400000);
  const checkOut = new Date(checkIn.getTime() + 3 * 86400000);
  const reservationPayload = {
    propertyId: property.id,
    guestName: "Test CI",
    guestEmail: "ci@example.test",
    checkIn: checkIn.toISOString(),
    checkOut: checkOut.toISOString(),
    guests: 2,
    status: "CONFIRMED"
  };
  const reservationResponse = await fetch(`${base}/reservations`, {
    method: "POST",
    headers,
    body: JSON.stringify(reservationPayload)
  });
  assert.equal(reservationResponse.status, 201, "Reservation creation should work");
  const reservation = await reservationResponse.json();
  assert.equal(Number(reservation.totalAmount), 300, "Reservation total should equal nightly rate times nights");

  const overlapResponse = await fetch(`${base}/reservations`, {
    method: "POST",
    headers,
    body: JSON.stringify({ ...reservationPayload, guestEmail: "overlap@example.test" })
  });
  assert.equal(overlapResponse.status, 409, "Overlapping reservations should be rejected");

  const statusResponse = await fetch(`${base}/reservations/${reservation.id}/status`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ status: "CHECKED_IN" })
  });
  assert.equal(statusResponse.status, 200, "Reservation status should be editable");
  assert.equal((await statusResponse.json()).status, "CHECKED_IN");

  console.log("PrestigeOS smoke tests passed: authentication, properties, reservations, pricing, conflict protection and status updates.");
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
