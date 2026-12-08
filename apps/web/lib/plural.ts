/**
 * Serbian plural form: 1 stavka, 2–4 stavke, 5+ stavki (11–14 take the "many" form). A language with only two
 * forms (English: item, items, items) passes the same word twice and gets the simple "1 or not 1" rule.
 */
export function pluralForm(n: number, forms: readonly [string, string, string]): string {
  if (forms[1] === forms[2]) return n === 1 ? forms[0] : forms[1];
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}
