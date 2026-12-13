export const activityStatuses = {
  NOT_VISITED: "Belum dikunjungi",
  VISITED: "Sudah dikunjungi",
} as const;

export type ActivityStatus = keyof typeof activityStatuses;

export const activityDateFormat = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeZone: "Asia/Jakarta",
});

export function isActivityStatus(value: unknown): value is ActivityStatus {
  return typeof value === "string" && Object.hasOwn(activityStatuses, value);
}

export function isVisitDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
