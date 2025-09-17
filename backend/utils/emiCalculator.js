export function calcEMI({ principal, annualRate, tenureMonths }) {
  const r = (annualRate / 12) / 100;
  const n = tenureMonths;
  if (r === 0) return principal / n;
  return principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
}
