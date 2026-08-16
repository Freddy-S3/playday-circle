export type AgeRange = '3-5' | '6-8' | '9-12' | '13-15';

export type DayTrip = {
  destination: string;
  approximateArea: string;
  date: string;
  timeWindow: string;
  ageRange: AgeRange;
};

export type ChildContext = {
  ageRange: AgeRange;
};

export type ParentProfile = {
  id: string;
  firstName: string;
  approximateArea: string;
  children: ChildContext[];
};

export type Match = {
  id: string;
  parent: Pick<ParentProfile, 'firstName' | 'approximateArea'>;
  childAgeRange: AgeRange;
  destination: string;
  date: string;
  timeWindow: string;
  note: string;
};

export type Message = {
  id: string;
  sender: 'you' | 'other';
  body: string;
};

const forbiddenDetails = [
  /(?:\+?\d[\d ().-]{7,}\d)/i,
  /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/i,
  /\b(?:street|st\.?|avenue|ave\.?|road|rd\.?|unit|apt)\b/i,
  /\b(?:phone|cell|text me|call me|email me)\b/i
];

export function validateDayTrip(trip: DayTrip): string[] {
  const errors: string[] = [];
  if (!trip.destination.trim()) errors.push('Choose a day-trip destination.');
  if (!trip.approximateArea.trim()) errors.push('Choose an approximate area.');
  if (!trip.date) errors.push('Choose a date.');
  if (!trip.timeWindow) errors.push('Choose a daytime window.');
  if (!trip.ageRange) errors.push('Choose an age range.');
  return errors;
}

export function containsSensitiveDetails(body: string): boolean {
  return forbiddenDetails.some((pattern) => pattern.test(body));
}

export function publicMatch(match: Match): Match {
  return {
    ...match,
    parent: {
      firstName: match.parent.firstName,
      approximateArea: match.parent.approximateArea
    }
  };
}
