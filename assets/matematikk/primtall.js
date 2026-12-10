export function isPrime(n) {
  if (n < 2 || !Number.isSafeInteger(n)) return false;
  if (n % 2 === 0) return n === 2;
  for (let divisor = 3; divisor * divisor <= n; divisor += 2) {
    if (n % divisor === 0) return false;
  }
  return true;
}

export function nextPrime(n) {
  let candidate = n + 1;
  while (!isPrime(candidate)) candidate++;
  return candidate;
}
