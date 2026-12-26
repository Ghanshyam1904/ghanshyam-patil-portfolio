const recipient = 'ghanshyampatil2002@gmail.com';
const handler = 'https://api.resend.com/emails';

function respond(status, state, reference) {
  return Response.json({ state, reference }, {
    status, headers: { 'Cache-Control': 'no-store' }
  });
}

export function GET() {
  return respond(200, 'ready');
}

export async function POST(request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return respond(403, 'invalid');
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return respond(415, 'invalid');
  if (Number(request.headers.get('content-length')) > 12000) return respond(413, 'invalid');

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 12000) return respond(413, 'invalid');
    body = JSON.parse(raw);
  } catch {
    return respond(400, 'invalid');
  }
  if (!body || typeof body !== 'object' || body._honeypot) return respond(400, 'invalid');
  const read = key => typeof body[key] === 'string' ? body[key].trim() : '';
  const name = read('name'), email = read('email'), phone = read('phone');
  const message = read('message'), reference = read('reference');
  if (!name || name.length > 80 || /[\x00-\x1f\x7f]/.test(name + phone + email) || phone.length > 30 ||
      !/^\+?\d{7,15}$/.test(phone.replace(/[ ().-]/g, '')) ||
      !message || message.length > 1200 || email.length > 160 ||
      !/^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(email) || !/^GP-[A-F0-9]{10}$/.test(reference)) {
    return respond(400, 'invalid');
  }

  // Keep contact details out of logs. The subject and on-screen receipt share this reference.
  function finish(status, state, upstream) {
    console.info(JSON.stringify({ event: 'portfolio-contact', reference, state, upstream }));
    return respond(status, state, reference);
  }
  // Support the existing lowercase Vercel production variable as well as Resend's standard name.
  const key = process.env.RESEND_API_KEY?.trim() || process.env.resend_api_key?.trim();
  if (!key) return finish(503, 'rejected', 'missing_key');
  try {
    const response = await fetch(handler, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + key,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'portfolio/' + reference
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL?.trim() || 'Portfolio Contact <onboarding@resend.dev>',
        to: [recipient],
        reply_to: email,
        subject: 'Portfolio inquiry ' + reference,
        text: [
          'Name: ' + name,
          'Email: ' + email,
          'Mobile number: ' + phone,
          'Reference: ' + reference,
          '', 'Message:', message
        ].join('\n')
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) return finish(502, 'rejected', response.status);
    const result = await response.json();
    if (!result || typeof result.id !== 'string' || !result.id.trim()) {
      return finish(502, 'unconfirmed', response.status);
    }
    return finish(200, 'accepted', response.status);
  } catch {
    return finish(502, 'unconfirmed', 0);
  }
}
