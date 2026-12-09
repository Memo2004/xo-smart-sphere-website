// Egyptian mobile numbers: 010 / 011 / 012 / 015 followed by 8 digits.
// Accepts 01XXXXXXXXX, +201XXXXXXXXX, 00201XXXXXXXXX, 201XXXXXXXXX, with spaces, dashes,
// dots or brackets, and Arabic-Indic digits. Returns +201XXXXXXXXX or null.

const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";
const EXTENDED_ARABIC_INDIC = "۰۱۲۳۴۵۶۷۸۹";

function toWesternDigits(input: string): string {
  return input.replace(/[٠-٩۰-۹]/g, (d) => {
    const i = ARABIC_INDIC.indexOf(d);
    return String(i >= 0 ? i : EXTENDED_ARABIC_INDIC.indexOf(d));
  });
}

export function normalizeEgyptianMobile(input: string): string | null {
  const cleaned = toWesternDigits(input).trim().replace(/[\s\-().]/g, "");
  if (!/^\+?\d+$/.test(cleaned)) return null;

  let national: string;
  if (cleaned.startsWith("+20")) national = "0" + cleaned.slice(3);
  else if (cleaned.startsWith("0020")) national = "0" + cleaned.slice(4);
  else if (cleaned.startsWith("20") && cleaned.length === 12) national = "0" + cleaned.slice(2);
  else national = cleaned;

  if (!/^01[0125]\d{8}$/.test(national)) return null;
  return "+2" + national;
}
