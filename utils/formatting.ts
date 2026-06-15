export const formatKm = (value: number) => `${Math.round(value).toLocaleString()} km`;

export const formatCurrency = (value: number) =>
  `Rs. ${value.toLocaleString(undefined, {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

export const formatShortDate = (iso: string) =>
  new Intl.DateTimeFormat("en", { month: "short", day: "2-digit" }).format(new Date(iso));

export const monthYear = (iso: string) =>
  new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(new Date(iso)).toUpperCase();
