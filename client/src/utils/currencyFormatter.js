export function formatCurrency(
  amount,
  { minimumFractionDigits = 0, maximumFractionDigits = 2 } = {},
) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    return '—';
  }

  const normalized = Math.abs(amount) < 1e-9 ? 0 : amount;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(normalized);
}

export function formatNumber(value, { minimumFractionDigits = 0, maximumFractionDigits = 2 } = {}) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '—';
  }

  const normalized = Math.abs(value) < 1e-9 ? 0 : value;
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(normalized);
}

export function formatPercentage(value, maximumFractionDigits = 2) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '—';
  }

  const normalized = Math.abs(value) < 1e-9 ? 0 : value;
  return `${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits,
  }).format(normalized)}%`;
}
