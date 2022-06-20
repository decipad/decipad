function randomNumber(max = 100000) {
  return Math.round(Math.random() * max);
}

export function randomEmail(): string {
  return `${randomNumber()}-${Date.now()}@decipadusers.test`;
}
