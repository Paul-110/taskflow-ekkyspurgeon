import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, isToday, isPast, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  const date = parseISO(dateStr);
  return format(date, "dd MMM").toUpperCase();
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const avatarColors = ["#2A1F15", "#152A1F", "#1A1525", "#1F1A2A", "#2A1520"];

export function hashColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

export function getDueDateInfo(dateStr?: string) {
  if (!dateStr) return null;
  const date = parseISO(dateStr);
  if (isToday(date)) return { label: "TODAY", className: "text-tf-accent" };
  if (isPast(date)) return { label: "OVERDUE", className: "text-tf-danger" };
  return { label: formatDate(dateStr), className: "text-tf-white-muted font-mono text-xs" };
}

export function padIndex(i: number): string {
  return String(i + 1).padStart(2, "0");
}
