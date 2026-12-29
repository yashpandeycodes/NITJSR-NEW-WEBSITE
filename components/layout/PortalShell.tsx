"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, Eye, Menu, Save, X } from "lucide-react";
import type { DepartmentTabId, PublishStatus } from "@/types/department";
import { cn } from "@/lib/utils";

export interface NavItem {
  id: DepartmentTabId;
  label: string;
}

export const DEPARTMENT_NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview & HOD" },
  { id: "vision", label: "Vision & NBA" },
  { id: "academics", label: "Academics" },
  { id: "labs", label: "Labs" },
  { id: "people", label: "People" },
  { id: "notices", label: "Notices" },
  { id: "research", label: "Research & Gallery" },
  { id: "alumni", label: "Alumni" },
];

export interface PortalShellProps {
  departmentName: string;
  departmentCode: string;
  hodName?: string;
  backHref?: string;
  backLabel?: string;
  status: PublishStatus;
  activeTab: DepartmentTabId;
  onSelectTab: (tab: DepartmentTabId) => void;
  onToggleStatus: () => void;
  onPreview: () => void;
  onSave: () => void;
  saveMessage: string;
  saveStatus: "idle" | "saved" | "unsaved" | "error";
  onSignOut?: () => void;
  pendingAlumniCount?: number;
  children: ReactNode;
}

function formatLiveDateParts(date: Date): { datePart: string; timePart: string } {
  const datePart = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "2-digit",
    year: "numeric",
  });
  const timePart = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return { datePart, timePart };
}

