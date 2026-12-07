export function pickRandom<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
