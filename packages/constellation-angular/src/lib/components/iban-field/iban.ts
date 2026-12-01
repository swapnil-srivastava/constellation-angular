/** IBAN helpers (ISO 13616): normalize, group, validate and name the Dutch bank. */

/** IBAN lengths for the countries a Dutch bank customer is most likely to use. */
const IBAN_LENGTHS: Record<string, { length: number; name: string }> = {
  NL: { length: 18, name: 'A Dutch' },
  BE: { length: 16, name: 'A Belgian' },
  DE: { length: 22, name: 'A German' },
  FR: { length: 27, name: 'A French' },
  LU: { length: 20, name: 'A Luxembourg' },
  GB: { length: 22, name: 'A UK' },
  ES: { length: 24, name: 'A Spanish' },
  IT: { length: 27, name: 'An Italian' }
};

/** Bank codes (characters 5 to 8 of a Dutch IBAN). */
const DUTCH_BANKS: Record<string, string> = {
  ABNA: 'ABN AMRO',
  ASNB: 'ASN Bank',
  BUNQ: 'bunq',
  FVLB: 'Van Lanschot Kempen',
  INGB: 'ING',
  KNAB: 'Knab',
  NNBA: 'Nationale-Nederlanden',
  RABO: 'Rabobank',
  RBRB: 'RegioBank',
  SNSB: 'SNS',
  TRIO: 'Triodos Bank'
};

/** The stored form: no whitespace, upper case. */
export function normalizeIban(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, '').toUpperCase();
}

/** Display form: groups of 4, for example `NL91 ABNA 0417 1643 00`. */
export function formatIban(value: string | null | undefined): string {
  return normalizeIban(value).replace(/(.{4})(?=.)/g, '$1 ');
}

/** Returns an error message that says what to fix, or null when the IBAN is valid. */
export function validateIban(value: string | null | undefined): string | null {
  const iban = normalizeIban(value);
  if (!/^[A-Z0-9]*$/.test(iban)) return 'Use only letters and digits';
  if (!/^[A-Z]{2}[0-9]{2}/.test(iban)) return 'Start with the country code, for example NL';
  const country = IBAN_LENGTHS[iban.slice(0, 2)];
  if (country && iban.length !== country.length) return `${country.name} IBAN has ${country.length} characters`;
  if (!country && (iban.length < 15 || iban.length > 34)) return 'This IBAN has the wrong number of characters';
  if (mod97(iban) !== 1) return 'This IBAN has a typing error. Check the digits';
  return null;
}

/** The bank's name for a valid Dutch IBAN with a known bank code, else null. */
export function dutchBankName(value: string | null | undefined): string | null {
  const iban = normalizeIban(value);
  if (!iban.startsWith('NL') || validateIban(iban)) return null;
  return DUTCH_BANKS[iban.slice(4, 8)] ?? null;
}

function mod97(iban: string): number {
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let remainder = 0;
  for (const ch of rearranged) {
    const digits = ch >= 'A' ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of digits) remainder = (remainder * 10 + Number(d)) % 97;
  }
  return remainder;
}
