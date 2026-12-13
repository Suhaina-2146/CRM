const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrPreciseFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatInr(amount: number, showDecimals = false): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return showDecimals ? inrPreciseFormatter.format(safe) : inrFormatter.format(safe);
}

export function formatCompactInr(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '-' : '';
  if (abs >= 1_00_00_000) {
    return `${sign}₹${(abs / 1_00_00_000).toFixed(2)} Cr`;
  }
  if (abs >= 1_00_000) {
    return `${sign}₹${(abs / 1_00_000).toFixed(2)} L`;
  }
  if (abs >= 1_000) {
    return `${sign}₹${(abs / 1_000).toFixed(1)}K`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function computeLineItemTotals(
  quantity: number,
  unitPrice: number,
  discountPercent: number,
  taxPercent: number,
): {
  lineSubtotal: number;
  lineDiscount: number;
  lineTax: number;
  lineTotal: number;
} {
  const lineSubtotal = roundMoney(quantity * unitPrice);
  const lineDiscount = roundMoney((lineSubtotal * Math.max(0, Math.min(100, discountPercent))) / 100);
  const taxable = roundMoney(lineSubtotal - lineDiscount);
  const lineTax = roundMoney((taxable * Math.max(0, taxPercent)) / 100);
  const lineTotal = roundMoney(taxable + lineTax);
  return { lineSubtotal, lineDiscount, lineTax, lineTotal };
}
