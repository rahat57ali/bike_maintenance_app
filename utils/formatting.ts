export const formatKm = (value: number) => `${Math.round(value).toLocaleString()} km`;

export const formatCurrency = (value: number) =>
  `Rs. ${value.toLocaleString(undefined, {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

export const formatShortDate = (iso: string) =>
  new Intl.DateTimeFormat("en", { month: "short", day: "2-digit" }).format(new Date(`${iso}T00:00:00`));

export const formatDisplayDate = (iso: string) =>
  new Intl.DateTimeFormat("en", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(`${iso}T00:00:00`));

export const monthYear = (iso: string) =>
  new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(new Date(`${iso}T00:00:00`)).toUpperCase();
