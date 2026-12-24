module.exports = async function handler(req, res) {
  function respond(status, state, reference) {
    return res.status(status).json(reference ? { state, reference } : { state });
  }

  if (req.method !== 'POST') {
    return respond(405, 'invalid');
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return respond(400, 'invalid');
  }

  if (!body || typeof body !== 'object' || body._honeypot) return respond(400, 'invalid');
  const read = key => typeof body[key] === 'string' ? body[key].trim() : '';
  const name = read('name'), email = read('email'), phone = read('phone');
  const message = read('message'), reference = read('reference');
  if (!name || name.length > 80 || /[\r\n]/.test(name + phone) || phone.length > 30 ||
      !message || message.length > 1200 || email.length > 160 ||
      !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || !/^GP-[A-F0-9]{10}$/.test(reference)) {
    return respond(400, 'invalid');
  }

  // Keep contact details out of logs. The subject and on-screen receipt share this reference.
  function finish(status, state, upstream) {
    console.info(JSON.stringify({ event: 'portfolio-contact', reference, state, upstream }));
    return respond(status, state, reference);
  }

  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_TO_EMAIL) {
    return finish(502, 'unconfirmed', 0);
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'Portfolio Contact <onboarding@resend.dev>',
        to: [process.env.CONTACT_TO_EMAIL],
        reply_to: email,
        subject: 'Portfolio inquiry ' + reference,
        text: [
          `Reference: ${reference}`,
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone: ${phone || 'Not provided'}`,
          '',
          'Message:',
          message
        ].join('\n')
      }),
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) return finish(502, 'rejected', response.status);
    const result = await response.json();
    if (result && result.id) {
      return finish(200, 'accepted', response.status);
    }
    return finish(502, 'unconfirmed', response.status);
  } catch {
    return finish(502, 'unconfirmed', 0);
  }
};
