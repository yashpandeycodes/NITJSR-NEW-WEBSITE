"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { DepartmentState, DepartmentTabId } from "@/types/department";
import {
  createDepartmentFromDirectoryEntry,
  initialDepartmentDirectory,
  mockDepartmentsBySlug,
} from "@/data/mockDepartment";
import { getDepartmentReadiness } from "@/lib/departmentReadiness";
import {
  loadStoredDepartmentState,
  loadStoredDirectory,
  saveStoredDepartmentState,
} from "@/lib/departmentStore";
import { createId } from "@/lib/utils";
import { PortalShell } from "@/components/layout/PortalShell";
import {
  Badge,
  Button,
  Modal,
  ToastContainer,
  type ToastMessage,
  type ToastTone,
} from "@/components/ui";
import { OverviewTab } from "./OverviewTab";
import { DepartmentReadinessPanel } from "./DepartmentReadinessPanel";
import { VisionMissionTab } from "./VisionMissionTab";
import { AcademicsTab } from "./AcademicsTab";
import { LabsTab } from "./LabsTab";
import { PeopleTab } from "./PeopleTab";
import { NoticesTab } from "./NoticesTab";
import { ResearchTab } from "./ResearchTab";
import { AlumniTab } from "./AlumniTab";

interface DepartmentPortalClientProps {
  slug: string;
}

type SaveFeedback = {
  status: "idle" | "saved" | "unsaved" | "error";
  savedAt: number | null;
};

