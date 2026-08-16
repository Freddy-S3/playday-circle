import { json } from '@sveltejs/kit';
import { addMessage, getMessages } from '$lib/server/matches';
import { containsSensitiveDetails } from '$lib/domain';

export async function GET({ url }) {
  const matchId = url.searchParams.get('matchId');
  if (!matchId) return json({ error: 'A match is required.' }, { status: 400 });
  return json({ messages: getMessages(matchId) });
}

export async function POST({ request }) {
  const body = await request.json();
  if (!body.matchId || !body.body?.trim()) return json({ error: 'Write a message first.' }, { status: 400 });
  if (containsSensitiveDetails(body.body)) {
    return json(
      { error: 'Keep personal contact details and precise addresses out of the first conversation.' },
      { status: 422 }
    );
  }
  const message = { id: `msg-${Date.now()}`, sender: 'you' as const, body: body.body.trim() };
  return json({ messages: addMessage(body.matchId, message) });
}
