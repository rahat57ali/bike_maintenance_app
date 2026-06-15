export interface OdometerEntry {
  odometerKm: number;
  loggedAt: string;
}

export function computeAvgDailyKm(entries: OdometerEntry[]): number {
  if (entries.length < 2) return 0;
  const sorted = [...entries].sort(
    (a, b) => new Date(a.loggedAt).getTime() - new Date(b.loggedAt).getTime()
  );
  const days = Math.max(
    (new Date(sorted.at(-1)!.loggedAt).getTime() - new Date(sorted[0].loggedAt).getTime()) /
      86_400_000,
    1
  );
  return Math.max((sorted.at(-1)!.odometerKm - sorted[0].odometerKm) / days, 0);
}

export function getDaysUntilOilChange(
  lastOilKm: number,
  intervalKm: number,
  avgDailyKm: number,
  currentKm: number
): number {
  if (avgDailyKm <= 0) return 0;
  return Math.max(Math.ceil((lastOilKm + intervalKm - currentKm) / avgDailyKm), 0);
}

export function getMaintenanceScore(lastOilKm: number, intervalKm: number, currentKm: number): number {
  return Math.max(0, Math.min(100, ((intervalKm - (currentKm - lastOilKm)) / intervalKm) * 100));
}
