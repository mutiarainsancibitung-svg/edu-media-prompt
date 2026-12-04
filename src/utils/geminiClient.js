import { marked } from 'marked';

const MIM_AI_SETTINGS_KEY = 'mim_gemini_settings_v1';
export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

export function getAISettings() {
  try {
    let raw = sessionStorage.getItem(MIM_AI_SETTINGS_KEY);
    if (!raw) {
      const legacy = localStorage.getItem(MIM_AI_SETTINGS_KEY);
      if (legacy) {
        raw = legacy;
        try {
          sessionStorage.setItem(MIM_AI_SETTINGS_KEY, legacy);
          localStorage.removeItem(MIM_AI_SETTINGS_KEY);
        } catch {
          // ignore
        }
      }
    }
    const saved = JSON.parse(raw || '{}');
    return {
      apiKey: typeof saved.apiKey === 'string' ? saved.apiKey : '',
      model: typeof saved.model === 'string' && saved.model.trim() ? saved.model.trim() : DEFAULT_GEMINI_MODEL,
    };
  } catch {
    return { apiKey: '', model: DEFAULT_GEMINI_MODEL };
  }
}

export function saveAISettings(apiKey, model) {
  const cleanKey = String(apiKey || '').trim();
  const cleanModel = String(model || '').trim() || DEFAULT_GEMINI_MODEL;
  if (cleanKey) {
    sessionStorage.setItem(MIM_AI_SETTINGS_KEY, JSON.stringify({ apiKey: cleanKey, model: cleanModel }));
  } else {
    sessionStorage.removeItem(MIM_AI_SETTINGS_KEY);
  }
  try {
    localStorage.removeItem(MIM_AI_SETTINGS_KEY);
  } catch {
    // ignore
  }
  return { apiKey: cleanKey, model: cleanModel };
}

export async function testGeminiConnection(apiKey, model) {
  const cleanKey = String(apiKey || '').trim();
  const cleanModel = String(model || '').trim() || DEFAULT_GEMINI_MODEL;
  if (!cleanKey) throw new Error('Masukkan Gemini API key terlebih dahulu.');
  if (!cleanModel) throw new Error('Masukkan nama model Gemini yang valid.');

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  const startedAt = performance.now();

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: { 'x-goog-api-key': cleanKey },
      cache: 'no-store',
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = data?.error?.message || '';
      let friendly = `Gemini menolak permintaan (HTTP ${response.status}).`;
      if (response.status === 400) friendly = 'Permintaan tidak valid. Periksa format API key dan nama model.';
      else if (response.status === 401 || response.status === 403)
        friendly = 'API key ditolak atau tidak memiliki izin untuk model ini.';
      else if (response.status === 404) friendly = `Model "${cleanModel}" tidak ditemukan.`;
      else if (response.status === 429) friendly = 'Permintaan dibatasi atau kuota API sedang tercapai.';
      throw new Error(detail ? `${friendly} Detail: ${detail}` : friendly);
    }

    const supported = Array.isArray(data.supportedGenerationMethods) ? data.supportedGenerationMethods : null;
    if (supported && !supported.includes('generateContent')) {
      throw new Error(`Model "${cleanModel}" ditemukan, tetapi tidak mendukung generateContent.`);
    }

    const elapsedSec = ((performance.now() - startedAt) / 1000).toFixed(1);
    return {
      displayName: data.displayName || cleanModel,
      elapsedSec,
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error('Tes koneksi melewati batas 10 detik. Periksa koneksi internet atau coba lagi.');
    }
    if (err instanceof TypeError) {
      throw new Error('Tidak dapat menghubungi Gemini. Periksa koneksi internet atau ekstensi pemblokir browser.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function readGeminiStream(response, onUpdate) {
  const reader = response.body?.getReader ? response.body.getReader() : null;
  if (!reader) {
    const data = await response.json();
    return (data?.candidates?.[0]?.content?.parts || [])
      .map((part) => (typeof part?.text === 'string' ? part.text : ''))
      .filter(Boolean)
      .join('');
  }

  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  const processEvent = (eventText) => {
    const dataLines = eventText
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trimStart());
    if (!dataLines.length) return;
    const rawData = dataLines.join('\n').trim();
    if (!rawData || rawData === '[DONE]') return;

    let eventData;
    try {
      eventData = JSON.parse(rawData);
    } catch {
      throw new Error('Respons streaming Gemini tidak dapat dibaca. Coba ulangi permintaan.');
    }
    if (eventData?.error) {
      throw new Error(eventData.error.message || 'Gemini mengalami kesalahan saat mengirim hasil.');
    }
    const chunkText = (eventData?.candidates?.[0]?.content?.parts || [])
      .map((part) => (typeof part?.text === 'string' ? part.text : ''))
      .filter(Boolean)
      .join('');
    if (chunkText) {
      fullText += chunkText;
      onUpdate?.(fullText);
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
      let separator;
      while ((separator = /\r?\n\r?\n/.exec(buffer)) !== null) {
        const eventText = buffer.slice(0, separator.index);
        buffer = buffer.slice(separator.index + separator[0].length);
        processEvent(eventText);
      }
      if (done) break;
    }
    if (buffer.trim()) processEvent(buffer);
  } finally {
    reader.releaseLock?.();
  }

  return fullText;
}

