import { json } from '@sveltejs/kit';
import { validateDayTrip, type DayTrip } from '$lib/domain';
import { findMatches } from '$lib/server/matches';

export function POST({ request }) {
  return request.json().then((trip: DayTrip) => {
    const errors = validateDayTrip(trip);
    if (errors.length) return json({ errors }, { status: 400 });
    return json({ matches: findMatches(trip) });
  });
}
