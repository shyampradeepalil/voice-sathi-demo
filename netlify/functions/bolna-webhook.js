let latest = null;

const firstValue = (...values) => values.find((value) => value !== undefined && value !== null && value !== '');
function parseJson(value) { if (typeof value !== 'string') return value || {}; try { return JSON.parse(value); } catch { return {}; } }
function unwrap(value) { return value && typeof value === 'object' && 'subjective' in value ? value.subjective : value; }

function normalize(payload) {
  const root = parseJson(payload.extracted_data);
  const extracted = root.Wellbeing || root.wellbeing || root;
  const summary = firstValue(payload.summary, payload.call_summary, root.General?.['Call Summary'], '');
  const transcript = payload.transcript || '';
  const status = firstValue(unwrap(extracted.overall_status || extracted['Overall Status']), payload.overall_status, /urgent|danger|fell|cannot get up|very ill/i.test(`${summary} ${transcript}`) ? 'urgent' : 'stable');
  return {
    execution_id: firstValue(payload.id, payload.execution_id, 'unknown'),
    created_at: firstValue(payload.created_at, payload.initiated_at, new Date().toISOString()),
    mood: unwrap(firstValue(extracted.mood, extracted.Mood, payload.mood, 'not classified')),
    emotional_intensity: unwrap(firstValue(extracted.emotional_intensity, extracted['Emotional Intensity'], payload.emotional_intensity, 'not classified')),
    loneliness_detected: unwrap(firstValue(extracted.loneliness_detected, extracted['Loneliness Detected'], payload.loneliness_detected, false)),
    main_concerns: [].concat(unwrap(firstValue(extracted.main_concerns, extracted['Main Concerns'], payload.main_concerns, [])) || []).filter(Boolean),
    requested_family_action: unwrap(firstValue(extracted.requested_family_action, extracted['Requested Family Action'], payload.requested_family_action, 'None recorded')),
    overall_status: unwrap(status),
    summary: summary || 'No summary was provided.'
  };
}

export default async (request) => {
  if (request.method === 'POST') {
    latest = normalize(await request.json());
    return new Response(JSON.stringify({ received: true, wellbeing: latest }), { headers: { 'content-type': 'application/json' } });
  }
  if (request.method === 'GET') {
    return new Response(JSON.stringify({ latest }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  }
  return new Response(JSON.stringify({ error: 'Use GET or POST' }), { status: 405, headers: { 'content-type': 'application/json' } });
};
