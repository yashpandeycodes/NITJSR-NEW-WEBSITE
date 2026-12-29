"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Check,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  AlumniData,
  AlumniRecord,
  AlumniTestimonial,
  PendingAlumniUpdate,
  UploadedFile,
} from "@/types/department";
import { cn, createId, formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionCard } from "@/components/layout/SectionCard";
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  FileUpload,
  Input,
  Modal,
  Select,
  Textarea,
  Toggle,
} from "@/components/ui";
import { AlumniModal, type AlumniFormState } from "./AlumniModal";

interface AlumniTabProps {
  data: AlumniData;
  onChange: (updated: AlumniData) => void;
  onNotify: (message: string, tone?: "success" | "info" | "error") => void;
}

type AlumniSubTab = "directory" | "testimonials" | "pending";

const emptyAlumniForm: AlumniFormState = {
  fullName: "",
  photo: null,
  degree: "B.Tech",
  graduationYear: "2020",
  rollNo: "",
  careerTrack: "Industry",
  currentRole: "",
  currentOrganization: "",
  currentLocation: "",
  previousOrganizations: [],
  bio: "",
  linkedInUrl: "",
  scholarUrl: "",
  email: "",
  phone: "",
  showContactPublicly: false,
  isNotable: false,
  displayOrder: 1,
  status: "Published",
};

