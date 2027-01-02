export function formatTSh(amount: number): string {
  return `TSh ${Math.round(amount).toLocaleString('en-US')}`
}

export function formatCompactTSh(amount: number): string {
  if (amount >= 1_000_000) return `TSh ${(amount / 1_000_000).toFixed(1)}M`
  if (amount >= 1_000) return `TSh ${Math.round(amount / 1_000)}k`
  return `TSh ${amount}`
}
