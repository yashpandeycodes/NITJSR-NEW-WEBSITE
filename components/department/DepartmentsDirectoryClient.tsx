"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ChevronDown, Menu, Plus, X } from "lucide-react";
import type {
  AdminAccessLog,
  DepartmentAdminAccess,
  DepartmentAdminRole,
  DepartmentCategory,
  DepartmentDirectoryEntry,
  DirectoryStatus,
} from "@/types/department";
import {
  createDepartmentFromDirectoryEntry,
  initialAccessLogs,
  initialDepartmentDirectory,
  mockDepartmentsBySlug,
} from "@/data/mockDepartment";
import { getDepartmentReadiness, type DepartmentReadiness } from "@/lib/departmentReadiness";
import {
  loadStoredDirectory,
  loadStoredDepartmentState,
  loadStoredLogs,
  saveStoredDirectory,
  saveStoredLogs,
} from "@/lib/departmentStore";
import { cn, createId, slugify } from "@/lib/utils";
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  Select,
  ToastContainer,
  type ToastMessage,
  type ToastTone,
} from "@/components/ui";

type SuperAdminView = "directory" | "logs";

function formatLiveDateParts(date: Date): { datePart: string; timePart: string } {
  return {
    datePart: date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "2-digit",
      year: "numeric",
    }),
    timePart: date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
  };
}

function nowLogTimestamp(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const time = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `${date} ${time}`;
}

function DepartmentReadinessSummary({
  readiness,
  compact = false,
}: {
  readiness: DepartmentReadiness;
  compact?: boolean;
}) {
  const nextStep = readiness.missingCoreItems[0]?.message;

  return (
    <div className={cn("space-y-1", compact ? "max-w-sm" : "w-full")}>
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="font-medium text-[#333333]">
          Core profile {readiness.completedCoreSections}/
          {readiness.totalCoreSections}
        </span>
        <span className="font-semibold text-[#0052a5]">
          {readiness.percentage}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Core profile completion"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={readiness.percentage}
        className="h-1.5 overflow-hidden bg-[#e5e7eb]"
      >
        <div
          className="h-full bg-[#337ab7] transition-[width]"
          style={{ width: `${readiness.percentage}%` }}
        />
      </div>
      <p className="text-[10.5px] leading-snug text-[#666666]">
        {nextStep
          ? `Next: ${nextStep}`
          : `${readiness.optionalSectionsWithContent}/${readiness.totalOptionalSections} optional sections have content`}
      </p>
    </div>
  );
}

function buildDepartmentReadinessMap(
  departments: DepartmentDirectoryEntry[],
  includeStoredState: boolean
): Record<string, DepartmentReadiness> {
  return Object.fromEntries(
    departments.map((department) => {
      const slug = department.slug.toLowerCase();
      const departmentState =
        (includeStoredState ? loadStoredDepartmentState(slug) : null) ??
        mockDepartmentsBySlug[slug] ??
        createDepartmentFromDirectoryEntry(department);
      return [slug, getDepartmentReadiness(departmentState)];
    })
  );
}