export function PortalShell({
  departmentName,
  departmentCode,
  hodName = "HOD",
  backHref,
  backLabel = "← All Departments",
  status,
  activeTab,
  onSelectTab,
  onToggleStatus,
  onPreview,
  onSave,
  saveMessage,
  saveStatus,
  onSignOut,
  pendingAlumniCount = 0,
  children,
}: PortalShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clock, setClock] = useState<{ datePart: string; timePart: string } | null>(
    null
  );
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    const updateClock = () => setClock(formatLiveDateParts(new Date()));
    updateClock();
    const timer = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSelect = (tab: DepartmentTabId) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const activeTabLabel =
    DEPARTMENT_NAV_ITEMS.find((item) => item.id === activeTab)?.label ??
    "Overview & HOD";

  return (
    <div className="nit-portal min-h-screen flex flex-col bg-white text-[#111111] font-sans">
      {/* Top Official Institutional Header (matches NIT JSR Student Academic Portal) */}
      <header className="w-full bg-[#f8f8f8] border-b border-[#dcdcdc] px-4 py-3.5 sm:px-6 md:py-4">
        <div className="w-full flex flex-col gap-3 md:flex-row md:items-stretch md:justify-between md:min-h-[92px]">
          {/* Left: Official Crest + Title Block with exact NIT JSR spacing */}
          <div className="flex items-center gap-6 sm:gap-12 md:gap-20 lg:gap-28 md:pl-[5%] lg:pl-[6%] min-w-0">
            <div className="shrink-0 flex items-center">
              {!logoFailed ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/nit_logo.png"
                  alt="NIT Jamshedpur Logo"
                  className="h-16 w-16 sm:h-[76px] sm:w-[76px] object-contain invert"
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <div className="flex h-16 w-16 sm:h-[76px] sm:w-[76px] items-center justify-center border border-[#0052a5] bg-white text-[11px] font-bold text-[#0052a5]">
                  NIT JSR
                </div>
              )}
            </div>
            <div className="min-w-0 leading-snug space-y-0.5">
              <h1 className="text-[21px] sm:text-[25px] font-normal text-[#0052a5] tracking-normal leading-tight">
                Department Admin Portal
              </h1>
              <p className="text-[12.5px] sm:text-[13.5px] font-normal text-[#111111] pt-0.5">
                National Institute of Technology Jamshedpur, Jamshedpur
              </p>
              <p className="text-[10px] sm:text-[10.5px] text-[#333333]">
                An Institute of National Importance Established by Government of India
              </p>
            </div>
          </div>

          {/* Right: Live Date/Time + Welcome Line anchored bottom-right */}
          <div className="flex flex-col items-start md:items-end md:justify-end text-[11.5px] text-[#111111] leading-relaxed shrink-0 md:pr-1">
            <p className="min-h-[16px]">
              {clock ? (
                <>
                  {clock.datePart} | <strong>{clock.timePart}</strong>
                </>
              ) : (
                "\u00A0"
              )}
            </p>
            <p>
              <span className="italic">
                Welcome {hodName.toUpperCase()} ({departmentCode})
              </span>
              {" | "}
              <button
                type="button"
                onClick={onSignOut}
                className="font-semibold text-[#0066cc] hover:underline cursor-pointer"
              >
                Signout
              </button>
            </p>
          </div>
        </div>
      </header>

      {/* Solid Dark Navigation Bar (matches NIT JSR Student Portal black bar) */}
      <nav
        aria-label="Department portal navigation"
        className="w-full px-0 sm:px-3"
      >
        <div className="bg-[#181a20] text-white">
          {/* Desktop nav bar — uncluttered: Back link on left, 8 tabs on right */}
          <div className="hidden lg:flex items-center justify-between px-4 min-h-[64px]">
            <div className="flex items-center shrink-0">
              {backHref ? (
                <Link
                  href={backHref}
                  className="text-[12.5px] font-semibold text-[#66b3ff] hover:underline whitespace-nowrap"
                >
                  {backLabel}
                </Link>
              ) : (
                <span className="text-[12.5px] font-semibold text-[#dddddd] whitespace-nowrap">
                  {departmentCode} Portal
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {DEPARTMENT_NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                const showPending =
                  item.id === "alumni" && pendingAlumniCount > 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-2 text-[13px] whitespace-nowrap transition-colors cursor-pointer",
                      isActive
                        ? "bg-[#2e6da4] text-white font-semibold"
                        : "text-white font-normal hover:bg-[#2a2d33]"
                    )}
                  >
                    <span>{item.label}</span>
                    {showPending && (
                      <span className="bg-[#f0ad4e] text-[#111111] px-1.5 py-0 text-[10px] font-bold">
                        {pendingAlumniCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile dropdown bar */}
          <div className="lg:hidden px-3">
            <div className="flex items-center justify-between py-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 text-[13px] font-semibold text-white cursor-pointer"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
                <span>Menu: {activeTabLabel}</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform",
                    mobileMenuOpen && "rotate-180"
                  )}
                />
              </button>
              {backHref && (
                <Link
                  href={backHref}
                  className="text-[11.5px] font-semibold text-[#66b3ff] hover:underline"
                >
                  {backLabel}
                </Link>
              )}
            </div>

            {mobileMenuOpen && (
              <div className="border-t border-[#2d3036] pb-2">
                {DEPARTMENT_NAV_ITEMS.map((item) => {
                  const isActive = activeTab === item.id;
                  const showPending =
                    item.id === "alumni" && pendingAlumniCount > 0;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={cn(
                        "flex w-full items-center justify-between px-3 py-2 text-left text-[13px] border-b border-[#25282d] last:border-b-0 cursor-pointer",
                        isActive
                          ? "bg-[#2e6da4] text-white font-semibold"
                          : "text-white hover:bg-[#2a2d33]"
                      )}
                    >
                      <span>{item.label}</span>
                      {showPending && (
                        <span className="bg-[#f0ad4e] text-[#111111] px-1.5 py-0 text-[10px] font-bold">
                          {pendingAlumniCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Bordered White Sheet (matches NIT JSR Student Portal content box) */}
      <main className="flex-1 w-full px-0 pt-3 pb-24 sm:px-3 lg:pb-4">
        <div className="w-full border border-[#cccccc] bg-white">
          {/* Clean full-width department context strip — no truncation */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#dcdcdc] bg-[#f8f9fa] px-3.5 py-2 sm:px-5">
            <p className="text-[13px] font-bold text-[#0052a5]">
              {departmentName}{" "}
              <span className="font-normal text-[#555555]">
                ({departmentCode})
              </span>
            </p>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <span
                aria-live="polite"
                className={cn(
                  "hidden text-[11px] sm:inline",
                  saveStatus === "saved"
                    ? "text-[#2b542c]"
                    : saveStatus === "unsaved"
                      ? "text-[#8a6d3b]"
                      : saveStatus === "error"
                        ? "text-[#a94442]"
                        : "text-[#555555]"
                )}
              >
                {saveMessage}
              </span>
              <button
                type="button"
                onClick={onToggleStatus}
                title="Click to toggle Published / Draft status"
                className={cn(
                  "inline-flex min-h-9 items-center border px-3 text-[11px] font-semibold cursor-pointer",
                  status === "Published"
                    ? "border-[#3c763d] bg-[#dff0d8] text-[#2b542c]"
                    : "border-[#8a6d3b] bg-[#fcf8e3] text-[#66512c]"
                )}
              >
                Status: {status}
              </button>
              <button
                type="button"
                onClick={onSave}
                className="hidden min-h-9 items-center gap-1.5 border border-[#2e6da4] bg-[#337ab7] px-3 text-[11px] font-semibold text-white hover:bg-[#286090] lg:inline-flex"
              >
                <Save aria-hidden="true" className="h-3.5 w-3.5" />
                Save changes
              </button>
              <button
                type="button"
                onClick={onPreview}
                className="hidden min-h-9 items-center border border-[#2e6da4] bg-[#337ab7] px-3 text-[11px] font-semibold text-white hover:bg-[#286090] lg:inline-flex"
              >
                Preview Page
              </button>
            </div>
          </div>

          <div className="px-3 py-4 sm:px-5 sm:py-5">{children}</div>
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#cccccc] bg-white px-3 py-2 shadow-[0_-4px_14px_rgba(0,0,0,0.08)] lg:hidden">
        <p
          aria-live="polite"
          className={cn(
            "mb-1.5 truncate text-[10.5px]",
            saveStatus === "saved"
              ? "text-[#2b542c]"
              : saveStatus === "unsaved"
                ? "text-[#8a6d3b]"
                : saveStatus === "error"
                  ? "text-[#a94442]"
                  : "text-[#555555]"
          )}
        >
          {saveMessage}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onPreview}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 border border-[#adadad] bg-white px-3 text-[12px] font-semibold text-[#0052a5]"
          >
            <Eye aria-hidden="true" className="h-4 w-4" />
            Preview
          </button>
          <button
            type="button"
            onClick={onSave}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 border border-[#2e6da4] bg-[#337ab7] px-3 text-[12px] font-semibold text-white"
          >
            <Save aria-hidden="true" className="h-4 w-4" />
            Save changes
          </button>
        </div>
      </div>

      {/* Official Institutional Footer (matches Screenshot 1) */}
      <footer className="mt-auto w-full px-0 sm:px-3 pb-4">
        <div className="w-full border border-[#cccccc] bg-[#fafafa] px-4 py-3 text-center text-[12px] text-[#222222]">
          Copyright &copy; 2026,{" "}
          <span className="font-bold text-[#0052a5]">
            National Institute of Technology, Jamshedpur.
          </span>{" "}
          <span className="text-[#337ab7]">All Rights Reserved.</span>
        </div>
      </footer>
    </div>
  );
}
