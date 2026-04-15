const GROUP_ID_BY_TYPE = {
  // N=Perpetual Negotiator, R=Resilient Restarter, W=Weekday Warrior, C=Clean Slater
  N: '184756908325864636',
  R: '184756931193210759',
  W: '184756951802971922',
  C: '184756957495690634',
};

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

async function addToMailerLiteGroup({ apiKey, groupId, email, firstName }) {
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };

  // 1) Preferred approach: create/update subscriber and attach to group in one call
  // (This is the most compatible shape across MailerLite API revisions.)
  {
    const url = 'https://connect.mailerlite.com/api/subscribers';
    const resp = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        email,
        fields: { name: firstName },
        groups: [groupId],
      }),
    });
    if (resp.ok) return;
    const text = await resp.text().catch(() => '');
    const err = new Error(`MailerLite error ${resp.status}`);
    err.details = text;
    err.status = resp.status;
    throw err;
  }
}

module.exports = async (req, res) => {
  setCors(res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') return json(res, 405, { ok: false, error: 'Method not allowed' });

  const apiKey = process.env.MAILERLITE_API_KEY;
  if (!apiKey) return json(res, 500, { ok: false, error: 'Missing MAILERLITE_API_KEY' });

  let payload;
  try {
    payload = JSON.parse(await readBody(req) || '{}');
  } catch {
    return json(res, 400, { ok: false, error: 'Invalid JSON' });
  }

  const email = String(payload.email || '').trim().toLowerCase();
  const firstName = String(payload.firstName || '').trim();
  const resultType = String(payload.resultType || '').trim().toUpperCase();
  const groupId = GROUP_ID_BY_TYPE[resultType];

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(res, 400, { ok: false, error: 'Invalid email' });
  }
  if (!firstName) return json(res, 400, { ok: false, error: 'Missing firstName' });
  if (!groupId) return json(res, 400, { ok: false, error: 'Invalid resultType' });

  try {
    await addToMailerLiteGroup({ apiKey, groupId, email, firstName });
    return json(res, 200, { ok: true });
  } catch (e) {
    const debug = process.env.NODE_ENV === 'production' ? undefined : {
      status: e && e.status ? e.status : undefined,
      details: e && e.details ? String(e.details).slice(0, 2000) : undefined,
    };
    return json(res, 502, { ok: false, error: 'MailerLite request failed', debug });
  }
};

