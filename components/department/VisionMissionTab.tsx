"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Pencil,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type {
  AccreditationRecord,
  AccreditingBody,
  MissionItem,
  OutcomeKind,
  ProgramOutcomeItem,
  VisionMissionData,
} from "@/types/department";
import { createId } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionCard } from "@/components/layout/SectionCard";
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui";

interface VisionMissionTabProps {
  data: VisionMissionData;
  onChange: (updated: VisionMissionData) => void;
  onNotify: (message: string, tone?: "success" | "info" | "error") => void;
}

const programFilterOptions = [
  { label: "All Programs", value: "ALL" },
  { label: "B.Tech", value: "B.Tech" },
  { label: "M.Tech", value: "M.Tech" },
  { label: "MCA", value: "MCA" },
  { label: "Ph.D.", value: "Ph.D." },
];

const programOptions = programFilterOptions.filter((p) => p.value !== "ALL");

export function VisionMissionTab({
  data,
  onChange,
  onNotify,
}: VisionMissionTabProps) {
  const [visionDraft, setVisionDraft] = useState(data.vision);
  const [programFilter, setProgramFilter] = useState("ALL");
  const [kindFilter, setKindFilter] = useState<string>("ALL");

  // Mission modal
  const [missionModalOpen, setMissionModalOpen] = useState(false);
  const [editingMission, setEditingMission] = useState<MissionItem | null>(null);
  const [missionForm, setMissionForm] = useState({ code: "", statement: "" });

  // Outcome modal
  const [outcomeModalOpen, setOutcomeModalOpen] = useState(false);
  const [editingOutcome, setEditingOutcome] =
    useState<ProgramOutcomeItem | null>(null);
  const [outcomeForm, setOutcomeForm] = useState<{
    kind: OutcomeKind;
    program: string;
    code: string;
    statement: string;
  }>({ kind: "PEO", program: "B.Tech", code: "", statement: "" });

  // Accreditation modal
  const [accModalOpen, setAccModalOpen] = useState(false);
  const [editingAcc, setEditingAcc] = useState<AccreditationRecord | null>(null);
  const [accForm, setAccForm] = useState<{
    programName: string;
    body: AccreditingBody;
    status: "Accredited" | "In Progress" | "Expired";
    validityPeriod: string;
    remarks: string;
  }>({
    programName: "",
    body: "NBA",
    status: "Accredited",
    validityPeriod: "",
    remarks: "",
  });

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "mission" | "outcome" | "accreditation";
    id: string;
    label: string;
  } | null>(null);

  const handleSaveVision = () => {
    onChange({ ...data, vision: visionDraft });
    onNotify("Department vision statement saved.");
  };

  /* Mission CRUD + Reorder */
  const openAddMission = () => {
    setEditingMission(null);
    setMissionForm({ code: `M${data.missions.length + 1}`, statement: "" });
    setMissionModalOpen(true);
  };

  const openEditMission = (item: MissionItem) => {
    setEditingMission(item);
    setMissionForm({ code: item.code, statement: item.statement });
    setMissionModalOpen(true);
  };

  const saveMission = (e: FormEvent) => {
    e.preventDefault();
    if (!missionForm.statement.trim()) return;
    if (editingMission) {
      onChange({
        ...data,
        missions: data.missions.map((m) =>
          m.id === editingMission.id ? { ...m, ...missionForm } : m
        ),
      });
      onNotify("Mission statement updated.");
    } else {
      onChange({
        ...data,
        missions: [
          ...data.missions,
          { id: createId("m"), ...missionForm },
        ],
      });
      onNotify("Mission statement added.");
    }
    setMissionModalOpen(false);
  };

  const moveMission = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= data.missions.length) return;
    const next = [...data.missions];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange({ ...data, missions: next });
  };

  /* Outcome CRUD */
  const openAddOutcome = () => {
    setEditingOutcome(null);
    setOutcomeForm({
      kind: "PEO",
      program: programFilter === "ALL" ? "B.Tech" : programFilter,
      code: "",
      statement: "",
    });
    setOutcomeModalOpen(true);
  };

  const openEditOutcome = (item: ProgramOutcomeItem) => {
    setEditingOutcome(item);
    setOutcomeForm({
      kind: item.kind,
      program: item.program,
      code: item.code,
      statement: item.statement,
    });
    setOutcomeModalOpen(true);
  };

  const saveOutcome = (e: FormEvent) => {
    e.preventDefault();
    if (!outcomeForm.code.trim() || !outcomeForm.statement.trim()) return;
    if (editingOutcome) {
      onChange({
        ...data,
        outcomes: data.outcomes.map((o) =>
          o.id === editingOutcome.id ? { ...o, ...outcomeForm } : o
        ),
      });
      onNotify(`${outcomeForm.kind} item updated.`);
    } else {
      onChange({
        ...data,
        outcomes: [...data.outcomes, { id: createId("po"), ...outcomeForm }],
      });
      onNotify(`${outcomeForm.kind} item added.`);
    }
    setOutcomeModalOpen(false);
  };

  /* Accreditation CRUD */
  const openAddAcc = () => {
    setEditingAcc(null);
    setAccForm({
      programName: "",
      body: "NBA",
      status: "Accredited",
      validityPeriod: "",
      remarks: "",
    });
    setAccModalOpen(true);
  };

  const openEditAcc = (record: AccreditationRecord) => {
    setEditingAcc(record);
    setAccForm({
      programName: record.programName,
      body: record.body,
      status: record.status,
      validityPeriod: record.validityPeriod,
      remarks: record.remarks ?? "",
    });
    setAccModalOpen(true);
  };

  const saveAcc = (e: FormEvent) => {
    e.preventDefault();
    if (!accForm.programName.trim() || !accForm.validityPeriod.trim()) return;
    if (editingAcc) {
      onChange({
        ...data,
        accreditations: data.accreditations.map((a) =>
          a.id === editingAcc.id ? { ...a, ...accForm } : a
        ),
      });
      onNotify("Accreditation record updated.");
    } else {
      onChange({
        ...data,
        accreditations: [
          ...data.accreditations,
          { id: createId("acc"), ...accForm },
        ],
      });
      onNotify("Accreditation record added.");
    }
    setAccModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "mission") {
      onChange({
        ...data,
        missions: data.missions.filter((m) => m.id !== deleteTarget.id),
      });
      onNotify("Mission statement deleted.");
    } else if (deleteTarget.kind === "outcome") {
      onChange({
        ...data,
        outcomes: data.outcomes.filter((o) => o.id !== deleteTarget.id),
      });
      onNotify("Outcome entry deleted.");
    } else {
      onChange({
        ...data,
        accreditations: data.accreditations.filter(
          (a) => a.id !== deleteTarget.id
        ),
      });
      onNotify("Accreditation record deleted.");
    }
    setDeleteTarget(null);
  };

  const filteredOutcomes = data.outcomes.filter((item) => {
    const matchProgram =
      programFilter === "ALL" || item.program === programFilter;
    const matchKind = kindFilter === "ALL" || item.kind === kindFilter;
    return matchProgram && matchKind;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vision, Mission & NBA"
        description="Maintain official vision and mission statements, program educational objectives (PEOs, POs, PSOs), and accreditation history."
      />

      <SectionCard
        title="Department Vision"
        description="Displayed prominently on the department page and accreditation reports."
        actions={
          <Button
            size="sm"
            leftIcon={<Save className="h-3.5 w-3.5" />}
            onClick={handleSaveVision}
          >
            Save Vision
          </Button>
        }
      >
        <Textarea
          rows={4}
          value={visionDraft}
          onChange={(e) => setVisionDraft(e.target.value)}
          placeholder="Enter the department's vision statement..."
        />
      </SectionCard>

      <SectionCard
        title="Mission Statements"
        description="Use the arrow buttons to reorder statements as they should appear on the website."
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddMission}
          >
            Add Mission
          </Button>
        }
      >
        {data.missions.length === 0 ? (
          <EmptyState
            title="No mission statements added"
            description="Add the department's mission statements (M1, M2, ...)."
            action={
              <Button size="sm" onClick={openAddMission}>
                Add First Mission
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {data.missions.map((item, index) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 sm:flex-row sm:items-start rounded-lg border border-slate-200 bg-slate-50/50 p-4"
              >
                <Badge variant="navy" className="w-fit shrink-0">
                  {item.code}
                </Badge>
                <p className="flex-1 text-sm leading-relaxed text-slate-700">
                  {item.statement}
                </p>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Move up"
                    disabled={index === 0}
                    onClick={() => moveMission(index, -1)}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Move down"
                    disabled={index === data.missions.length - 1}
                    onClick={() => moveMission(index, 1)}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Edit mission"
                    onClick={() => openEditMission(item)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete mission"
                    onClick={() =>
                      setDeleteTarget({
                        kind: "mission",
                        id: item.id,
                        label: item.code,
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="PEOs, POs & PSOs"
        description="Filter outcomes by degree program or category."
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddOutcome}
          >
            Add Outcome
          </Button>
        }
      >
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-lg">
          <Select
            label="Filter by Program"
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            options={programFilterOptions}
          />
          <Select
            label="Filter by Type"
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            options={[
              { label: "All (PEO, PO, PSO)", value: "ALL" },
              { label: "PEO", value: "PEO" },
              { label: "PO", value: "PO" },
              { label: "PSO", value: "PSO" },
            ]}
          />
        </div>

        {filteredOutcomes.length === 0 ? (
          <EmptyState
            title="No outcomes match this filter"
            description="Try changing the program filter or add a new PEO, PO, or PSO entry."
          />
        ) : (
          <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
            {filteredOutcomes.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 sm:flex-row sm:items-start p-4 bg-white"
              >
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="navy">{item.code}</Badge>
                  <Badge variant="neutral">{item.program}</Badge>
                  <Badge variant="info">{item.kind}</Badge>
                </div>
                <p className="flex-1 text-sm text-slate-700 leading-relaxed">
                  {item.statement}
                </p>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Edit outcome"
                    onClick={() => openEditOutcome(item)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete outcome"
                    onClick={() =>
                      setDeleteTarget({
                        kind: "outcome",
                        id: item.id,
                        label: `${item.program} ${item.code}`,
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Accreditation History"
        description="Track NBA and NAAC accreditation status and validity periods."
        contentClassName="p-0 sm:p-0"
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddAcc}
          >
            Add Record
          </Button>
        }
      >
        {data.accreditations.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No accreditation records"
              description="Add NBA or NAAC accreditation entries for department programs."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Program Name</th>
                  <th className="px-4 py-3">Body</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Validity Period</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.accreditations.map((acc) => (
                  <tr key={acc.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900">
                        {acc.programName}
                      </p>
                      {acc.remarks && (
                        <p className="text-xs text-slate-500 mt-0.5">
                          {acc.remarks}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="navy">{acc.body}</Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          acc.status === "Accredited"
                            ? "success"
                            : acc.status === "In Progress"
                              ? "warning"
                              : "danger"
                        }
                      >
                        {acc.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {acc.validityPeriod}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit accreditation"
                          onClick={() => openEditAcc(acc)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete accreditation"
                          onClick={() =>
                            setDeleteTarget({
                              kind: "accreditation",
                              id: acc.id,
                              label: acc.programName,
                            })
                          }
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Mission Modal */}
      <Modal
        open={missionModalOpen}
        onClose={() => setMissionModalOpen(false)}
        title={editingMission ? "Edit Mission Statement" : "Add Mission Statement"}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setMissionModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="mission-form">
              Save Mission
            </Button>
          </>
        }
      >
        <form id="mission-form" onSubmit={saveMission} className="space-y-4">
          <Input
            label="Code"
            required
            value={missionForm.code}
            onChange={(e) =>
              setMissionForm((prev) => ({ ...prev, code: e.target.value }))
            }
            placeholder="e.g., M1"
          />
          <Textarea
            label="Mission Statement"
            required
            rows={4}
            value={missionForm.statement}
            onChange={(e) =>
              setMissionForm((prev) => ({ ...prev, statement: e.target.value }))
            }
          />
        </form>
      </Modal>

      {/* Outcome Modal */}
      <Modal
        open={outcomeModalOpen}
        onClose={() => setOutcomeModalOpen(false)}
        title={editingOutcome ? "Edit Program Outcome" : "Add Program Outcome"}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setOutcomeModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="outcome-form">
              Save Outcome
            </Button>
          </>
        }
      >
        <form id="outcome-form" onSubmit={saveOutcome} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Category"
              value={outcomeForm.kind}
              onChange={(e) =>
                setOutcomeForm((prev) => ({
                  ...prev,
                  kind: e.target.value as OutcomeKind,
                }))
              }
              options={[
                { label: "PEO", value: "PEO" },
                { label: "PO", value: "PO" },
                { label: "PSO", value: "PSO" },
              ]}
            />
            <Select
              label="Program"
              value={outcomeForm.program}
              onChange={(e) =>
                setOutcomeForm((prev) => ({ ...prev, program: e.target.value }))
              }
              options={programOptions}
            />
          </div>
          <Input
            label="Code"
            required
            value={outcomeForm.code}
            onChange={(e) =>
              setOutcomeForm((prev) => ({ ...prev, code: e.target.value }))
            }
            placeholder="e.g., PEO1, PO2, PSO1"
          />
          <Textarea
            label="Statement"
            required
            rows={4}
            value={outcomeForm.statement}
            onChange={(e) =>
              setOutcomeForm((prev) => ({ ...prev, statement: e.target.value }))
            }
          />
        </form>
      </Modal>

      {/* Accreditation Modal */}
      <Modal
        open={accModalOpen}
        onClose={() => setAccModalOpen(false)}
        title={editingAcc ? "Edit Accreditation Record" : "Add Accreditation Record"}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setAccModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="acc-form">
              Save Record
            </Button>
          </>
        }
      >
        <form id="acc-form" onSubmit={saveAcc} className="space-y-4">
          <Input
            label="Program Name"
            required
            value={accForm.programName}
            onChange={(e) =>
              setAccForm((prev) => ({ ...prev, programName: e.target.value }))
            }
            placeholder="e.g., B.Tech in Computer Science & Engineering"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Accrediting Body"
              value={accForm.body}
              onChange={(e) =>
                setAccForm((prev) => ({
                  ...prev,
                  body: e.target.value as AccreditingBody,
                }))
              }
              options={[
                { label: "NBA", value: "NBA" },
                { label: "NAAC", value: "NAAC" },
              ]}
            />
            <Select
              label="Status"
              value={accForm.status}
              onChange={(e) =>
                setAccForm((prev) => ({
                  ...prev,
                  status: e.target.value as
                    | "Accredited"
                    | "In Progress"
                    | "Expired",
                }))
              }
              options={[
                { label: "Accredited", value: "Accredited" },
                { label: "In Progress", value: "In Progress" },
                { label: "Expired", value: "Expired" },
              ]}
            />
          </div>
          <Input
            label="Validity Period"
            required
            value={accForm.validityPeriod}
            onChange={(e) =>
              setAccForm((prev) => ({
                ...prev,
                validityPeriod: e.target.value,
              }))
            }
            placeholder="e.g., 2023 – 2029"
          />
          <Textarea
            label="Remarks (Optional)"
            rows={2}
            value={accForm.remarks}
            onChange={(e) =>
              setAccForm((prev) => ({ ...prev, remarks: e.target.value }))
            }
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        message={`Are you sure you want to delete "${deleteTarget?.label ?? ""}"? This action cannot be undone.`}
      />
    </div>
  );
}
