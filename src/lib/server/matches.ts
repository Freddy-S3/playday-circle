import type { DayTrip, Match, Message } from '$lib/domain';
import { publicMatch } from '$lib/domain';

const sampleMatches: Match[] = [
  {
    id: 'match-1',
    parent: { firstName: 'Maya', approximateArea: 'North York' },
    childAgeRange: '6-8',
    destination: 'Riverdale Farm',
    date: '2026-08-22',
    timeWindow: 'Morning',
    note: 'We like a relaxed pace and usually pack a snack for the picnic tables.'
  },
  {
    id: 'match-2',
    parent: { firstName: 'Jordan', approximateArea: 'The Annex' },
    childAgeRange: '6-8',
    destination: 'Riverdale Farm',
    date: '2026-08-22',
    timeWindow: 'Morning',
    note: 'Looking for another family who enjoys animals, fresh air and a low-key visit.'
  },
  {
    id: 'match-3',
    parent: { firstName: 'Samira', approximateArea: 'East York' },
    childAgeRange: '9-12',
    destination: 'Ontario Science Centre',
    date: '2026-08-29',
    timeWindow: 'Afternoon',
    note: 'Interested in comparing exhibits and letting the kids choose the final stop.'
  }
];

const messages = new Map<string, Message[]>([
  [
    'match-1',
    [
      { id: 'msg-1', sender: 'other', body: 'Hi! We are also planning Riverdale Farm for Saturday morning.' },
      { id: 'msg-2', sender: 'you', body: 'Nice. We can compare a simple plan here first.' }
    ]
  ]
]);

export function findMatches(trip: DayTrip): Match[] {
  return sampleMatches
    .filter(
      (match) =>
        match.destination.toLowerCase() === trip.destination.toLowerCase() &&
        match.date === trip.date &&
        match.timeWindow === trip.timeWindow
    )
    .map(publicMatch);
}

export function getMessages(matchId: string): Message[] {
  return messages.get(matchId) ?? [];
}

export function addMessage(matchId: string, message: Message): Message[] {
  const current = messages.get(matchId) ?? [];
  const next = [...current, message];
  messages.set(matchId, next);
  return next;
}
