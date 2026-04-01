export function formatKrw(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—";
  }
  try {
    return `${new Intl.NumberFormat("ru-RU").format(Number(value))} ₩`;
  } catch {
    return `${Number(value)} ₩`;
  }
}

export function formatKm(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—";
  }
  try {
    return `${new Intl.NumberFormat("ru-RU").format(Math.round(Number(value)))} км`;
  } catch {
    return `${value} км`;
  }
}

export function formatYear(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—";
  }
  return String(Math.trunc(Number(value)));
}
