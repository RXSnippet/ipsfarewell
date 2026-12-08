const BLOCKED_WORDS = [
  'fuck',
  'fucking',
  'shit',
  'bitch',
  'asshole',
  'bastard',
  'dick',
  'cunt',
  'slut',
  'whore',
  'idiot',
  'stupid',
  'moron',
  'dumbass',
  'chutiya',
  'madarchod',
  'bhenchod',
  'harami',
  'kamina',
  'bc',
  'mc',
];

export function containsProfanity(text: string): boolean {
  const lower = text.toLowerCase();
  return BLOCKED_WORDS.some((word) => {
    const pattern = new RegExp(`\\b${word}\\b`, 'i');
    return pattern.test(lower);
  });
}
