/** "Kochi, Kerala, India" → { name: "Kochi", area: "Kerala, India" }. */
export function splitPlace(address = ''): { name: string; area: string } {
  const [name = '', ...rest] = address.split(',').map((s) => s.trim());
  return { name, area: rest.join(', ') };
}
