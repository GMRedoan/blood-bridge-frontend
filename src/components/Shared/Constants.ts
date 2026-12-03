export const PALETTE = [
  "var(--primary)",
  "#f59e0b",
  "#10b981",
  "#6366f1",
  "#06b6d4",
];

export const URGENCY_COLORS: Record<string, string> = {
  critical: "var(--destructive)",
  urgent: "#f59e0b",
  normal: "var(--primary)",
};

export const STATUS_COLORS: Record<string, string> = {
  PENDING: "#f59e0b",
  VERIFIED: "#10b981",
  APPROVED: "#10b981",
  ACTIVE: "#10b981",
  SUCCEEDED: "#10b981",
  FULFILLED: "#06b6d4",
  COMPLETED: "#06b6d4",
  REJECTED: "var(--destructive)",
  CANCELLED: "var(--destructive)",
  BANNED: "var(--destructive)",
};

export const colorOfStatus = (s: string) =>
  STATUS_COLORS[s.toUpperCase()] ?? "var(--muted-foreground)";

export const colorOfUrgency = (u: string) =>
  URGENCY_COLORS[u.toLowerCase()] ?? "var(--muted-foreground)";

export const tooltipStyle = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  fontSize: 12,
  color: "var(--foreground)",
};