export async function requestGeminiText(payload, options = {}) {
  const settings = getAISettings();
  if (!settings.apiKey) {
    const err = new Error('API key Gemini belum diatur. Masukkan API key melalui Pengaturan AI.');
    err.needsKey = true;
    throw err;
  }

  const requestPayload = { ...payload };
  const generationConfig = { ...(payload.generationConfig || {}) };
  if (Number.isFinite(options.maxOutputTokens) && options.maxOutputTokens > 0) {
    generationConfig.maxOutputTokens = Math.floor(options.maxOutputTokens);
  }
  if (Number.isFinite(options.temperature)) {
    generationConfig.temperature = options.temperature;
  }
  if (Object.keys(generationConfig).length) {
    requestPayload.generationConfig = generationConfig;
  }

  const doFetch = (stream) => {
    const action = stream ? 'streamGenerateContent?alt=sse' : 'generateContent';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(settings.model)}:${action}`;
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': settings.apiKey },
      body: JSON.stringify(requestPayload),
      cache: 'no-store',
      ...(options.signal ? { signal: options.signal } : {}),
    });
  };

  let response = await doFetch(true);
  if (!response.ok && [404, 405].includes(response.status)) {
    response = await doFetch(false);
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const detail = data?.error?.message || '';
    let message = `Gemini API merespons HTTP ${response.status}.`;
    if (response.status === 400) message = 'Permintaan tidak valid. Periksa prompt, nama model, dan pengaturan API.';
    else if (response.status === 401 || response.status === 403)
      message = 'API key ditolak atau tidak memiliki izin untuk model ini.';
    else if (response.status === 404) message = 'Model tidak ditemukan. Periksa nama model di Pengaturan AI.';
    else if (response.status === 429) message = 'Kuota atau batas laju Gemini API tercapai. Tunggu sebentar.';
    else if ([500, 502, 503, 504].includes(response.status))
      message = 'Layanan Gemini sedang mengalami gangguan sementara.';
    throw new Error(detail ? `${message} Detail: ${detail}` : message);
  }

  const contentType = (response.headers?.get('content-type') || '').toLowerCase();
  if (contentType.includes('text/event-stream') && response.body) {
    const resultText = await readGeminiStream(response, options.onUpdate);
    if (resultText.trim()) return resultText;
    throw new Error('Gemini merespons tanpa teks.');
  }

  const data = await response.json().catch(() => ({}));
  if (data?.error) throw new Error(data.error.message || 'Gemini gagal memproses permintaan.');
  const resultText = (data?.candidates?.[0]?.content?.parts || [])
    .map((part) => (typeof part?.text === 'string' ? part.text : ''))
    .filter(Boolean)
    .join('');
  if (!resultText.trim()) {
    const blockReason = data?.promptFeedback?.blockReason;
    throw new Error(blockReason ? `Permintaan tidak dapat diproses: ${blockReason}.` : 'Gemini tidak menghasilkan teks.');
  }
  options.onUpdate?.(resultText);
  return resultText;
}

export function extractCompleteJsonStrings(text) {
  const results = [];
  const matches = String(text || '').match(/"(?:\\.|[^"\\])*"/g) || [];
  for (const match of matches) {
    try {
      const value = JSON.parse(match);
      if (typeof value === 'string' && value.trim()) results.push(value.trim());
    } catch {
      // ignore incomplete JSON string
    }
  }
  return [...new Set(results)];
}

export function extractHtmlFromMarkdown(markdownText) {
  const src = String(markdownText || '');
  const htmlMatch = src.match(/```(?:html)\s*([\s\S]*?)```/i);
  if (htmlMatch && htmlMatch[1]) return htmlMatch[1].trim();

  const genericRegex = /```\s*([\s\S]*?)```/gi;
  let m;
  while ((m = genericRegex.exec(src)) !== null) {
    if (m[1].includes('<html') || m[1].includes('<!DOCTYPE')) {
      return m[1].trim();
    }
  }
  return '';
}

export function sanitizeGeneratedMarkdownHtml(markdownText) {
  const html = marked.parse(String(markdownText ?? ''));
  const parser = new DOMParser();
  const doc = parser.parseFromString(String(html || ''), 'text/html');
  doc.querySelectorAll('script, iframe, object, embed, form, base, meta, link, portal').forEach((el) => el.remove());
  doc.body.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const value = String(attr.value || '').trim();
      if (name.startsWith('on') || name === 'srcdoc' || name === 'formaction') el.removeAttribute(attr.name);
      if (['href', 'src', 'xlink:href', 'action'].includes(name) && /^(javascript|vbscript|data):/i.test(value)) {
        el.removeAttribute(attr.name);
      }
      if (name === 'style' && /url\s*\(\s*['"]?\s*(javascript|data):/i.test(value)) {
        el.removeAttribute(attr.name);
      }
    });
  });
  return doc.body.innerHTML;
}
