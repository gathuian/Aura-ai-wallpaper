import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getDeviceAspectRatio(): "1:1" | "9:16" | "16:9" | "3:4" | "4:3" {
  const ratio = window.innerWidth / window.innerHeight;
  
  if (ratio < 0.6) return "9:16";
  if (ratio < 0.8) return "3:4";
  if (ratio < 1.2) return "1:1";
  if (ratio < 1.5) return "4:3";
  return "16:9";
}
