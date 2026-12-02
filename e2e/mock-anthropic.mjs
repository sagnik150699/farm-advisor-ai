// A stand-in for the Claude API, used only by the end-to-end tests. The site
// is started in "e2e" mode pointing at this server, so a test run never
// reaches Anthropic and never spends money.
//
// It answers each flow with a fixed reply, chosen from the shape the flow asks
// for, and remembers what it was sent so tests can check the requests.
//
// Text in the request can steer it:
//   E2E-EXPENSIVE  report a huge token count (drives the monthly budget test)
//   E2E-REFUSAL    answer with a safety refusal
//   E2E-ERROR      answer with HTTP 500
// The last two apply to the advice and photo calls only; the small lookups
// (weather, prices, soil, place) still answer, so a test can fail one feature.
import { createServer } from 'node:http';

const PORT = Number(process.env.MOCK_ANTHROPIC_PORT ?? 9134);
const EXPECTED_KEY = 'e2e-not-a-real-key';

const CANNED = {
  cropRecommendations: {
    introduction: 'E2E introduction for this farm.',
    cropRecommendations: [
      { crop: 'Sunflower', reason: 'Handles dry spells well.' },
      { crop: 'Field bean', reason: 'Fixes nitrogen in the soil.' },
      { crop: 'Durum wheat', reason: 'Suits black soil and dry summers.' },
    ],
    disclaimer: 'E2E disclaimer: consult a local expert.',
  },
  diagnosis: {
    diagnosis: 'E2E diagnosis: early blight on a tomato leaf.',
    organicRemedies: 'E2E organic remedy: spray neem oil weekly.',
    inorganicRemedies: 'E2E inorganic remedy: apply a copper fungicide.',
    suggestedOrganicProducts: [{ name: 'Neem Oil Concentrate', dataAiHint: 'neem oil' }],
    suggestedInorganicProducts: [{ name: 'Copper Fungicide', dataAiHint: 'fungicide bottle' }],
    disclaimer: 'E2E diagnosis disclaimer.',
  },
  recommendation: {
    recommendation: 'E2E soil plan: grow wheat, then field beans.',
    disclaimer: 'E2E soil disclaimer.',
  },
  weatherPatterns: { location: 'Lyon, Rhône', weatherPatterns: 'Mild Winter' },
  temperature: {
    temperature: '24°C',
    humidity: '55%',
    wind: '12 km/h NW',
    forecast: 'Seasonal estimate: dry and mild.',
  },
  prices: {
    prices: [
      { crop: 'Onion', market: 'Rungis', price: '≈ €0.90/kg' },
      { crop: 'Tomato', market: 'Rungis', price: '≈ €1.60/kg' },
      { crop: 'Wheat', market: 'Rungis', price: '≈ €210/t' },
      { crop: 'Soybean', market: 'Rungis', price: '≈ €420/t' },
      { crop: 'Maize', market: 'Rungis', price: '≈ €35/t' },
    ],
  },
  soilType: { soilType: 'Black' },
};

const FOLLOW_UP_ANSWER = 'E2E follow-up answer: water twice a week.';

/** @type {Array<Record<string, unknown>>} */
let requests = [];

function readBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    request.on('data', (chunk) => chunks.push(chunk));
    request.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    request.on('error', reject);
  });
}

function send(response, status, body) {
  const text = JSON.stringify(body);
  response.writeHead(status, {
    'content-type': 'application/json',
    'content-length': Buffer.byteLength(text),
    'request-id': 'req_e2e',
  });
  response.end(text);
}

function userBlocks(body) {
  const content = body?.messages?.at(-1)?.content;
  if (typeof content === 'string') return [{ type: 'text', text: content }];
  return Array.isArray(content) ? content : [];
}

/** The SDK sends the key as a bearer token; older versions used x-api-key. */
function credential(request) {
  const bearer = String(request.headers.authorization ?? '').replace(/^Bearer\s+/i, '');
  return bearer || String(request.headers['x-api-key'] ?? '');
}

