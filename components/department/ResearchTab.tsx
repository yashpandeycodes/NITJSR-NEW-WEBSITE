"use client";

import { useState, type FormEvent } from "react";
import { ExternalLink, Pencil, Plus, Save, Trash2 } from "lucide-react";
import type {
  ClubRecord,
  GalleryCategory,
  GalleryItem,
  ProjectStatus,
  ProjectType,
  ResearchData,
  ResearchProject,
  ThrustArea,
  UploadedFile,
} from "@/types/department";
import { createId, formatDate } from "@/lib/utils";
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

interface ResearchTabProps {
  data: ResearchData;
  autoFacultyCount: number;
  autoScholarsCount: number;
  onChange: (updated: ResearchData) => void;
  onNotify: (message: string, tone?: "success" | "info" | "error") => void;
}

export function ResearchTab({
  data,
  autoFacultyCount,
  autoScholarsCount,
  onChange,
  onNotify,
}: ResearchTabProps) {
  const [statsDraft, setStatsDraft] = useState(data.stats);

  // Project filters & modal
  const [projectStatusFilter, setProjectStatusFilter] = useState<string>("ALL");
  const [projectTypeFilter, setProjectTypeFilter] = useState<string>("ALL");
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ResearchProject | null>(
    null
  );
  const [projectForm, setProjectForm] = useState<{
    title: string;
    type: ProjectType;
    agency: string;
    pi: string;
    coPis: string;
    startDate: string;
    endDate: string;
    status: ProjectStatus;
    source: "Synced from Faculty" | "Department Entry";
  }>({
    title: "",
    type: "Sponsored",
    agency: "",
    pi: "",
    coPis: "",
    startDate: "",
    endDate: "",
    status: "Ongoing",
    source: "Department Entry",
  });

  // Thrust Area modal
  const [taModalOpen, setTaModalOpen] = useState(false);
  const [editingTa, setEditingTa] = useState<ThrustArea | null>(null);
  const [taForm, setTaForm] = useState({ title: "", description: "" });

  // Club modal
  const [clubModalOpen, setClubModalOpen] = useState(false);
  const [editingClub, setEditingClub] = useState<ClubRecord | null>(null);
  const [clubForm, setClubForm] = useState<{
    name: string;
    logo: UploadedFile | null;
    facultyAdvisor: string;
    description: string;
    socialLink: string;
  }>({
    name: "",
    logo: null,
    facultyAdvisor: "",
    description: "",
    socialLink: "",
  });

  // Gallery modal
  const [galModalOpen, setGalModalOpen] = useState(false);
  const [editingGal, setEditingGal] = useState<GalleryItem | null>(null);
  const [galForm, setGalForm] = useState<{
    title: string;
    date: string;
    category: GalleryCategory;
    description: string;
    image: UploadedFile | null;
  }>({
    title: "",
    date: new Date().toISOString().slice(0, 10),
    category: "Student Achievement",
    description: "",
    image: null,
  });

  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "thrust" | "club" | "gallery" | "project";
    id: string;
    label: string;
  } | null>(null);

  const autoSponsoredCount = data.projects.filter(
    (p) => p.type === "Sponsored"
  ).length;
  const autoConsultancyCount = data.projects.filter(
    (p) => p.type === "Consultancy"
  ).length;

  const displayedStats = statsDraft.manualOverride
    ? statsDraft
    : {
        ...statsDraft,
        ugStudentsCount: data.autoStats.ugStudentsCount,
        pgStudentsCount: data.autoStats.pgStudentsCount,
        doctoralStudentsCount: autoScholarsCount,
        facultyCount: autoFacultyCount,
        publicationsCount: data.autoStats.publicationsCount,
        patentsCount: data.autoStats.patentsCount,
        sponsoredProjectsCount: autoSponsoredCount,
        consultancyProjectsCount: autoConsultancyCount,
      };

  const filteredProjects = data.projects.filter((project) => {
    const matchStatus =
      projectStatusFilter === "ALL" || project.status === projectStatusFilter;
    const matchType =
      projectTypeFilter === "ALL" || project.type === projectTypeFilter;
    return matchStatus && matchType;
  });

  const handleSaveStats = () => {
    onChange({ ...data, stats: displayedStats });
    onNotify(
      statsDraft.manualOverride
        ? "Custom department statistics saved."
        : "Department statistics reset to auto-calculated values."
    );
  };

  /* Thrust Areas */
  const openAddTa = () => {
    setEditingTa(null);
    setTaForm({ title: "", description: "" });
    setTaModalOpen(true);
  };

  const openEditTa = (area: ThrustArea) => {
    setEditingTa(area);
    setTaForm({ title: area.title, description: area.description });
    setTaModalOpen(true);
  };

  const saveTa = (e: FormEvent) => {
    e.preventDefault();
    if (!taForm.title.trim()) return;
    if (editingTa) {
      onChange({
        ...data,
        thrustAreas: data.thrustAreas.map((t) =>
          t.id === editingTa.id ? { ...t, ...taForm } : t
        ),
      });
      onNotify("Research thrust area updated.");
    } else {
      onChange({
        ...data,
        thrustAreas: [
          ...data.thrustAreas,
          { id: createId("ta"), ...taForm },
        ],
      });
      onNotify("Research thrust area added.");
    }
    setTaModalOpen(false);
  };

  /* Clubs */
  const openAddClub = () => {
    setEditingClub(null);
    setClubForm({
      name: "",
      logo: null,
      facultyAdvisor: "",
      description: "",
      socialLink: "",
    });
    setClubModalOpen(true);
  };

  const openEditClub = (club: ClubRecord) => {
    setEditingClub(club);
    setClubForm({
      name: club.name,
      logo: club.logo,
      facultyAdvisor: club.facultyAdvisor,
      description: club.description,
      socialLink: club.socialLink,
    });
    setClubModalOpen(true);
  };

  const saveClub = (e: FormEvent) => {
    e.preventDefault();
    if (!clubForm.name.trim()) return;
    if (editingClub) {
      onChange({
        ...data,
        clubs: data.clubs.map((c) =>
          c.id === editingClub.id ? { ...c, ...clubForm } : c
        ),
      });
      onNotify("Student society updated.");
    } else {
      onChange({
        ...data,
        clubs: [...data.clubs, { id: createId("club"), ...clubForm }],
      });
      onNotify("Student society added.");
    }
    setClubModalOpen(false);
  };

  /* Gallery */
  const openAddGal = () => {
    setEditingGal(null);
    setGalForm({
      title: "",
      date: new Date().toISOString().slice(0, 10),
      category: "Student Achievement",
      description: "",
      image: null,
    });
    setGalModalOpen(true);
  };

  const openEditGal = (item: GalleryItem) => {
    setEditingGal(item);
    setGalForm({
      title: item.title,
      date: item.date,
      category: item.category,
      description: item.description,
      image: item.image,
    });
    setGalModalOpen(true);
  };

  const saveGal = (e: FormEvent) => {
    e.preventDefault();
    if (!galForm.title.trim()) return;
    if (editingGal) {
      onChange({
        ...data,
        gallery: data.gallery.map((g) =>
          g.id === editingGal.id ? { ...g, ...galForm } : g
        ),
      });
      onNotify("Gallery item updated.");
    } else {
      onChange({
        ...data,
        gallery: [{ id: createId("gal"), ...galForm }, ...data.gallery],
      });
      onNotify("Gallery item added.");
    }
    setGalModalOpen(false);
  };

  /* Projects CRUD */
  const openAddProject = () => {
    setEditingProject(null);
    setProjectForm({
      title: "",
      type: "Sponsored",
      agency: "",
      pi: "",
      coPis: "",
      startDate: new Date().toISOString().slice(0, 10),
      endDate: "",
      status: "Ongoing",
      source: "Department Entry",
    });
    setProjectModalOpen(true);
  };

  const openEditProject = (project: ResearchProject) => {
    setEditingProject(project);
    setProjectForm({
      title: project.title,
      type: project.type,
      agency: project.agency,
      pi: project.pi,
      coPis: project.coPis ?? "",
      startDate: project.startDate,
      endDate: project.endDate,
      status: project.status,
      source: project.source,
    });
    setProjectModalOpen(true);
  };

  const saveProject = (e: FormEvent) => {
    e.preventDefault();
    if (!projectForm.title.trim() || !projectForm.agency.trim()) return;
    if (editingProject) {
      onChange({
        ...data,
        projects: data.projects.map((p) =>
          p.id === editingProject.id ? { ...p, ...projectForm } : p
        ),
      });
      onNotify("Research project updated.");
    } else {
      onChange({
        ...data,
        projects: [
          { id: createId("prj"), ...projectForm },
          ...data.projects,
        ],
      });
      onNotify("Research project added.");
    }
    setProjectModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "thrust") {
      onChange({
        ...data,
        thrustAreas: data.thrustAreas.filter((t) => t.id !== deleteTarget.id),
      });
      onNotify("Research area removed.");
    } else if (deleteTarget.kind === "club") {
      onChange({
        ...data,
        clubs: data.clubs.filter((c) => c.id !== deleteTarget.id),
      });
      onNotify("Student club removed.");
    } else if (deleteTarget.kind === "project") {
      onChange({
        ...data,
        projects: data.projects.filter((p) => p.id !== deleteTarget.id),
      });
      onNotify("Research project removed.");
    } else {
      onChange({
        ...data,
        gallery: data.gallery.filter((g) => g.id !== deleteTarget.id),
      });
      onNotify("Gallery item removed.");
    }
    setDeleteTarget(null);
  };

  const statFields: Array<{
    key:
      | "ugStudentsCount"
      | "pgStudentsCount"
      | "doctoralStudentsCount"
      | "facultyCount"
      | "publicationsCount"
      | "patentsCount"
      | "sponsoredProjectsCount"
      | "consultancyProjectsCount";
    label: string;
  }> = [
    { key: "ugStudentsCount", label: "UG Students" },
    { key: "pgStudentsCount", label: "PG Students" },
    { key: "doctoralStudentsCount", label: "Doctoral Students" },
    { key: "facultyCount", label: "Faculties" },
    { key: "publicationsCount", label: "Publications" },
    { key: "patentsCount", label: "Intellectual Property (Patents)" },
    { key: "sponsoredProjectsCount", label: "Sponsored Projects" },
    { key: "consultancyProjectsCount", label: "Consultancy Projects" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Research, Clubs & Gallery"
        description="Highlight core research thrust areas, department impact numbers, student societies, achievements, and event photographs."
      />

      <SectionCard
        title="Department Stats"
        description="Counts are auto-calculated from institute records by default. Enable Manual Override to enter custom values."
        actions={
          <Button
            size="sm"
            leftIcon={<Save className="h-3.5 w-3.5" />}
            onClick={handleSaveStats}
          >
            Save Stats
          </Button>
        }
      >
        <div className="mb-5">
          <Toggle
            checked={statsDraft.manualOverride}
            onChange={(manualOverride) =>
              setStatsDraft((prev) => ({
                ...prev,
                manualOverride,
                ugStudentsCount: data.autoStats.ugStudentsCount,
                pgStudentsCount: data.autoStats.pgStudentsCount,
                doctoralStudentsCount: autoScholarsCount,
                facultyCount: autoFacultyCount,
                publicationsCount: data.autoStats.publicationsCount,
                patentsCount: data.autoStats.patentsCount,
                sponsoredProjectsCount: autoSponsoredCount,
                consultancyProjectsCount: autoConsultancyCount,
              }))
            }
            label="Manual Override"
            description="When enabled, you can type custom figures below."
          />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {statFields.map((field) => (
            <div
              key={field.key}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <p className="text-xs font-medium text-slate-500">
                {field.label}
              </p>
              {statsDraft.manualOverride ? (
                <input
                  type="number"
                  min={0}
                  value={statsDraft[field.key]}
                  onChange={(e) =>
                    setStatsDraft((prev) => ({
                      ...prev,
                      [field.key]: Number(e.target.value) || 0,
                    }))
                  }
                  className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-lg font-semibold text-slate-900 focus:border-[#1e3a5f] focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/15"
                />
              ) : (
                <p className="mt-2 text-2xl font-semibold text-slate-900">
                  {displayedStats[field.key]}
                </p>
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Thrust / Research Areas"
        description="Key research domains featured on the department research page."
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddTa}
          >
            Add Area
          </Button>
        }
      >
        {data.thrustAreas.length === 0 ? (
          <EmptyState
            title="No thrust areas added"
            description="Add major research areas for faculty and scholars."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {data.thrustAreas.map((area) => (
              <div
                key={area.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {area.title}
                  </h3>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Edit research area"
                      onClick={() => openEditTa(area)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete research area"
                      onClick={() =>
                        setDeleteTarget({
                          kind: "thrust",
                          id: area.id,
                          label: area.title,
                        })
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-600" />
                    </Button>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {area.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Sponsored & Consultancy Projects"
        description="Track ongoing and completed externally funded research and industrial consultancy projects."
        contentClassName="p-0 sm:p-0"
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddProject}
          >
            Add Project
          </Button>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            {["ALL", "Ongoing", "Completed"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setProjectStatusFilter(status)}
                className={
                  projectStatusFilter === status
                    ? "rounded-full bg-[#1e3a5f] px-3 py-1 text-xs font-medium text-white cursor-pointer"
                    : "rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                }
              >
                {status === "ALL" ? "All Status" : status}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {["ALL", "Sponsored", "Consultancy"].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setProjectTypeFilter(type)}
                className={
                  projectTypeFilter === type
                    ? "rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-white cursor-pointer"
                    : "rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                }
              >
                {type === "ALL" ? "All Types" : type}
              </button>
            ))}
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No matching projects"
              description="Try changing the status/type filters or add a new sponsored or consultancy project."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Project Title & Agency</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">PI / Co-PI(s)</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 max-w-sm">
                      <p className="font-medium text-slate-900 leading-snug">
                        {project.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{project.agency}</span>
                        <Badge
                          variant={
                            project.source === "Synced from Faculty"
                              ? "info"
                              : "neutral"
                          }
                        >
                          {project.source}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          project.type === "Sponsored" ? "navy" : "warning"
                        }
                      >
                        {project.type}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700">
                      <p className="font-medium text-slate-900">{project.pi}</p>
                      {project.coPis && (
                        <p className="text-slate-500 mt-0.5">
                          Co-PI: {project.coPis}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {formatDate(project.startDate)} –{" "}
                      {formatDate(project.endDate)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          project.status === "Ongoing" ? "success" : "neutral"
                        }
                      >
                        {project.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit project"
                          onClick={() => openEditProject(project)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete project"
                          onClick={() =>
                            setDeleteTarget({
                              kind: "project",
                              id: project.id,
                              label: project.title,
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

      <SectionCard
        title="Departmental Societies & Clubs"
        description="Student technical clubs, societies, and faculty advisors."
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddClub}
          >
            Add Club
          </Button>
        }
      >
        {data.clubs.length === 0 ? (
          <EmptyState
            title="No clubs listed"
            description="Add departmental societies or technical clubs."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.clubs.map((club) => (
              <div
                key={club.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      {club.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Faculty Advisor: {club.facultyAdvisor || "—"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Edit club"
                      onClick={() => openEditClub(club)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete club"
                      onClick={() =>
                        setDeleteTarget({
                          kind: "club",
                          id: club.id,
                          label: club.name,
                        })
                      }
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-slate-600">
                  {club.description}
                </p>
                {club.socialLink && (
                  <a
                    href={club.socialLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-fit items-center gap-1 text-xs font-medium text-[#1e3a5f] hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Website / Social Link
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Achievements & Photo Gallery"
        description="Showcase student achievements, faculty awards, and department events."
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddGal}
          >
            Add Item
          </Button>
        }
      >
        {data.gallery.length === 0 ? (
          <EmptyState
            title="No gallery items yet"
            description="Upload photos of achievements, awards, and events."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.gallery.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white flex flex-col"
              >
                {item.image ? (
                  <div className="h-40 w-full overflow-hidden bg-slate-100 border-b border-slate-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image.url}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-32 items-center justify-center bg-slate-100 border-b border-slate-200 text-xs text-slate-400">
                    No image uploaded
                  </div>
                )}
                <div className="flex flex-1 flex-col p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <Badge
                      variant={
                        item.category === "Faculty Award"
                          ? "success"
                          : item.category === "Event"
                            ? "info"
                            : "navy"
                      }
                    >
                      {item.category}
                    </Badge>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit gallery item"
                        onClick={() => openEditGal(item)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete gallery item"
                        onClick={() =>
                          setDeleteTarget({
                            kind: "gallery",
                            id: item.id,
                            label: item.title,
                          })
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-600" />
                      </Button>
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {formatDate(item.date)}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Project Modal */}
      <Modal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        title={
          editingProject
            ? "Edit Research / Consultancy Project"
            : "Add Research / Consultancy Project"
        }
        size="lg"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setProjectModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" form="project-form">
              Save Project
            </Button>
          </>
        }
      >
        <form id="project-form" onSubmit={saveProject} className="space-y-4">
          <Textarea
            label="Project Title"
            required
            rows={2}
            value={projectForm.title}
            onChange={(e) =>
              setProjectForm((prev) => ({ ...prev, title: e.target.value }))
            }
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Project Type"
              value={projectForm.type}
              onChange={(e) =>
                setProjectForm((prev) => ({
                  ...prev,
                  type: e.target.value as ProjectType,
                }))
              }
              options={[
                { label: "Sponsored", value: "Sponsored" },
                { label: "Consultancy", value: "Consultancy" },
              ]}
            />
            <Select
              label="Status"
              value={projectForm.status}
              onChange={(e) =>
                setProjectForm((prev) => ({
                  ...prev,
                  status: e.target.value as ProjectStatus,
                }))
              }
              options={[
                { label: "Ongoing", value: "Ongoing" },
                { label: "Completed", value: "Completed" },
              ]}
            />
            <Select
              label="Entry Source"
              value={projectForm.source}
              onChange={(e) =>
                setProjectForm((prev) => ({
                  ...prev,
                  source: e.target.value as
                    | "Synced from Faculty"
                    | "Department Entry",
                }))
              }
              options={[
                { label: "Department Entry", value: "Department Entry" },
                { label: "Synced from Faculty", value: "Synced from Faculty" },
              ]}
            />
          </div>
          <Input
            label="Sponsoring Agency / Client"
            required
            value={projectForm.agency}
            onChange={(e) =>
              setProjectForm((prev) => ({ ...prev, agency: e.target.value }))
            }
            placeholder="e.g., SERB (DST), MeitY, Tata Steel Ltd."
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Principal Investigator (PI)"
              required
              value={projectForm.pi}
              onChange={(e) =>
                setProjectForm((prev) => ({ ...prev, pi: e.target.value }))
              }
            />
            <Input
              label="Co-PI(s) (Optional)"
              value={projectForm.coPis}
              onChange={(e) =>
                setProjectForm((prev) => ({ ...prev, coPis: e.target.value }))
              }
            />
            <Input
              label="Start Date"
              type="date"
              value={projectForm.startDate}
              onChange={(e) =>
                setProjectForm((prev) => ({
                  ...prev,
                  startDate: e.target.value,
                }))
              }
            />
            <Input
              label="End Date"
              type="date"
              value={projectForm.endDate}
              onChange={(e) =>
                setProjectForm((prev) => ({ ...prev, endDate: e.target.value }))
              }
            />
          </div>
        </form>
      </Modal>

      {/* Thrust Area Modal */}
      <Modal
        open={taModalOpen}
        onClose={() => setTaModalOpen(false)}
        title={editingTa ? "Edit Research Area" : "Add Research Area"}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setTaModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="ta-form">
              Save Area
            </Button>
          </>
        }
      >
        <form id="ta-form" onSubmit={saveTa} className="space-y-4">
          <Input
            label="Area Title"
            required
            value={taForm.title}
            onChange={(e) =>
              setTaForm((prev) => ({ ...prev, title: e.target.value }))
            }
          />
          <Textarea
            label="Short Description"
            rows={3}
            value={taForm.description}
            onChange={(e) =>
              setTaForm((prev) => ({ ...prev, description: e.target.value }))
            }
          />
        </form>
      </Modal>

      {/* Club Modal */}
      <Modal
        open={clubModalOpen}
        onClose={() => setClubModalOpen(false)}
        title={editingClub ? "Edit Club / Society" : "Add Club / Society"}
        footer={
          <>
            <Button variant="outline" onClick={() => setClubModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="club-form">
              Save Club
            </Button>
          </>
        }
      >
        <form id="club-form" onSubmit={saveClub} className="space-y-4">
          <Input
            label="Club / Society Name"
            required
            value={clubForm.name}
            onChange={(e) =>
              setClubForm((prev) => ({ ...prev, name: e.target.value }))
            }
          />
          <Input
            label="Faculty Advisor"
            value={clubForm.facultyAdvisor}
            onChange={(e) =>
              setClubForm((prev) => ({
                ...prev,
                facultyAdvisor: e.target.value,
              }))
            }
          />
          <Textarea
            label="Description"
            rows={3}
            value={clubForm.description}
            onChange={(e) =>
              setClubForm((prev) => ({ ...prev, description: e.target.value }))
            }
          />
          <Input
            label="Website / Social Link"
            type="url"
            value={clubForm.socialLink}
            onChange={(e) =>
              setClubForm((prev) => ({ ...prev, socialLink: e.target.value }))
            }
            placeholder="https://..."
          />
          <FileUpload
            label="Club Logo (Optional)"
            accept="image/*"
            previewType="image"
            value={clubForm.logo}
            onChange={(logo) => setClubForm((prev) => ({ ...prev, logo }))}
          />
        </form>
      </Modal>

      {/* Gallery Modal */}
      <Modal
        open={galModalOpen}
        onClose={() => setGalModalOpen(false)}
        title={editingGal ? "Edit Gallery Item" : "Add Gallery Item"}
        footer={
          <>
            <Button variant="outline" onClick={() => setGalModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="gal-form">
              Save Item
            </Button>
          </>
        }
      >
        <form id="gal-form" onSubmit={saveGal} className="space-y-4">
          <Input
            label="Title"
            required
            value={galForm.title}
            onChange={(e) =>
              setGalForm((prev) => ({ ...prev, title: e.target.value }))
            }
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Date"
              type="date"
              value={galForm.date}
              onChange={(e) =>
                setGalForm((prev) => ({ ...prev, date: e.target.value }))
              }
            />
            <Select
              label="Category"
              value={galForm.category}
              onChange={(e) =>
                setGalForm((prev) => ({
                  ...prev,
                  category: e.target.value as GalleryCategory,
                }))
              }
              options={[
                { label: "Student Achievement", value: "Student Achievement" },
                { label: "Faculty Award", value: "Faculty Award" },
                { label: "Event", value: "Event" },
              ]}
            />
          </div>
          <Textarea
            label="Description"
            rows={3}
            value={galForm.description}
            onChange={(e) =>
              setGalForm((prev) => ({ ...prev, description: e.target.value }))
            }
          />
          <FileUpload
            label="Image Upload"
            accept="image/*"
            previewType="image"
            value={galForm.image}
            onChange={(image) => setGalForm((prev) => ({ ...prev, image }))}
          />
        </form>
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