export function DepartmentsDirectoryClient() {
  const [departments, setDepartments] = useState<DepartmentDirectoryEntry[]>(
    initialDepartmentDirectory
  );
  const [readinessBySlug, setReadinessBySlug] = useState<
    Record<string, DepartmentReadiness>
  >(() => buildDepartmentReadinessMap(initialDepartmentDirectory, false));
  const [logs, setLogs] = useState<AdminAccessLog[]>(initialAccessLogs);
  const [view, setView] = useState<SuperAdminView>("directory");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clock, setClock] = useState<{ datePart: string; timePart: string } | null>(
    null
  );
  const [logoFailed, setLogoFailed] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Add / Edit Department Modal
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [editingDept, setEditingDept] =
    useState<DepartmentDirectoryEntry | null>(null);
  const [deptForm, setDeptForm] = useState<{
    name: string;
    shortCode: string;
    slug: string;
    category: DepartmentCategory;
    establishedYear: string;
    status: DirectoryStatus;
  }>({
    name: "",
    shortCode: "",
    slug: "",
    category: "Engineering",
    establishedYear: "2026",
    status: "Draft",
  });
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  // Manage Access Modal
  const [accessDeptId, setAccessDeptId] = useState<string | null>(null);
  const [adminForm, setAdminForm] = useState<{
    name: string;
    email: string;
    employeeId: string;
    role: DepartmentAdminRole;
    status: "Active" | "Revoked";
  }>({
    name: "",
    email: "",
    employeeId: "",
    role: "HOD",
    status: "Active",
  });

  // Delete / Archive confirmation
  const [deleteDeptTarget, setDeleteDeptTarget] =
    useState<DepartmentDirectoryEntry | null>(null);
  const [removeAdminTarget, setRemoveAdminTarget] = useState<{
    deptId: string;
    admin: DepartmentAdminAccess;
  } | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const storedDepartments = loadStoredDirectory(initialDepartmentDirectory);
      setDepartments(storedDepartments);
      setReadinessBySlug(
        buildDepartmentReadinessMap(storedDepartments, true)
      );
      setLogs(loadStoredLogs(initialAccessLogs));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const updateClock = () => setClock(formatLiveDateParts(new Date()));
    updateClock();
    const timer = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastTone = "success") => {
      const id = createId("toast");
      setToasts((prev) => [...prev, { id, message, tone }]);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const persistDepartments = (next: DepartmentDirectoryEntry[]) => {
    setDepartments(next);
    setReadinessBySlug(buildDepartmentReadinessMap(next, true));
    saveStoredDirectory(next);
  };

  const appendLog = (departmentCode: string, action: string, details: string) => {
    const entry: AdminAccessLog = {
      id: createId("log"),
      timestamp: nowLogTimestamp(),
      actor: "Super Admin (Web Cell)",
      departmentCode,
      action,
      details,
    };
    const nextLogs = [entry, ...logs];
    setLogs(nextLogs);
    saveStoredLogs(nextLogs);
  };

  // Summary metrics
  const totalCount = departments.length;
  const publishedCount = departments.filter(
    (d) => d.status === "Published"
  ).length;
  const assignedAdminCount = departments.reduce(
    (sum, d) => sum + d.admins.filter((a) => a.status === "Active").length,
    0
  );
  const categoryStatusFilterCount = [categoryFilter, statusFilter].filter(
    (filter) => filter !== "ALL"
  ).length;
  const activeFilterCount = [
    searchQuery.trim(),
    categoryFilter !== "ALL",
    statusFilter !== "ALL",
  ].filter(Boolean).length;

  const filteredDepartments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return departments.filter((dept) => {
      const matchCat =
        categoryFilter === "ALL" || dept.category === categoryFilter;
      const matchStatus =
        statusFilter === "ALL" || dept.status === statusFilter;
      if (!matchCat || !matchStatus) return false;
      if (!q) return true;
      return (
        dept.name.toLowerCase().includes(q) ||
        dept.shortCode.toLowerCase().includes(q) ||
        dept.slug.toLowerCase().includes(q)
      );
    });
  }, [departments, searchQuery, categoryFilter, statusFilter]);

  const accessDept = useMemo(
    () => departments.find((d) => d.id === accessDeptId) ?? null,
    [departments, accessDeptId]
  );

  /* Add / Edit Department */
  const openAddDept = () => {
    setEditingDept(null);
    setDeptForm({
      name: "",
      shortCode: "",
      slug: "",
      category: "Engineering",
      establishedYear: String(new Date().getFullYear()),
      status: "Draft",
    });
    setSlugManuallyEdited(false);
    setDeptModalOpen(true);
  };

  const openEditDept = (dept: DepartmentDirectoryEntry) => {
    setEditingDept(dept);
    setDeptForm({
      name: dept.name,
      shortCode: dept.shortCode,
      slug: dept.slug,
      category: dept.category,
      establishedYear: dept.establishedYear,
      status: dept.status,
    });
    setSlugManuallyEdited(true);
    setDeptModalOpen(true);
  };

  const handleSaveDept = (e: FormEvent) => {
    e.preventDefault();
    const cleanCode = deptForm.shortCode.trim().toUpperCase();
    const cleanSlug = slugify(deptForm.slug || cleanCode || deptForm.name);
    if (!deptForm.name.trim() || !cleanCode || !cleanSlug) {
      notify("Department name, short code, and URL slug are required.", "error");
      return;
    }

    const duplicate = departments.find(
      (d) => d.slug === cleanSlug && d.id !== editingDept?.id
    );
    if (duplicate) {
      notify(
        `A department with URL slug "${cleanSlug}" already exists.`,
        "error"
      );
      return;
    }

    if (editingDept) {
      const next = departments.map((d) =>
        d.id === editingDept.id
          ? {
              ...d,
              name: deptForm.name.trim(),
              shortCode: cleanCode,
              slug: cleanSlug,
              category: deptForm.category,
              establishedYear: deptForm.establishedYear.trim(),
              status: deptForm.status,
            }
          : d
      );
      persistDepartments(next);
      appendLog(cleanCode, "Edited Department", `Updated ${deptForm.name.trim()} (${deptForm.status}).`);
      notify(`${cleanCode} department details updated.`);
    } else {
      const newDept: DepartmentDirectoryEntry = {
        id: createId("dept"),
        name: deptForm.name.trim(),
        shortCode: cleanCode,
        slug: cleanSlug,
        category: deptForm.category,
        establishedYear: deptForm.establishedYear.trim(),
        status: deptForm.status,
        admins: [],
      };
      persistDepartments([...departments, newDept]);
      appendLog(
        cleanCode,
        "Created Department",
        `Added ${newDept.name} at /admin/department/${cleanSlug}.`
      );
      notify(`${cleanCode} department added to directory.`);
    }
    setDeptModalOpen(false);
  };

  const handleDeleteDept = () => {
    if (!deleteDeptTarget) return;
    const next = departments.filter((d) => d.id !== deleteDeptTarget.id);
    persistDepartments(next);
    appendLog(
      deleteDeptTarget.shortCode,
      "Deleted Department",
      `Removed ${deleteDeptTarget.name} from directory.`
    );
    notify(`${deleteDeptTarget.shortCode} removed from directory.`);
    setDeleteDeptTarget(null);
  };

  /* Manage Admin Access */
  const openManageAccess = (dept: DepartmentDirectoryEntry) => {
    setAccessDeptId(dept.id);
    setAdminForm({
      name: "",
      email: "",
      employeeId: "",
      role: "HOD",
      status: "Active",
    });
  };

  const handleAddAdmin = (e: FormEvent) => {
    e.preventDefault();
    if (!accessDept) return;
    if (!adminForm.name.trim() || !adminForm.email.trim()) {
      notify("Admin name and official email are required.", "error");
      return;
    }
    const newAdmin: DepartmentAdminAccess = {
      id: createId("adm"),
      name: adminForm.name.trim(),
      email: adminForm.email.trim(),
      employeeId: adminForm.employeeId.trim() || "—",
      role: adminForm.role,
      status: adminForm.status,
    };
    const next = departments.map((d) =>
      d.id === accessDept.id ? { ...d, admins: [...d.admins, newAdmin] } : d
    );
    persistDepartments(next);
    appendLog(
      accessDept.shortCode,
      "Assigned Admin",
      `Assigned ${newAdmin.name} (${newAdmin.role}) — ${newAdmin.email}.`
    );
    setAdminForm({
      name: "",
      email: "",
      employeeId: "",
      role: "Department Admin",
      status: "Active",
    });
    notify(`Assigned ${newAdmin.name} to ${accessDept.shortCode}.`);
  };

  const handleToggleAdminStatus = (
    dept: DepartmentDirectoryEntry,
    admin: DepartmentAdminAccess
  ) => {
    const nextStatus: "Active" | "Revoked" =
      admin.status === "Active" ? "Revoked" : "Active";
    const next = departments.map((d) =>
      d.id === dept.id
        ? {
            ...d,
            admins: d.admins.map((a) =>
              a.id === admin.id ? { ...a, status: nextStatus } : a
            ),
          }
        : d
    );
    persistDepartments(next);
    appendLog(
      dept.shortCode,
      nextStatus === "Active" ? "Restored Access" : "Revoked Access",
      `${nextStatus} portal access for ${admin.name} (${admin.email}).`
    );
    notify(`${admin.name}'s access is now ${nextStatus}.`, "info");
  };

  const handleConfirmRemoveAdmin = () => {
    if (!removeAdminTarget) return;
    const dept = departments.find((d) => d.id === removeAdminTarget.deptId);
    if (!dept) return;
    const next = departments.map((d) =>
      d.id === dept.id
        ? {
            ...d,
            admins: d.admins.filter((a) => a.id !== removeAdminTarget.admin.id),
          }
        : d
    );
    persistDepartments(next);
    appendLog(
      dept.shortCode,
      "Removed Admin",
      `Removed ${removeAdminTarget.admin.name} (${removeAdminTarget.admin.email}).`
    );
    notify(`Removed ${removeAdminTarget.admin.name} from ${dept.shortCode}.`);
    setRemoveAdminTarget(null);
  };

  return (
    <div className="nit-portal min-h-screen flex flex-col bg-white text-[#111111] font-sans">
      {/* Official Institutional Header */}
      <header className="w-full border-b border-[#dcdcdc] bg-[#f8f8f8] px-3 py-3 sm:px-6 sm:py-4">
        <div className="flex w-full flex-col gap-2 md:min-h-[92px] md:flex-row md:items-stretch md:justify-between md:gap-3">
          <div className="flex min-w-0 items-center gap-3 sm:gap-5 md:gap-8 md:pl-[5%] lg:gap-12 lg:pl-[6%]">
            <div className="shrink-0 flex items-center">
              {!logoFailed ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/nit_logo.png"
                  alt="NIT Jamshedpur Logo"
                  className="h-12 w-12 object-contain invert sm:h-16 sm:w-16"
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center border border-[#0052a5] bg-white text-[10px] font-bold text-[#0052a5] sm:h-16 sm:w-16 sm:text-[11px]">
                  NIT JSR
                </div>
              )}
            </div>
            <div className="min-w-0 space-y-0.5 leading-snug">
              <h1 className="text-[17px] font-semibold leading-tight text-[#0052a5] sm:text-[22px]">
                Department Admin Portal
              </h1>
              <p className="pt-0.5 text-[11px] text-[#111111] sm:text-[13px]">
                National Institute of Technology, Jamshedpur
              </p>
              <p className="hidden text-[10.5px] text-[#333333] sm:block">
                An Institute of National Importance Established by Government of India
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-2 text-[11px] leading-relaxed text-[#111111] sm:text-[11.5px] md:flex-col md:items-end md:justify-end md:pr-1">
            <p className="hidden min-h-[16px] sm:block">
              {clock ? (
                <>
                  {clock.datePart} | <strong>{clock.timePart}</strong>
                </>
              ) : (
                "\u00A0"
              )}
            </p>
            <p>
              <span className="italic">Welcome Super Admin</span>
              {" | "}
              <button
                type="button"
                onClick={() =>
                  notify("Sign out is disabled in local demo mode.", "info")
                }
                className="font-semibold text-[#0066cc] hover:underline cursor-pointer"
              >
                Signout
              </button>
            </p>
          </div>
        </div>
      </header>

      {/* Solid Dark Navigation Bar */}
      <nav aria-label="Super Admin navigation" className="w-full px-0 sm:px-3">
        <div className="bg-[#181a20] text-white">
          <div className="hidden md:flex items-center justify-between px-4 min-h-[72px]">
            <span className="text-[12px] text-[#cccccc]">
              Super Admin — Institute Department Management
            </span>
            <div className="flex items-center gap-4 lg:gap-8 pr-4 lg:pr-12">
              <button
                type="button"
                onClick={() => setView("directory")}
                className={cn(
                  "px-3 py-1.5 text-[13.5px] whitespace-nowrap cursor-pointer",
                  view === "directory"
                    ? "bg-[#2e6da4] text-white font-semibold"
                    : "text-white hover:underline"
                )}
              >
                Departments Directory
              </button>
              <button
                type="button"
                onClick={() => setView("logs")}
                className={cn(
                  "px-3 py-1.5 text-[13.5px] whitespace-nowrap cursor-pointer",
                  view === "logs"
                    ? "bg-[#2e6da4] text-white font-semibold"
                    : "text-white hover:underline"
                )}
              >
                Admin Access Logs ({logs.length})
              </button>
              <Link
                href="/"
                className="px-2 py-1.5 text-[13.5px] text-[#66b3ff] hover:underline whitespace-nowrap"
              >
                Back to Admin Home
              </Link>
            </div>
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden px-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="flex w-full items-center justify-between py-2 text-[13px] font-semibold text-white cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
                <span>
                  {view === "directory"
                    ? "Departments Directory"
                    : "Admin Access Logs"}
                </span>
              </span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform",
                  mobileMenuOpen && "rotate-180"
                )}
              />
            </button>
            {mobileMenuOpen && (
              <div className="border-t border-[#2d3036] pb-2">
                <button
                  type="button"
                  onClick={() => {
                    setView("directory");
                    setMobileMenuOpen(false);
                  }}
                  className={cn(
                    "block w-full text-left px-3 py-2 text-[13px] border-b border-[#25282d]",
                    view === "directory" && "bg-[#2e6da4] font-semibold"
                  )}
                >
                  Departments Directory
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView("logs");
                    setMobileMenuOpen(false);
                  }}
                  className={cn(
                    "block w-full text-left px-3 py-2 text-[13px] border-b border-[#25282d]",
                    view === "logs" && "bg-[#2e6da4] font-semibold"
                  )}
                >
                  Admin Access Logs ({logs.length})
                </button>
                <Link
                  href="/"
                  className="block px-3 py-2 text-[13px] text-[#66b3ff]"
                >
                  Back to Admin Home
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Bordered White Sheet */}
      <main className="flex-1 w-full px-3 py-4 sm:px-4 lg:px-6">
        <div className="mx-auto w-full max-w-7xl border border-[#cccccc] bg-white px-3 py-4 sm:px-5 sm:py-5 space-y-4">
          {view === "directory" ? (
            <>
              <div className="flex flex-col gap-1 border-b border-[#cccccc] pb-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-[22px] sm:text-[25px] font-semibold text-[#0052a5]">
                    Departments Directory
                  </h2>
                  <p className="mt-1 text-[12px] text-[#444444]">
                    Manage departments, assigned admins, and department workspaces.
                  </p>
                </div>
              </div>

              {/* Summary Strip */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                <div className="flex items-center justify-between border border-[#c8c8c8] bg-[#f8f9fa] px-3 py-2 sm:px-4 sm:py-2.5">
                  <span className="text-[11px] font-bold text-[#333333] sm:text-[12px]">
                    Total Departments
                  </span>
                  <span className="text-[18px] font-bold text-[#0052a5] sm:text-[20px]">
                    {totalCount}
                  </span>
                </div>
                <div className="flex items-center justify-between border border-[#c8c8c8] bg-[#f8f9fa] px-3 py-2 sm:px-4 sm:py-2.5">
                  <span className="text-[11px] font-bold text-[#333333] sm:text-[12px]">
                    Published Departments
                  </span>
                  <span className="text-[18px] font-bold text-[#2b542c] sm:text-[20px]">
                    {publishedCount}
                  </span>
                </div>
                <div className="col-span-2 flex items-center justify-between border border-[#c8c8c8] bg-[#f8f9fa] px-3 py-2 sm:col-span-1 sm:px-4 sm:py-2.5">
                  <span className="text-[11px] font-bold text-[#333333] sm:text-[12px]">
                    Active Admins
                  </span>
                  <span className="text-[18px] font-bold text-[#111111] sm:text-[20px]">
                    {assignedAdminCount}
                  </span>
                </div>
              </div>

              {/* Filter & Action Bar */}
              <div className="border border-[#c8c8c8] bg-[#f8f9fa] p-3 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 flex-1">
                  <Input
                    label="Search Department"
                    placeholder="Search by name, code, or slug"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="min-h-11"
                  />
                  <div
                    id="department-category-filter"
                    className={cn(
                      mobileFiltersOpen ? "block" : "hidden",
                      "sm:block"
                    )}
                  >
                    <Select
                      label="Category"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      options={[
                        { label: "All Categories", value: "ALL" },
                        { label: "Engineering", value: "Engineering" },
                        { label: "Science", value: "Science" },
                        { label: "Humanities", value: "Humanities" },
                      ]}
                      className="min-h-11"
                    />
                  </div>
                  <div
                    id="department-status-filter"
                    className={cn(
                      mobileFiltersOpen ? "block" : "hidden",
                      "sm:block"
                    )}
                  >
                    <Select
                      label="Status"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      options={[
                        { label: "All Statuses", value: "ALL" },
                        { label: "Published", value: "Published" },
                        { label: "Draft", value: "Draft" },
                        { label: "Archived", value: "Archived" },
                      ]}
                      className="min-h-11"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  aria-controls="department-category-filter department-status-filter"
                  aria-expanded={mobileFiltersOpen}
                  onClick={() => setMobileFiltersOpen((open) => !open)}
                  className="flex min-h-11 items-center justify-between border border-[#adadad] bg-white px-3 text-left text-[12px] font-semibold text-[#0052a5] sm:hidden"
                >
                  <span>
                    {mobileFiltersOpen
                      ? "Hide filters"
                      : categoryStatusFilterCount > 0
                        ? `Show filters (${categoryStatusFilterCount} active)`
                        : "Show category and status filters"}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "h-4 w-4 transition-transform",
                      mobileFiltersOpen && "rotate-180"
                    )}
                  />
                </button>
                <Button
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                  onClick={openAddDept}
                  className="min-h-11 h-auto w-full lg:w-auto"
                >
                  Add Department
                </Button>
              </div>

              <div
                aria-live="polite"
                className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-[12px] text-[#555555]">
                  Showing{" "}
                  <span className="font-semibold text-[#222222]">
                    {filteredDepartments.length}
                  </span>{" "}
                  of {departments.length} departments
                </p>
                {activeFilterCount > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    {searchQuery.trim() && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        aria-label={`Clear search filter ${searchQuery.trim()}`}
                        className="inline-flex min-h-8 items-center gap-1 border border-[#c8c8c8] bg-[#f8f9fa] px-2 text-[11px] text-[#333333]"
                      >
                        Search: {searchQuery.trim()}
                        <X aria-hidden="true" className="h-3 w-3" />
                      </button>
                    )}
                    {categoryFilter !== "ALL" && (
                      <button
                        type="button"
                        onClick={() => setCategoryFilter("ALL")}
                        aria-label={`Clear category filter ${categoryFilter}`}
                        className="inline-flex min-h-8 items-center gap-1 border border-[#c8c8c8] bg-[#f8f9fa] px-2 text-[11px] text-[#333333]"
                      >
                        Category: {categoryFilter}
                        <X aria-hidden="true" className="h-3 w-3" />
                      </button>
                    )}
                    {statusFilter !== "ALL" && (
                      <button
                        type="button"
                        onClick={() => setStatusFilter("ALL")}
                        aria-label={`Clear status filter ${statusFilter}`}
                        className="inline-flex min-h-8 items-center gap-1 border border-[#c8c8c8] bg-[#f8f9fa] px-2 text-[11px] text-[#333333]"
                      >
                        Status: {statusFilter}
                        <X aria-hidden="true" className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setCategoryFilter("ALL");
                        setStatusFilter("ALL");
                      }}
                      className="min-h-8 px-2 text-[11px] font-semibold text-[#0052a5] underline underline-offset-2"
                    >
                      Clear all
                    </button>
                  </div>
                )}
              </div>

              {/* Departments Table */}
              {filteredDepartments.length === 0 ? (
                <EmptyState
                  title="No departments match your search"
                  description="Clear filters or click Add Department to register a new one."
                />
              ) : (
                <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="department-directory-table w-full min-w-[900px]">
                    <thead>
                      <tr>
                        <th className="text-center w-12">Sl.#</th>
                        <th className="text-center w-20">Code</th>
                        <th className="text-left">Department Name</th>
                        <th className="text-center w-28">Category</th>
                        <th className="text-left">Assigned Admin(s) / HOD</th>
                        <th className="text-center w-24">Status</th>
                        <th className="w-[280px] text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDepartments.map((dept, index) => {
                        const activeAdmins = dept.admins.filter(
                          (a) => a.status === "Active"
                        );
                        const readiness =
                          readinessBySlug[dept.slug.toLowerCase()];
                        return (
                          <tr key={dept.id}>
                            <td className="text-center">{index + 1}.</td>
                            <td className="text-center font-bold text-[#0052a5]">
                              {dept.shortCode}
                            </td>
                            <td>
                              <p className="font-bold text-[#111111]">
                                {dept.name}
                              </p>
                              <p className="text-[11px] text-[#555555]">
                                Est. {dept.establishedYear} · /admin/department/
                                <span className="font-mono">{dept.slug}</span>
                              </p>
                              {readiness && (
                                <div className="mt-2">
                                  <DepartmentReadinessSummary
                                    readiness={readiness}
                                    compact
                                  />
                                </div>
                              )}
                            </td>
                            <td className="text-center">{dept.category}</td>
                            <td>
                              {activeAdmins.length === 0 ? (
                                <span className="text-[11.5px] italic text-[#777777]">
                                  No active admin assigned
                                </span>
                              ) : (
                                <div className="space-y-0.5">
                                  {activeAdmins.map((admin) => (
                                    <p
                                      key={admin.id}
                                      className="text-[12px] text-[#111111]"
                                    >
                                      <strong>{admin.name}</strong>{" "}
                                      <span className="text-[#555555]">
                                        ({admin.role})
                                      </span>
                                    </p>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="text-center">
                              <Badge
                                variant={
                                  dept.status === "Published"
                                    ? "success"
                                    : dept.status === "Draft"
                                      ? "warning"
                                      : "neutral"
                                }
                              >
                                {dept.status}
                              </Badge>
                            </td>
                            <td className="text-center">
                              <div className="mx-auto grid max-w-[240px] grid-cols-2 gap-1.5">
                                <Link
                                  href={`/admin/department/${dept.slug}`}
                                  className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded-[2px] border border-[#2e6da4] bg-[#337ab7] px-2 text-[11.5px] text-white hover:bg-[#286090]"
                                >
                                  Open Portal
                                </Link>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => openManageAccess(dept)}
                                  className="h-8 w-full px-2"
                                >
                                  Manage Access
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openEditDept(dept)}
                                  className="h-8 w-full"
                                >
                                  Edit
                                </Button>
                                <Button
                                  variant="danger"
                                  size="sm"
                                  onClick={() => setDeleteDeptTarget(dept)}
                                  className="h-8 w-full"
                                >
                                  Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="space-y-3 lg:hidden">
                  {filteredDepartments.map((dept) => {
                    const activeAdmins = dept.admins.filter(
                      (admin) => admin.status === "Active"
                    );
                    const readiness =
                      readinessBySlug[dept.slug.toLowerCase()];
                    return (
                      <article
                        key={dept.id}
                        className="space-y-3 border border-[#c8c8c8] bg-white p-3.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="mb-1 flex flex-wrap items-center gap-2">
                              <span className="text-[12px] font-bold text-[#0052a5]">
                                {dept.shortCode}
                              </span>
                              <Badge variant="navy">{dept.category}</Badge>
                            </div>
                            <h3 className="text-[14px] font-semibold leading-snug text-[#111111]">
                              {dept.name}
                            </h3>
                            <p className="mt-1 text-[11.5px] text-[#555555]">
                              Established {dept.establishedYear}
                            </p>
                          </div>
                          <Badge
                            variant={
                              dept.status === "Published"
                                ? "success"
                                : dept.status === "Draft"
                                  ? "warning"
                                  : "neutral"
                            }
                          >
                            {dept.status}
                          </Badge>
                        </div>

                        {readiness && (
                          <div className="border-t border-[#e5e5e5] pt-2.5">
                            <DepartmentReadinessSummary readiness={readiness} />
                          </div>
                        )}

                        <div className="border-t border-[#e5e5e5] pt-2.5">
                          <p className="mb-1 text-[11px] font-semibold text-[#555555]">
                            Assigned admins
                          </p>
                          {activeAdmins.length === 0 ? (
                            <p className="text-[12px] text-[#666666]">
                              No active admin assigned
                            </p>
                          ) : (
                            <ul className="space-y-1">
                              {activeAdmins.map((admin) => (
                                <li
                                  key={admin.id}
                                  className="text-[12px] leading-snug text-[#222222]"
                                >
                                  <span className="font-medium">
                                    {admin.name}
                                  </span>
                                  <span className="text-[#555555]">
                                    {" "}· {admin.role}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2 border-t border-[#e5e5e5] pt-3">
                          <Link
                            href={`/admin/department/${dept.slug}`}
                            className="col-span-2 inline-flex min-h-10 items-center justify-center border border-[#2e6da4] bg-[#337ab7] px-3 text-[12px] font-semibold text-white hover:bg-[#286090]"
                          >
                            Open Portal
                          </Link>
                          <Button
                            variant="secondary"
                            onClick={() => openManageAccess(dept)}
                            className="min-h-11 h-auto w-full"
                          >
                            Manage Access
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => openEditDept(dept)}
                            className="min-h-11 h-auto w-full"
                          >
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            onClick={() => setDeleteDeptTarget(dept)}
                            className="col-span-2 min-h-11 h-auto w-full"
                          >
                            Delete
                          </Button>
                        </div>
                      </article>
                    );
                  })}
                </div>
                </>
              )}
            </>
          ) : (
            <>
              <div className="border-b border-[#cccccc] pb-3">
                <h2 className="text-[22px] sm:text-[25px] font-semibold text-[#0052a5]">
                  Admin Access Logs
                </h2>
                <p className="mt-1 text-[12px] text-[#444444]">
                  Audit trail of department creation, status changes, and admin
                  access assignments.
                </p>
              </div>

              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[680px]">
                  <thead>
                    <tr>
                      <th className="text-center w-12">Sl.#</th>
                      <th className="text-left w-40">Timestamp</th>
                      <th className="text-center w-20">Dept.</th>
                      <th className="text-left w-36">Action</th>
                      <th className="text-left">Details</th>
                      <th className="text-left w-44">Performed By</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log, index) => (
                      <tr key={log.id}>
                        <td className="text-center">{index + 1}.</td>
                        <td className="text-[11.5px] whitespace-nowrap">
                          {log.timestamp}
                        </td>
                        <td className="text-center font-bold text-[#0052a5]">
                          {log.departmentCode}
                        </td>
                        <td>
                          <Badge variant="navy">{log.action}</Badge>
                        </td>
                        <td>{log.details}</td>
                        <td className="text-[11.5px] text-[#444444]">
                          {log.actor}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="space-y-3 lg:hidden">
                {logs.length === 0 ? (
                  <EmptyState
                    title="No activity yet"
                    description="Department and access changes will appear here."
                  />
                ) : (
                  logs.map((log) => (
                    <article
                      key={log.id}
                      className="space-y-2 border border-[#c8c8c8] bg-white p-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[12px] font-semibold text-[#111111]">
                            {log.action}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#555555]">
                            {log.timestamp}
                          </p>
                        </div>
                        <Badge variant="navy">{log.departmentCode}</Badge>
                      </div>
                      <p className="text-[12px] leading-relaxed text-[#333333]">
                        {log.details}
                      </p>
                      <p className="border-t border-[#e5e5e5] pt-2 text-[11px] text-[#555555]">
                        Performed by {log.actor}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto w-full px-0 sm:px-3 pb-4">
        <div className="w-full border border-[#cccccc] bg-[#fafafa] px-4 py-3 text-center text-[12px] text-[#222222]">
          Copyright &copy; 2026,{" "}
          <span className="font-bold text-[#0052a5]">
            National Institute of Technology, Jamshedpur.
          </span>{" "}
          <span className="text-[#337ab7]">All Rights Reserved.</span>
        </div>
      </footer>

      {/* Add / Edit Department Modal */}
      <Modal
        open={deptModalOpen}
        onClose={() => setDeptModalOpen(false)}
        title={editingDept ? "Edit Department" : "Add New Department"}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeptModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="dept-dir-form">
              {editingDept ? "Save Changes" : "Create Department"}
            </Button>
          </>
        }
      >
        <form id="dept-dir-form" onSubmit={handleSaveDept} className="space-y-3.5">
          <Input
            label="Department Name"
            required
            placeholder="e.g., Department of Metallurgical & Materials Engineering"
            value={deptForm.name}
            onChange={(e) => {
              const name = e.target.value;
              setDeptForm((prev) => ({
                ...prev,
                name,
                slug:
                  !slugManuallyEdited && !prev.shortCode
                    ? slugify(name)
                    : prev.slug,
              }));
            }}
          />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Input
              label="Short Code"
              required
              placeholder="e.g., MME"
              value={deptForm.shortCode}
              onChange={(e) => {
                const shortCode = e.target.value.toUpperCase();
                setDeptForm((prev) => ({
                  ...prev,
                  shortCode,
                  slug: !slugManuallyEdited ? slugify(shortCode) : prev.slug,
                }));
              }}
            />
            <Input
              label="URL Slug"
              required
              placeholder="e.g., mme"
              helperText={`Route: /admin/department/${slugify(deptForm.slug) || "..."}`}
              value={deptForm.slug}
              onChange={(e) => {
                setSlugManuallyEdited(true);
                setDeptForm((prev) => ({ ...prev, slug: e.target.value }));
              }}
            />
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <Select
              label="Category"
              value={deptForm.category}
              onChange={(e) =>
                setDeptForm((prev) => ({
                  ...prev,
                  category: e.target.value as DepartmentCategory,
                }))
              }
              options={[
                { label: "Engineering", value: "Engineering" },
                { label: "Science", value: "Science" },
                { label: "Humanities", value: "Humanities" },
              ]}
            />
            <Input
              label="Established Year"
              inputMode="numeric"
              placeholder="e.g., 1960"
              value={deptForm.establishedYear}
              onChange={(e) =>
                setDeptForm((prev) => ({
                  ...prev,
                  establishedYear: e.target.value,
                }))
              }
            />
            <Select
              label="Status"
              value={deptForm.status}
              onChange={(e) =>
                setDeptForm((prev) => ({
                  ...prev,
                  status: e.target.value as DirectoryStatus,
                }))
              }
              options={[
                { label: "Published", value: "Published" },
                { label: "Draft", value: "Draft" },
                { label: "Archived", value: "Archived" },
              ]}
            />
          </div>
        </form>
      </Modal>

      {/* Manage Department Admin Access Modal */}
      <Modal
        open={Boolean(accessDept)}
        onClose={() => setAccessDeptId(null)}
        title={
          accessDept
            ? `Manage Admin Access — ${accessDept.shortCode}`
            : "Manage Admin Access"
        }
        description={accessDept?.name}
        size="xl"
        footer={
          <Button variant="outline" onClick={() => setAccessDeptId(null)}>
            Close
          </Button>
        }
      >
        {accessDept && (
          <div className="space-y-5">
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[620px]">
                <thead>
                  <tr>
                    <th className="text-left">Name</th>
                    <th className="text-left">Official Email</th>
                    <th className="text-center">Employee ID</th>
                    <th className="text-center">Role</th>
                    <th className="text-center">Access</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {accessDept.admins.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-5 text-[#666666] italic"
                      >
                        No admins assigned yet. Add one below.
                      </td>
                    </tr>
                  ) : (
                    accessDept.admins.map((admin) => (
                      <tr key={admin.id}>
                        <td className="font-bold">{admin.name}</td>
                        <td>{admin.email}</td>
                        <td className="text-center font-mono text-[11.5px]">
                          {admin.employeeId}
                        </td>
                        <td className="text-center">
                          <Badge variant="navy">{admin.role}</Badge>
                        </td>
                        <td className="text-center">
                          <Badge
                            variant={
                              admin.status === "Active" ? "success" : "danger"
                            }
                          >
                            {admin.status}
                          </Badge>
                        </td>
                        <td className="text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleToggleAdminStatus(accessDept, admin)
                              }
                            >
                              {admin.status === "Active"
                                ? "Revoke"
                                : "Activate"}
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() =>
                                setRemoveAdminTarget({
                                  deptId: accessDept.id,
                                  admin,
                                })
                              }
                            >
                              Remove
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="space-y-3 lg:hidden">
              {accessDept.admins.length === 0 ? (
                <div className="border border-dashed border-[#bbbbbb] bg-[#f9fafb] p-4 text-center text-[12px] text-[#555555]">
                  No admins assigned yet. Add one below.
                </div>
              ) : (
                accessDept.admins.map((admin) => (
                  <article
                    key={admin.id}
                    className="space-y-3 border border-[#c8c8c8] bg-white p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="break-words text-[13px] font-semibold text-[#111111]">
                          {admin.name}
                        </h3>
                        <p className="mt-0.5 break-all text-[11.5px] text-[#555555]">
                          {admin.email}
                        </p>
                      </div>
                      <Badge
                        variant={
                          admin.status === "Active" ? "success" : "danger"
                        }
                      >
                        {admin.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 border-t border-[#e5e5e5] pt-2.5">
                      <Badge variant="navy">{admin.role}</Badge>
                      <span className="text-[11px] text-[#555555]">
                        ID: {admin.employeeId}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        onClick={() =>
                          handleToggleAdminStatus(accessDept, admin)
                        }
                        className="min-h-10 h-auto w-full whitespace-normal px-2"
                      >
                        {admin.status === "Active"
                          ? "Revoke Access"
                          : "Activate Access"}
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() =>
                          setRemoveAdminTarget({
                            deptId: accessDept.id,
                            admin,
                          })
                        }
                        className="min-h-10 h-auto w-full"
                      >
                        Remove
                      </Button>
                    </div>
                  </article>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddAdmin}
              className="border border-[#c8c8c8] bg-[#f5f6f8] p-4 space-y-3"
            >
              <h3 className="text-[13px] font-bold text-[#0052a5] border-b border-[#d0d0d0] pb-1.5">
                Assign New Admin / HOD
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Input
                  label="Full Name"
                  required
                  placeholder="e.g., Dr. Anil Kumar"
                  value={adminForm.name}
                  onChange={(e) =>
                    setAdminForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
                <Input
                  label="Official Email"
                  type="email"
                  required
                  placeholder="name@nitjsr.ac.in"
                  value={adminForm.email}
                  onChange={(e) =>
                    setAdminForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                />
                <Input
                  label="Employee ID / User ID"
                  placeholder="e.g., NITJSR-F604"
                  value={adminForm.employeeId}
                  onChange={(e) =>
                    setAdminForm((prev) => ({
                      ...prev,
                      employeeId: e.target.value,
                    }))
                  }
                />
                <Select
                  label="Role"
                  value={adminForm.role}
                  onChange={(e) =>
                    setAdminForm((prev) => ({
                      ...prev,
                      role: e.target.value as DepartmentAdminRole,
                    }))
                  }
                  options={[
                    { label: "HOD", value: "HOD" },
                    { label: "Department Admin", value: "Department Admin" },
                    {
                      label: "Faculty Coordinator",
                      value: "Faculty Coordinator",
                    },
                  ]}
                />
                <Select
                  label="Access Status"
                  value={adminForm.status}
                  onChange={(e) =>
                    setAdminForm((prev) => ({
                      ...prev,
                      status: e.target.value as "Active" | "Revoked",
                    }))
                  }
                  options={[
                    { label: "Active", value: "Active" },
                    { label: "Revoked", value: "Revoked" },
                  ]}
                />
                <div className="flex items-end">
                  <Button type="submit" className="w-full">
                    Assign Access
                  </Button>
                </div>
              </div>
            </form>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteDeptTarget)}
        onClose={() => setDeleteDeptTarget(null)}
        onConfirm={handleDeleteDept}
        title="Delete Department"
        confirmLabel="Delete"
        message={`Are you sure you want to remove "${deleteDeptTarget?.name ?? ""}" (${deleteDeptTarget?.shortCode ?? ""}) from the Departments Directory?`}
      />

      <ConfirmDialog
        open={Boolean(removeAdminTarget)}
        onClose={() => setRemoveAdminTarget(null)}
        onConfirm={handleConfirmRemoveAdmin}
        title="Remove Admin Access"
        confirmLabel="Remove"
        message={`Remove portal access for "${removeAdminTarget?.admin.name ?? ""}" (${removeAdminTarget?.admin.email ?? ""})?`}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
