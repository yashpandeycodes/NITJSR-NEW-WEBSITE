import type {
  AdminAccessLog,
  DepartmentDirectoryEntry,
  DepartmentState,
} from "@/types/department";

const DIRECTORY_KEY = "nitjsr_dept_directory_v1";
const LOGS_KEY = "nitjsr_dept_access_logs_v1";
const DEPT_STATES_KEY = "nitjsr_dept_states_v1";

export function loadStoredDirectory(
  fallback: DepartmentDirectoryEntry[]
): DepartmentDirectoryEntry[] {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(DIRECTORY_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as DepartmentDirectoryEntry[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function saveStoredDirectory(entries: DepartmentDirectoryEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DIRECTORY_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function loadStoredLogs(fallback: AdminAccessLog[]): AdminAccessLog[] {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(LOGS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as AdminAccessLog[];
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function saveStoredLogs(logs: AdminAccessLog[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function loadStoredDepartmentState(slug: string): DepartmentState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DEPT_STATES_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, DepartmentState>;
    return map[slug.toLowerCase()] ?? null;
  } catch {
    return null;
  }
}

export function saveStoredDepartmentState(
  slug: string,
  state: DepartmentState
): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(DEPT_STATES_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, DepartmentState>) : {};
    map[slug.toLowerCase()] = state;
    window.localStorage.setItem(DEPT_STATES_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}
