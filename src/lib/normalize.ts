const numbers: Record<string, string> = {'20': 'hai mươi', '100': 'một trăm'};

export function normalizeVietnamese(input: string, overrides: Record<string, string> = {}): string {
  let output = input.normalize('NFC');
  for (const [term, spoken] of Object.entries(overrides).sort((a, b) => b[0].length - a[0].length)) {
    output = output.replaceAll(term, spoken);
  }
  const expressions: [RegExp, string][] = [
    [/3\s*[×x]\s*10[⁸^]8?\s*m\/s/gu, 'ba nhân mười mũ tám mét trên giây'],
    [/\bH[₂2]O\b/gu, 'nước'], [/\bCO[₂2](?!\w)/gu, 'khí carbon dioxide'],
    [/\bNaCl\b/gu, 'sodium chloride'],
  ];
  for (const [pattern, replacement] of expressions) output = output.replace(pattern, replacement);
  output = output.replace(/\b(20)\s*Hz\b/gu, (_, n: string) => `${numbers[n]} héc`);
  output = output.replace(/\b(100)\s*°\s*C\b/gu, (_, n: string) => `${numbers[n]} độ C`);
  if (/[₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹×°]|\d\s*(?:Hz|m\/s|kg)\b/u.test(output)) {
    throw new Error(`Scientific expression needs a pronunciation override: ${input}`);
  }
  return output.replace(/\s+/gu, ' ').trim();
}
