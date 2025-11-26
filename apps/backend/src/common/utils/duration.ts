export function parseDurationToMs(input: string): number {
  const normalized = input.trim().toLowerCase();
  const match = /^(\d+)([smhdw])?$/.exec(normalized);
  if (!match) {
    throw new Error(`Unsupported duration format: ${input}`);
  }

  const value = parseInt(match[1], 10);
  const unit = match[2] ?? 's';

  switch (unit) {
    case 's':
      return value * 1000;
    case 'm':
      return value * 60 * 1000;
    case 'h':
      return value * 60 * 60 * 1000;
    case 'd':
      return value * 24 * 60 * 60 * 1000;
    case 'w':
      return value * 7 * 24 * 60 * 60 * 1000;
    default:
      throw new Error(`Unsupported duration unit: ${unit}`);
  }
}

