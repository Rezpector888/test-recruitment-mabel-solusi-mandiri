export const entitySegments = ["B2G", "B2B"] as const;

export function isEntitySegment(value: unknown): value is (typeof entitySegments)[number] {
  return entitySegments.some((segment) => segment === value);
}
