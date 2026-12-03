export const DAY = 86_400_000;

export const formatGroup = (g?: string | null) =>
  g ? g.replace("_POS", "+").replace("_NEG", "-") : "";

export const progressOf = (raised: number, target: number) =>
  target > 0 ? Math.min(100, Math.round((raised / target) * 100)) : 0;

export const monthKey = (iso: string | Date) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}`;
};

export const lastMonths = (count = 6) => {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1);
    return {
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleString("en-US", { month: "short" }),
    };
  });
};

export const bucketByMonth = <T>(
  items: T[],
  getDate: (item: T) => string,
  getValue: (item: T) => number = () => 1,
  count = 6,
) => {
  const totals = new Map<string, number>();
  items.forEach((item) => {
    const key = monthKey(getDate(item));
    totals.set(key, (totals.get(key) ?? 0) + getValue(item));
  });
  return lastMonths(count).map(({ key, label }) => ({
    month: label,
    value: totals.get(key) ?? 0,
  }));
};

export const countBy = <T>(
  items: T[],
  pick: (item: T) => string | null | undefined,
) => {
  const map: Record<string, number> = {};
  items.forEach((item) => {
    const key = pick(item);
    if (key) map[key] = (map[key] ?? 0) + 1;
  });
  return Object.entries(map).map(([name, value]) => ({ name, value }));
};

export const sortByDateDesc = <T>(items: T[], pick: (item: T) => string) =>
  [...items].sort((a, b) => +new Date(pick(b)) - +new Date(pick(a)));