export function AlumniTab({ data, onChange, onNotify }: AlumniTabProps) {
  const [subTab, setSubTab] = useState<AlumniSubTab>("directory");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [degreeFilter, setDegreeFilter] = useState("ALL");
  const [trackFilter, setTrackFilter] = useState("ALL");
  const [locationFilter, setLocationFilter] = useState("ALL");
  const [notableOnly, setNotableOnly] = useState(false);

  // Directory Modal
  const [alumniModalOpen, setAlumniModalOpen] = useState(false);
  const [editingAlumniId, setEditingAlumniId] = useState<string | null>(null);
  const [alumniInitialValues, setAlumniInitialValues] =
    useState<AlumniFormState>(emptyAlumniForm);
  const [modalKey, setModalKey] = useState(0);

  // CSV Import Modal
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvFile, setCsvFile] = useState<UploadedFile | null>(null);

  // Testimonials Modal
  const [tesModalOpen, setTesModalOpen] = useState(false);
  const [editingTes, setEditingTes] = useState<AlumniTestimonial | null>(null);
  const [tesForm, setTesForm] = useState({
    alumnusName: "",
    batch: "",
    quote: "",
    date: new Date().toISOString().slice(0, 10),
    showOnDepartmentPage: true,
  });

  // Edit Pending Update Modal
  const [editingUpdate, setEditingUpdate] =
    useState<PendingAlumniUpdate | null>(null);
  const [updateForm, setUpdateForm] = useState({
    newRole: "",
    newOrganization: "",
    newLocation: "",
  });

  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "alumni" | "testimonial";
    id: string;
    label: string;
  } | null>(null);

  const uniqueYears = useMemo(
    () =>
      Array.from(new Set(data.directory.map((a) => a.graduationYear))).sort(
        (a, b) => b.localeCompare(a)
      ),
    [data.directory]
  );

  const uniqueLocations = useMemo(
    () =>
      Array.from(
        new Set(data.directory.map((a) => a.currentLocation).filter(Boolean))
      ).sort(),
    [data.directory]
  );

  const filteredDirectory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...data.directory]
      .filter((item) => {
        if (notableOnly && !item.isNotable) return false;
        if (yearFilter !== "ALL" && item.graduationYear !== yearFilter)
          return false;
        if (degreeFilter !== "ALL" && item.degree !== degreeFilter)
          return false;
        if (trackFilter !== "ALL" && item.careerTrack !== trackFilter)
          return false;
        if (locationFilter !== "ALL" && item.currentLocation !== locationFilter)
          return false;
        if (!q) return true;
        return (
          item.fullName.toLowerCase().includes(q) ||
          item.currentOrganization.toLowerCase().includes(q) ||
          item.currentRole.toLowerCase().includes(q) ||
          item.rollNo.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [
    data.directory,
    searchQuery,
    yearFilter,
    degreeFilter,
    trackFilter,
    locationFilter,
    notableOnly,
  ]);

  /* Directory Handlers */
  const openAddAlumni = () => {
    setEditingAlumniId(null);
    setAlumniInitialValues({
      ...emptyAlumniForm,
      displayOrder: data.directory.length + 1,
    });
    setModalKey((k) => k + 1);
    setAlumniModalOpen(true);
  };

  const openEditAlumni = (record: AlumniRecord) => {
    const { id, ...rest } = record;
    setEditingAlumniId(id);
    setAlumniInitialValues(rest);
    setModalKey((k) => k + 1);
    setAlumniModalOpen(true);
  };

  const handleSaveAlumni = (values: AlumniFormState) => {
    if (editingAlumniId) {
      onChange({
        ...data,
        directory: data.directory.map((a) =>
          a.id === editingAlumniId ? { id: editingAlumniId, ...values } : a
        ),
      });
      onNotify("Alumnus profile updated.");
    } else {
      onChange({
        ...data,
        directory: [{ id: createId("alu"), ...values }, ...data.directory],
      });
      onNotify("New alumnus added to directory.");
    }
    setAlumniModalOpen(false);
  };

  const handleCsvImport = () => {
    if (!csvFile) {
      onNotify("Please select a CSV file first.", "error");
      return;
    }
    onNotify(
      `Queued "${csvFile.name}" for validation (UI demo — backend import will run here).`,
      "info"
    );
    setCsvFile(null);
    setCsvModalOpen(false);
  };

  /* Testimonial Handlers */
  const openAddTes = () => {
    setEditingTes(null);
    setTesForm({
      alumnusName: "",
      batch: "",
      quote: "",
      date: new Date().toISOString().slice(0, 10),
      showOnDepartmentPage: true,
    });
    setTesModalOpen(true);
  };

  const openEditTes = (item: AlumniTestimonial) => {
    setEditingTes(item);
    setTesForm({
      alumnusName: item.alumnusName,
      batch: item.batch,
      quote: item.quote,
      date: item.date,
      showOnDepartmentPage: item.showOnDepartmentPage,
    });
    setTesModalOpen(true);
  };

  const saveTestimonial = (e: FormEvent) => {
    e.preventDefault();
    if (!tesForm.alumnusName.trim() || !tesForm.quote.trim()) return;
    if (editingTes) {
      onChange({
        ...data,
        testimonials: data.testimonials.map((t) =>
          t.id === editingTes.id ? { ...t, ...tesForm } : t
        ),
      });
      onNotify("Testimonial updated.");
    } else {
      onChange({
        ...data,
        testimonials: [
          { id: createId("tes"), ...tesForm },
          ...data.testimonials,
        ],
      });
      onNotify("Testimonial added.");
    }
    setTesModalOpen(false);
  };

  /* Pending Update Handlers */
  const approveUpdate = (
    update: PendingAlumniUpdate,
    overrides?: { newRole: string; newOrganization: string; newLocation: string }
  ) => {
    const finalRole = overrides?.newRole ?? update.newRole;
    const finalOrg = overrides?.newOrganization ?? update.newOrganization;
    const finalLoc = overrides?.newLocation ?? update.newLocation;

    onChange({
      ...data,
      directory: data.directory.map((a) =>
        a.id === update.alumniId
          ? {
              ...a,
              currentRole: finalRole,
              currentOrganization: finalOrg,
              currentLocation: finalLoc,
              previousOrganizations:
                a.currentOrganization && a.currentOrganization !== finalOrg
                  ? Array.from(
                      new Set([...a.previousOrganizations, a.currentOrganization])
                    )
                  : a.previousOrganizations,
            }
          : a
      ),
      pendingUpdates: data.pendingUpdates.filter((u) => u.id !== update.id),
    });
    onNotify(`Approved update for ${update.alumnusName}.`);
  };

  const rejectUpdate = (update: PendingAlumniUpdate) => {
    onChange({
      ...data,
      pendingUpdates: data.pendingUpdates.filter((u) => u.id !== update.id),
    });
    onNotify(`Rejected update for ${update.alumnusName}.`, "info");
  };

  const openEditUpdate = (update: PendingAlumniUpdate) => {
    setEditingUpdate(update);
    setUpdateForm({
      newRole: update.newRole,
      newOrganization: update.newOrganization,
      newLocation: update.newLocation,
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "alumni") {
      onChange({
        ...data,
        directory: data.directory.filter((a) => a.id !== deleteTarget.id),
      });
      onNotify("Alumnus record deleted.");
    } else {
      onChange({
        ...data,
        testimonials: data.testimonials.filter((t) => t.id !== deleteTarget.id),
      });
      onNotify("Testimonial deleted.");
    }
    setDeleteTarget(null);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setYearFilter("ALL");
    setDegreeFilter("ALL");
    setTrackFilter("ALL");
    setLocationFilter("ALL");
    setNotableOnly(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Alumni Network"
        description="Manage the department alumni directory, featured testimonials, and review self-submitted alumni profile updates."
      />

      {/* Sub-tab navigation */}
      <div className="flex flex-wrap gap-1 border-b border-slate-200">
        {[
          {
            id: "directory" as const,
            label: "Alumni Directory",
            count: data.directory.length,
          },
          {
            id: "testimonials" as const,
            label: "Testimonials",
            count: data.testimonials.length,
          },
          {
            id: "pending" as const,
            label: "Pending Updates Queue",
            count: data.pendingUpdates.length,
            highlight: data.pendingUpdates.length > 0,
          },
        ].map((tab) => {
          const isActive = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap",
                isActive
                  ? "border-[#1e3a5f] text-[#1e3a5f]"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              )}
            >
              {tab.label}
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-semibold",
                  tab.highlight
                    ? "bg-amber-100 text-amber-800"
                    : "bg-slate-100 text-slate-600"
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sub-tab A: Directory */}
      {subTab === "directory" && (
        <SectionCard
          title="Alumni Directory"
          description="Search, filter, import via CSV, and maintain published or draft alumni profiles."
          contentClassName="p-0 sm:p-0"
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Upload className="h-3.5 w-3.5" />}
                onClick={() => setCsvModalOpen(true)}
              >
                Bulk Import CSV
              </Button>
              <Button
                size="sm"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
                onClick={openAddAlumni}
              >
                Add Alumnus
              </Button>
            </>
          }
        >
          {/* Filter bar */}
          <div className="border-b border-slate-200 bg-slate-50/40 p-4 sm:px-6 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="relative sm:col-span-2 lg:col-span-2">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, company, role, or roll no..."
                  className="block w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1e3a5f] focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/15"
                />
              </div>
              <Select
                aria-label="Filter by batch year"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                options={[
                  { label: "All Batch Years", value: "ALL" },
                  ...uniqueYears.map((y) => ({ label: y, value: y })),
                ]}
              />
              <Select
                aria-label="Filter by degree"
                value={degreeFilter}
                onChange={(e) => setDegreeFilter(e.target.value)}
                options={[
                  { label: "All Degrees", value: "ALL" },
                  { label: "B.Tech", value: "B.Tech" },
                  { label: "M.Tech", value: "M.Tech" },
                  { label: "MCA", value: "MCA" },
                  { label: "M.Sc", value: "M.Sc" },
                  { label: "Ph.D.", value: "Ph.D." },
                  { label: "B.E./B.Sc. Engg.", value: "B.E./B.Sc. Engg." },
                ]}
              />
              <Select
                aria-label="Filter by career track"
                value={trackFilter}
                onChange={(e) => setTrackFilter(e.target.value)}
                options={[
                  { label: "All Tracks", value: "ALL" },
                  { label: "Industry", value: "Industry" },
                  { label: "Higher Studies", value: "Higher Studies" },
                  { label: "Academia", value: "Academia" },
                  { label: "Entrepreneurship", value: "Entrepreneurship" },
                  { label: "Govt/PSU", value: "Govt/PSU" },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-4">
                <div className="w-56">
                  <Select
                    aria-label="Filter by location"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    options={[
                      { label: "All Locations", value: "ALL" },
                      ...uniqueLocations.map((loc) => ({
                        label: loc,
                        value: loc,
                      })),
                    ]}
                  />
                </div>
                <Toggle
                  checked={notableOnly}
                  onChange={setNotableOnly}
                  label="Notable Only"
                />
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-[#1e3a5f] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          </div>

          {filteredDirectory.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No matching alumni records"
                description="Adjust your search query or filters, or add a new alumnus."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Alumnus</th>
                    <th className="px-4 py-3">Batch</th>
                    <th className="px-4 py-3">Current Role & Organization</th>
                    <th className="px-4 py-3">Track & Location</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredDirectory.map((alu) => (
                    <tr key={alu.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-slate-900">
                            {alu.fullName}
                          </p>
                          {alu.isNotable && (
                            <span title="Notable Alumnus">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                          <span>{alu.rollNo || "No Roll No."}</span>
                          {alu.linkedInUrl && (
                            <a
                              href={alu.linkedInUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-0.5 text-[#1e3a5f] hover:underline"
                            >
                              LinkedIn
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-medium text-slate-800">
                          {alu.degree}
                        </p>
                        <p className="text-xs text-slate-500">
                          Class of {alu.graduationYear}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-900">
                          {alu.currentRole}
                        </p>
                        <p className="text-xs text-slate-600">
                          {alu.currentOrganization}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="navy">{alu.careerTrack}</Badge>
                        <p className="mt-1 text-xs text-slate-500">
                          {alu.currentLocation}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={
                            alu.status === "Published" ? "success" : "warning"
                          }
                        >
                          {alu.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Edit alumnus"
                            onClick={() => openEditAlumni(alu)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Delete alumnus"
                            onClick={() =>
                              setDeleteTarget({
                                kind: "alumni",
                                id: alu.id,
                                label: alu.fullName,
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
      )}

      {/* Sub-tab B: Testimonials */}
      {subTab === "testimonials" && (
        <SectionCard
          title="Alumni Testimonials"
          description="Curate quotes displayed on the department's public landing page."
          actions={
            <Button
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={openAddTes}
            >
              Add Testimonial
            </Button>
          }
        >
          {data.testimonials.length === 0 ? (
            <EmptyState
              title="No testimonials added"
              description="Add quotes from notable alumni to inspire prospective students."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {data.testimonials.map((tes) => (
                <div
                  key={tes.id}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {tes.alumnusName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {tes.batch} · {formatDate(tes.date)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit testimonial"
                        onClick={() => openEditTes(tes)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete testimonial"
                        onClick={() =>
                          setDeleteTarget({
                            kind: "testimonial",
                            id: tes.id,
                            label: tes.alumnusName,
                          })
                        }
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                  <blockquote className="text-sm italic leading-relaxed text-slate-700 border-l-2 border-[#1e3a5f]/30 pl-3 flex-1">
                    &ldquo;{tes.quote}&rdquo;
                  </blockquote>
                  <div className="pt-2 border-t border-slate-100">
                    <Toggle
                      checked={tes.showOnDepartmentPage}
                      onChange={(showOnDepartmentPage) => {
                        onChange({
                          ...data,
                          testimonials: data.testimonials.map((item) =>
                            item.id === tes.id
                              ? { ...item, showOnDepartmentPage }
                              : item
                          ),
                        });
                      }}
                      label="Show on Department Page"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {/* Sub-tab C: Pending Updates Queue */}
      {subTab === "pending" && (
        <SectionCard
          title="Pending Updates Queue"
          description="Review self-submitted updates from alumni before they overwrite live directory entries."
        >
          {data.pendingUpdates.length === 0 ? (
            <EmptyState
              title="All caught up"
              description="There are no pending alumni profile updates awaiting review."
            />
          ) : (
            <div className="space-y-4">
              {data.pendingUpdates.map((upd) => (
                <div
                  key={upd.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-slate-900">
                          {upd.alumnusName}
                        </h3>
                        <Badge variant="neutral">{upd.batch}</Badge>
                        <Badge variant="warning">Pending Review</Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Submitted on {formatDate(upd.submittedDate)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        leftIcon={<Check className="h-3.5 w-3.5" />}
                        onClick={() => approveUpdate(upd)}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Pencil className="h-3.5 w-3.5" />}
                        onClick={() => openEditUpdate(upd)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        leftIcon={<X className="h-3.5 w-3.5" />}
                        onClick={() => rejectUpdate(upd)}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {[
                      { label: "Role", oldVal: upd.oldRole, newVal: upd.newRole },
                      {
                        label: "Organization",
                        oldVal: upd.oldOrganization,
                        newVal: upd.newOrganization,
                      },
                      {
                        label: "Location",
                        oldVal: upd.oldLocation,
                        newVal: upd.newLocation,
                      },
                    ].map((diff) => (
                      <div
                        key={diff.label}
                        className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs space-y-1.5"
                      >
                        <p className="font-semibold uppercase tracking-wider text-slate-500">
                          {diff.label}
                        </p>
                        <p className="text-slate-500 line-through">
                          {diff.oldVal}
                        </p>
                        <p className="flex items-center gap-1.5 font-medium text-emerald-700">
                          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                          {diff.newVal}
                        </p>
                      </div>
                    ))}
                  </div>

                  {upd.note && (
                    <p className="text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                      <span className="font-medium text-slate-700">Note:</span>{" "}
                      {upd.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {/* Alumni Add/Edit Modal */}
      <AlumniModal
        key={modalKey}
        open={alumniModalOpen}
        onClose={() => setAlumniModalOpen(false)}
        title={editingAlumniId ? "Edit Alumnus Profile" : "Add New Alumnus"}
        initialValues={alumniInitialValues}
        onSubmit={handleSaveAlumni}
      />

      {/* CSV Import Modal */}
      <Modal
        open={csvModalOpen}
        onClose={() => setCsvModalOpen(false)}
        title="Bulk Import Alumni (CSV)"
        description="Upload a formatted spreadsheet of alumni records to add or update entries in bulk."
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setCsvModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCsvImport}>Upload & Preview</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 space-y-2">
            <p className="font-medium text-slate-800">Expected CSV Columns:</p>
            <p className="font-mono text-[11px] text-slate-700">
              fullName, degree, graduationYear, rollNo, careerTrack, currentRole,
              currentOrganization, currentLocation, email, linkedInUrl
            </p>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={() =>
                onNotify("Sample CSV template download triggered.", "info")
              }
            >
              Download Sample CSV
            </Button>
          </div>
          <FileUpload
            label="Select CSV File"
            accept=".csv,text/csv"
            previewType="file"
            helperText="Maximum file size: 5 MB (.csv)"
            value={csvFile}
            onChange={setCsvFile}
          />
        </div>
      </Modal>

      {/* Testimonial Modal */}
      <Modal
        open={tesModalOpen}
        onClose={() => setTesModalOpen(false)}
        title={editingTes ? "Edit Testimonial" : "Add Testimonial"}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setTesModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="tes-form">
              Save Testimonial
            </Button>
          </>
        }
      >
        <form id="tes-form" onSubmit={saveTestimonial} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Alumnus Name"
              required
              value={tesForm.alumnusName}
              onChange={(e) =>
                setTesForm((prev) => ({ ...prev, alumnusName: e.target.value }))
              }
            />
            <Input
              label="Batch"
              required
              placeholder="e.g., B.Tech 2012"
              value={tesForm.batch}
              onChange={(e) =>
                setTesForm((prev) => ({ ...prev, batch: e.target.value }))
              }
            />
          </div>
          <Input
            label="Date"
            type="date"
            value={tesForm.date}
            onChange={(e) =>
              setTesForm((prev) => ({ ...prev, date: e.target.value }))
            }
          />
          <Textarea
            label="Quote / Message"
            required
            rows={4}
            value={tesForm.quote}
            onChange={(e) =>
              setTesForm((prev) => ({ ...prev, quote: e.target.value }))
            }
          />
          <Toggle
            checked={tesForm.showOnDepartmentPage}
            onChange={(showOnDepartmentPage) =>
              setTesForm((prev) => ({ ...prev, showOnDepartmentPage }))
            }
            label="Show on Department Page"
          />
        </form>
      </Modal>

      {/* Edit Pending Update Modal */}
      <Modal
        open={Boolean(editingUpdate)}
        onClose={() => setEditingUpdate(null)}
        title="Edit & Approve Alumni Update"
        description={
          editingUpdate
            ? `Review changes submitted by ${editingUpdate.alumnusName} (${editingUpdate.batch})`
            : undefined
        }
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditingUpdate(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!editingUpdate) return;
                approveUpdate(editingUpdate, updateForm);
                setEditingUpdate(null);
              }}
            >
              Save & Approve
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="New Role"
            value={updateForm.newRole}
            onChange={(e) =>
              setUpdateForm((prev) => ({ ...prev, newRole: e.target.value }))
            }
          />
          <Input
            label="New Organization"
            value={updateForm.newOrganization}
            onChange={(e) =>
              setUpdateForm((prev) => ({
                ...prev,
                newOrganization: e.target.value,
              }))
            }
          />
          <Input
            label="New Location"
            value={updateForm.newLocation}
            onChange={(e) =>
              setUpdateForm((prev) => ({
                ...prev,
                newLocation: e.target.value,
              }))
            }
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        message={`Are you sure you want to delete "${deleteTarget?.label ?? ""}"?`}
      />
    </div>
  );
}
