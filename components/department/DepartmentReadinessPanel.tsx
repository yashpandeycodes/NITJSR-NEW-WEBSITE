"use client";

import { ArrowRight, CheckCircle2, Circle, CircleAlert } from "lucide-react";
import type { DepartmentReadiness } from "@/lib/departmentReadiness";
import type { DepartmentTabId } from "@/types/department";

interface DepartmentReadinessPanelProps {
  readiness: DepartmentReadiness;
  onSelectTab: (tab: DepartmentTabId) => void;
}

export function DepartmentReadinessPanel({
  readiness,
  onSelectTab,
}: DepartmentReadinessPanelProps) {
  return (
    <section
      aria-labelledby="readiness-title"
      className="mb-5 border border-[#c8c8c8] bg-[#f8f9fa]"
    >
      <div className="space-y-2 p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="readiness-title"
              className="text-[14px] font-semibold text-[#222222]"
            >
              Profile readiness
            </h2>
            <p className="mt-0.5 text-[11.5px] text-[#555555]">
              {readiness.completedCoreSections} of{" "}
              {readiness.totalCoreSections} required sections complete
              {" "}
              <span className="mx-1.5">·</span>
              {" "}
              {readiness.optionalSectionsWithContent} of{" "}
              {readiness.totalOptionalSections} optional sections have content
            </p>
          </div>
          <span className="text-[18px] font-bold text-[#0052a5]">
            {readiness.percentage}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Required profile sections complete"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={readiness.percentage}
          className="h-2 overflow-hidden bg-[#e5e7eb]"
        >
          <div
            className="h-full bg-[#337ab7] transition-[width]"
            style={{ width: `${readiness.percentage}%` }}
          />
        </div>

        <details className="border-t border-[#dcdcdc] pt-2">
          <summary className="min-h-10 cursor-pointer py-2 text-[12px] font-semibold text-[#0052a5]">
            Review all {readiness.sections.length} sections
          </summary>
          <ul className="mt-1 space-y-2">
            {readiness.sections.map((section) => {
              const StatusIcon = section.complete
                ? CheckCircle2
                : section.required
                  ? CircleAlert
                  : Circle;

              return (
                <li
                  key={section.id}
                  className="flex flex-col gap-2 border border-[#dcdcdc] bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-2">
                    <StatusIcon
                      aria-hidden="true"
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        section.complete
                          ? "text-[#3c763d]"
                          : section.required
                            ? "text-[#a66a00]"
                            : "text-[#777777]"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold text-[#222222]">
                        {section.label}
                        {" "}
                        <span className="ml-2 text-[10px] font-normal text-[#666666]">
                          {section.required ? "Required" : "Optional"}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#555555]">
                        {section.complete
                          ? "Content added"
                          : section.missing.join(" · ")}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTab(section.id)}
                    className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1 border border-[#adadad] bg-white px-3 text-[11px] font-semibold text-[#0052a5] hover:bg-[#f2f6fa]"
                  >
                    Open section
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        </details>
      </div>
    </section>
  );
}
