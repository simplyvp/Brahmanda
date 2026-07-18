import type { APIRoute } from 'astro';
import { KRISHNA_SYSTEM_PROMPT } from '../../lib/krishna-prompt';

/** The one server-rendered route on the site — everything else is static. */
export const prerender = false;

const MAX_TURNS = 16; // conversation window sent to the model
const MAX_CHARS = 2000; // per-message cap

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

export const POST: APIRoute = async ({ request }) => {
  const key = import.meta.env.DEEPSEEK_API_KEY;
  if (!key) {
    return json(503, {
      error: 'The conversation is not open yet — this deployment has no model key configured.',
    });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json(400, { error: 'Malformed request body.' });
  }

  const raw = (payload as { messages?: unknown })?.messages;
  if (!Array.isArray(raw) || raw.length === 0) {
    return json(400, { error: 'messages[] required.' });
  }

  const messages = raw
    .filter(
      (m): m is { role: string; content: string } =>
        !!m &&
        typeof (m as { content?: unknown }).content === 'string' &&
        ((m as { role?: unknown }).role === 'user' || (m as { role?: unknown }).role === 'assistant'),
    )
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    return json(400, { error: 'The last message must be from the seeker.' });
  }

  const base = import.meta.env.DEEPSEEK_API_BASE ?? 'https://api.deepseek.com';
  const model = import.meta.env.DEEPSEEK_MODEL ?? 'deepseek-chat';

  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.6, // warmth without improvisation — verse numbers must not drift
        max_tokens: 800,
        messages: [{ role: 'system', content: KRISHNA_SYSTEM_PROMPT }, ...messages],
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error('gita-chat upstream error', res.status, detail.slice(0, 400));
      if (res.status === 402) {
        // key valid, account unfunded — say so plainly instead of a vague failure
        return json(503, { error: 'The conversation is not open yet — the model account awaits funding.' });
      }
      return json(502, { error: 'The charioteer could not be reached. Try again in a moment.' });
    }

    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) return json(502, { error: 'An empty reply came back. Try again.' });

    return json(200, { reply });
  } catch (err) {
    console.error('gita-chat fetch failed', err);
    return json(502, { error: 'The charioteer could not be reached. Try again in a moment.' });
  }
};