export function DepartmentPortalClient({ slug }: DepartmentPortalClientProps) {
  const normalizedSlug = slug.toLowerCase();
  const staticInitial = mockDepartmentsBySlug[normalizedSlug] ?? null;

  const [data, setData] = useState<DepartmentState | null>(staticInitial);
  const dataRef = useRef<DepartmentState | null>(staticInitial);
  const [resolved, setResolved] = useState<boolean>(staticInitial !== null);
  const [saveFeedback, setSaveFeedback] = useState<SaveFeedback>({
    status: "idle",
    savedAt: null,
  });
  const [activeTab, setActiveTab] = useState<DepartmentTabId>("overview");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const overviewSaveRef = useRef<(() => void) | null>(null);

  // On mount, check localStorage for any edited state or newly created department (e.g., MME)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const storedState = loadStoredDepartmentState(normalizedSlug);
      if (storedState) {
        dataRef.current = storedState;
        setData(storedState);
        setSaveFeedback({ status: "saved", savedAt: null });
        setResolved(true);
        return;
      }

      if (mockDepartmentsBySlug[normalizedSlug]) {
        dataRef.current = mockDepartmentsBySlug[normalizedSlug];
        setData(dataRef.current);
        setResolved(true);
        return;
      }

      const directory = loadStoredDirectory(initialDepartmentDirectory);
      const entry = directory.find(
        (d) => d.slug.toLowerCase() === normalizedSlug
      );
      if (entry) {
        dataRef.current = createDepartmentFromDirectoryEntry(entry);
        setData(dataRef.current);
        setResolved(true);
        return;
      }

      dataRef.current = null;
      setData(null);
      setResolved(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [normalizedSlug]);

  const updateData = useCallback(
    (updater: (prev: DepartmentState) => DepartmentState) => {
      const previous = dataRef.current;
      if (!previous) return false;

      const next = updater(previous);
      dataRef.current = next;
      setData(next);

      const saved = saveStoredDepartmentState(normalizedSlug, next);
      setSaveFeedback({
        status: saved ? "saved" : "error",
        savedAt: saved ? Date.now() : null,
      });
      return saved;
    },
    [normalizedSlug]
  );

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

  const handleSaveCurrent = useCallback(() => {
    if (!data) return;
    if (activeTab === "overview") {
      overviewSaveRef.current?.();
      return;
    }

    updateData((current) => current);
  }, [activeTab, data, updateData]);

  const markOverviewDirty = useCallback(() => {
    setSaveFeedback({ status: "unsaved", savedAt: null });
  }, []);

  const registerOverviewSave = useCallback((save: (() => void) | null) => {
    overviewSaveRef.current = save;
  }, []);

  if (!resolved) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-[13px] text-[#333333]">
        Loading department portal...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-[#111111] font-sans">
        <header className="w-full bg-white px-4 py-3 border-b border-[#dcdcdc]">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/nit_logo.png"
              alt="NIT Jamshedpur Logo"
              className="h-16 w-16 object-contain invert"
            />
            <div>
              <h1 className="text-[22px] font-normal text-[#0052a5]">
                Department Admin Portal
              </h1>
              <p className="text-[13px] text-[#111111]">
                National Institute of Technology Jamshedpur, Jamshedpur
              </p>
            </div>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-lg border border-[#c8c8c8] bg-white p-6 text-center space-y-4">
            <h2 className="text-[22px] font-normal text-[#e02020] border-b border-[#cccccc] pb-2">
              Department Not Found
            </h2>
            <p className="text-[13px] text-[#333333] leading-relaxed">
              No department record was found for URL code{" "}
              <strong className="font-mono">{slug}</strong>. It may have been
              removed or not yet created in the Departments Directory.
            </p>
            <div className="pt-2">
              <Link
                href="/admin/department"
                className="inline-block bg-[#337ab7] hover:bg-[#286090] text-white border border-[#2e6da4] rounded-[2px] px-4 py-1.5 text-[13px]"
              >
                &larr; Back to All Departments
              </Link>
            </div>
          </div>
        </main>
        <footer className="w-full px-3 pb-4">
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

  const handleToggleStatus = () => {
    const nextStatus =
      data.overview.status === "Published" ? "Draft" : "Published";
    updateData((prev) => ({
      ...prev,
      overview: { ...prev.overview, status: nextStatus },
    }));
    notify(
      `Department page status changed to ${nextStatus}.`,
      nextStatus === "Published" ? "success" : "info"
    );
  };

  const currentHod = data.people.faculty.find(
    (f) => f.id === data.overview.hodFacultyId
  );
  const readiness = getDepartmentReadiness(data);
  const saveMessage =
    saveFeedback.status === "unsaved"
      ? "Unsaved changes"
      : saveFeedback.status === "error"
        ? "Could not save locally"
        : saveFeedback.status === "saved"
          ? saveFeedback.savedAt
            ? `Saved locally at ${new Date(saveFeedback.savedAt).toLocaleTimeString(
                "en-US",
                { hour: "numeric", minute: "2-digit" }
              )}`
            : "Saved locally"
          : "Demo data · edits save in this browser";

  return (
    <>
      <PortalShell
        departmentName={data.overview.name}
        departmentCode={data.overview.shortCode}
        hodName={currentHod?.name ?? "HOD"}
        backHref="/admin/department"
        backLabel="← All Departments"
        status={data.overview.status}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onToggleStatus={handleToggleStatus}
        onPreview={() => setPreviewOpen(true)}
        onSave={handleSaveCurrent}
        saveMessage={saveMessage}
        saveStatus={saveFeedback.status}
        onSignOut={() =>
          notify("Sign out is disabled in local demo mode.", "info")
        }
        pendingAlumniCount={data.alumni.pendingUpdates.length}
      >
        <DepartmentReadinessPanel
          readiness={readiness}
          onSelectTab={setActiveTab}
        />

        {activeTab === "overview" && (
          <OverviewTab
            key={`overview-${normalizedSlug}`}
            data={data.overview}
            faculty={data.people.faculty}
            onSave={(overview) => updateData((prev) => ({ ...prev, overview }))}
            onNotify={notify}
            onDirty={markOverviewDirty}
            onRegisterSave={registerOverviewSave}
          />
        )}

        {activeTab === "vision" && (
          <VisionMissionTab
            key={`vision-${normalizedSlug}`}
            data={data.visionMission}
            onChange={(visionMission) =>
              updateData((prev) => ({ ...prev, visionMission }))
            }
            onNotify={notify}
          />
        )}

        {activeTab === "academics" && (
          <AcademicsTab
            key={`academics-${normalizedSlug}`}
            data={data.academics}
            onChange={(academics) =>
              updateData((prev) => ({ ...prev, academics }))
            }
            onNotify={notify}
          />
        )}

        {activeTab === "labs" && (
          <LabsTab
            key={`labs-${normalizedSlug}`}
            labs={data.labs}
            faculty={data.people.faculty}
            onChange={(labs) => updateData((prev) => ({ ...prev, labs }))}
            onNotify={notify}
          />
        )}

        {activeTab === "people" && (
          <PeopleTab
            key={`people-${normalizedSlug}`}
            data={data.people}
            onChange={(people) => updateData((prev) => ({ ...prev, people }))}
            onNotify={notify}
          />
        )}

        {activeTab === "notices" && (
          <NoticesTab
            key={`notices-${normalizedSlug}`}
            data={data.notices}
            onChange={(notices) => updateData((prev) => ({ ...prev, notices }))}
            onNotify={notify}
          />
        )}

        {activeTab === "research" && (
          <ResearchTab
            key={`research-${normalizedSlug}`}
            data={data.research}
            autoFacultyCount={data.people.faculty.length}
            autoScholarsCount={data.people.scholars.length}
            onChange={(research) =>
              updateData((prev) => ({ ...prev, research }))
            }
            onNotify={notify}
          />
        )}

        {activeTab === "alumni" && (
          <AlumniTab
            key={`alumni-${normalizedSlug}`}
            data={data.alumni}
            onChange={(alumni) => updateData((prev) => ({ ...prev, alumni }))}
            onNotify={notify}
          />
        )}
      </PortalShell>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Department Public Page Preview"
        description={`Snapshot of /departments/${data.overview.slug}`}
        size="lg"
        footer={
          <Button variant="outline" onClick={() => setPreviewOpen(false)}>
            Close Preview
          </Button>
        }
      >
        <div className="space-y-4">
          {data.overview.heroBanner && (
            <div className="overflow-hidden border border-[#cccccc]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.overview.heroBanner.url}
                alt={data.overview.name}
                className="h-44 w-full object-cover"
              />
            </div>
          )}

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="navy">{data.overview.category}</Badge>
              <Badge variant="neutral">
                Est. {data.overview.establishedYear}
              </Badge>
              <Badge
                variant={
                  data.overview.status === "Published" ? "success" : "warning"
                }
              >
                {data.overview.status}
              </Badge>
            </div>
            <h3 className="text-lg font-bold text-[#0052a5]">
              {data.overview.name}
            </h3>
            <p className="text-[13px] text-[#333333] leading-relaxed">
              {data.overview.shortIntro}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="border border-[#cccccc] bg-[#f8f9fa] p-3 text-center">
              <p className="text-lg font-bold text-[#111111]">
                {data.academics.programs.length}
              </p>
              <p className="text-[11px] text-[#555555]">Programs</p>
            </div>
            <div className="border border-[#cccccc] bg-[#f8f9fa] p-3 text-center">
              <p className="text-lg font-bold text-[#111111]">
                {data.labs.length}
              </p>
              <p className="text-[11px] text-[#555555]">Labs</p>
            </div>
            <div className="border border-[#cccccc] bg-[#f8f9fa] p-3 text-center">
              <p className="text-lg font-bold text-[#111111]">
                {data.people.faculty.length}
              </p>
              <p className="text-[11px] text-[#555555]">Faculty</p>
            </div>
            <div className="border border-[#cccccc] bg-[#f8f9fa] p-3 text-center">
              <p className="text-lg font-bold text-[#111111]">
                {data.alumni.directory.length}
              </p>
              <p className="text-[11px] text-[#555555]">Alumni</p>
            </div>
          </div>

          {currentHod && (
            <div className="border border-[#cccccc] bg-[#f8f9fa] p-3.5 space-y-1">
              <p className="text-[11px] font-bold uppercase text-[#555555]">
                Message from the HOD — {currentHod.name}
              </p>
              <p className="text-[13px] leading-relaxed text-[#222222]">
                {data.overview.hodMessage}
              </p>
            </div>
          )}

          <div className="text-[11.5px] text-[#555555] border-t border-[#cccccc] pt-2.5">
            {data.overview.buildingAddress} · {data.overview.officeEmail} ·{" "}
            {data.overview.officePhone}
          </div>
        </div>
      </Modal>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