function summarize(path, request, body) {
  const blocks = userBlocks(body);
  return {
    path,
    keyOk: credential(request) === EXPECTED_KEY,
    // Shape of the credential only (never the value), to explain a mismatch.
    keyShape: `${credential(request).slice(0, 4)}...(${credential(request).length})`,
    beta: request.headers['anthropic-beta'] ?? null,
    model: body?.model ?? null,
    maxTokens: body?.max_tokens ?? null,
    effort: body?.output_config?.effort ?? null,
    thinking: body?.thinking?.type ?? null,
    fallbacks: body?.fallbacks ?? null,
    structured: Boolean(body?.output_config?.format),
    blockTypes: blocks.map((block) => block.type),
    mediaTypes: blocks.map((block) => block.source?.media_type).filter(Boolean),
    system: typeof body?.system === 'string' ? body.system.slice(0, 4000) : null,
    text: blocks
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n')
      .slice(0, 400),
  };
}

function reply(body) {
  const text = userBlocks(body)
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n');

  const isLookup = body?.model === 'claude-haiku-5-5';

  if (!isLookup && text.includes('E2E-ERROR')) {
    return { status: 500, body: { type: 'error', error: { type: 'api_error', message: 'e2e failure' } } };
  }

  const usage = {
    input_tokens: 500,
    output_tokens: text.includes('E2E-EXPENSIVE') ? 1_000_000 : 300,
    cache_creation_input_tokens: 0,
    cache_read_input_tokens: 0,
  };
  const message = {
    id: 'msg_e2e',
    type: 'message',
    role: 'assistant',
    model: body.model,
    stop_sequence: null,
    usage,
  };

  if (!isLookup && text.includes('E2E-REFUSAL')) {
    return {
      status: 200,
      body: {
        ...message,
        content: [],
        stop_reason: 'refusal',
        stop_details: { type: 'refusal', category: 'general_harms', explanation: 'e2e' },
      },
    };
  }

  const properties = body?.output_config?.format?.schema?.properties;
  let output = FOLLOW_UP_ANSWER;
  if (properties) {
    const key = Object.keys(CANNED).find((name) => name in properties);
    // Like the real API, answer with the fields the request asked for and no others.
    output = JSON.stringify(
      Object.fromEntries(Object.entries(key ? CANNED[key] : {}).filter(([name]) => name in properties))
    );
  }
  return {
    status: 200,
    body: { ...message, content: [{ type: 'text', text: output }], stop_reason: 'end_turn' },
  };
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', `http://127.0.0.1:${PORT}`);

  // Only this machine talks to the stand-in. A web page that points some other
  // name at 127.0.0.1 is turned away.
  const host = (request.headers.host ?? '').toLowerCase();
  if (host !== `127.0.0.1:${PORT}` && host !== `localhost:${PORT}`) {
    return send(response, 403, { error: 'forbidden' });
  }

  if (url.pathname === '/__health') return send(response, 200, { ok: true });
  if (url.pathname === '/__requests') return send(response, 200, requests);
  if (url.pathname === '/__reset') {
    requests = [];
    return send(response, 200, { ok: true });
  }

  if (request.method !== 'POST') return send(response, 404, { error: 'not found' });

  let body;
  try {
    body = JSON.parse(await readBody(request));
  } catch {
    return send(response, 400, { type: 'error', error: { type: 'invalid_request_error', message: 'bad json' } });
  }

  if (url.pathname === '/v1/messages/count_tokens') {
    requests.push(summarize('count_tokens', request, body));
    // A very large document stands in for a report with far too many pages.
    const oversized = userBlocks(body).some(
      (block) => block.type === 'document' && (block.source?.data?.length ?? 0) > 1_000_000
    );
    return send(response, 200, { input_tokens: oversized ? 90_000 : 1_500 });
  }

  if (url.pathname === '/v1/messages') {
    requests.push(summarize('messages', request, body));
    const { status, body: payload } = reply(body);
    return send(response, status, payload);
  }

  return send(response, 404, { error: 'not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Mock Claude API listening on http://127.0.0.1:${PORT}`);
});
