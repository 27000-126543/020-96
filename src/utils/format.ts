const pad = (n: number) => n.toString().padStart(2, "0");

export const formatDate = (dateStr: string | undefined | null): string => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const formatDateTime = (dateStr: string | undefined | null): string => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const formatPercent = (value: number, digits = 1): string => {
  if (!isFinite(value)) return "0%";
  return `${(value * 100).toFixed(digits)}%`;
};

export const formatRatio = (num: number, den: number, digits = 1): string => {
  if (den === 0) return "0%";
  return formatPercent(num / den, digits);
};

export const daysBetween = (a: string, b: string): number => {
  const da = new Date(a).getTime();
  const db = new Date(b).getTime();
  return Math.floor((db - da) / 86400000);
};

export const addDays = (dateStr: string, days: number): string => {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const todayISO = (): string => new Date().toISOString().slice(0, 10);

export const randomBetween = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

export const pickOne = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export const toFixed = (n: number, digits = 1): string => n.toFixed(digits);
