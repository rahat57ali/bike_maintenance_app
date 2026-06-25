export const formatKm = (value: number) => `${Math.round(value).toLocaleString()} km`;

export const formatCurrency = (value: number) =>
  `Rs. ${value.toLocaleString(undefined, {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

export const formatShortDate = (iso: string) =>
  new Intl.DateTimeFormat("en", { month: "short", day: "2-digit" }).format(toLocalDate(iso));

export const formatDisplayDate = (iso: string) =>
  new Intl.DateTimeFormat("en", { day: "2-digit", month: "short", year: "numeric" }).format(toLocalDate(iso));

export const monthYear = (iso: string) =>
  new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(toLocalDate(iso)).toUpperCase();

function toLocalDate(iso?: string) {
  const fallback = new Date();
  if (!iso) return fallback;
  const parsed = new Date(`${iso}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}
