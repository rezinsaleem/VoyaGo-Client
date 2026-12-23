/** "Kochi, Kerala, India" → { name: "Kochi", area: "Kerala, India" }. */
export function splitPlace(address = ''): { name: string; area: string } {
  const [name = '', ...rest] = address.split(',').map((s) => s.trim());
  return { name, area: rest.join(', ') };
}

/** How far a stop is from a place, in words: "at your start" under 1 km, else "12 km from your start". */
export function distanceFrom(km: number, place: string): string {
  const rounded = Math.round(km);
  return rounded < 1 ? `at ${place}` : `${rounded} km from ${place}`;
}
