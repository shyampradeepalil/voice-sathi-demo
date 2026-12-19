const languageCodes = new Set(['en', 'kn', 'hi', 'ta', 'te', 'ml', 'mr', 'bn', 'gu', 'pa', 'od', 'as', 'ur']);

export default async (request) => {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Use POST' }), { status: 405, headers: { 'content-type': 'application/json' } });
  }
  if (!process.env.BOLNA_API_KEY) {
    return new Response(JSON.stringify({ error: 'Bolna web-call setup is not configured yet. Add BOLNA_API_KEY in Netlify environment variables.' }), { status: 503, headers: { 'content-type': 'application/json' } });
  }
  const body = await request.json().catch(() => ({}));
  const language = body.language || body.user_data?.agent_language || 'en';
  if (!languageCodes.has(language)) return new Response(JSON.stringify({ error: 'Unsupported call language' }), { status: 400, headers: { 'content-type': 'application/json' } });
  const response = await fetch('https://api.bolna.ai/web-call/session', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.BOLNA_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ agent_id: process.env.BOLNA_AGENT_ID || '63d9930d-1ee8-432d-bfdb-b9ba66926ec0', user_data: body.user_data || {}, agent_data: { language } })
  });
  return new Response(await response.text(), { status: response.status, headers: { 'content-type': response.headers.get('content-type') || 'application/json' } });
};
