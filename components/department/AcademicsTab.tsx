"use client";

import { useState, type FormEvent } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  FileText,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type {
  AcademicsData,
  CourseDetails,
  CourseItem,
  DegreeLevel,
  ProgramOffered,
  SubjectNature,
  SyllabusRecord,
  UploadedFile,
} from "@/types/department";
import { CourseDetailsModal } from "./CourseDetailsModal";
import { createId } from "@/lib/utils";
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
} from "@/components/ui";

interface AcademicsTabProps {
  data: AcademicsData;
  onChange: (updated: AcademicsData) => void;
  onNotify: (message: string, tone?: "success" | "info" | "error") => void;
}

const degreeOptions = [
  "B.Tech",
  "M.Tech",
  "Dual Degree",
  "MCA",
  "M.Sc",
  "Ph.D.",
].map((v) => ({ label: v, value: v }));

export function AcademicsTab({ data, onChange, onNotify }: AcademicsTabProps) {
  const [expandedSyllabusIds, setExpandedSyllabusIds] = useState<string[]>(
    data.syllabi[0] ? [data.syllabi[0].id] : []
  );

  // Program modal
  const [progModalOpen, setProgModalOpen] = useState(false);
  const [editingProg, setEditingProg] = useState<ProgramOffered | null>(null);
  const [progForm, setProgForm] = useState<{
    degreeLevel: DegreeLevel;
    title: string;
    specialization: string;
    duration: string;
    sanctionedIntake: string;
    admissionThrough: string;
    overview: string;
  }>({
    degreeLevel: "B.Tech",
    title: "",
    specialization: "",
    duration: "4 Years (8 Semesters)",
    sanctionedIntake: "60",
    admissionThrough: "JoSAA / CSAB",
    overview: "",
  });

  // Syllabus modal
  const [sylModalOpen, setSylModalOpen] = useState(false);
  const [editingSyl, setEditingSyl] = useState<SyllabusRecord | null>(null);
  const [sylForm, setSylForm] = useState<{
    batch: string;
    program: string;
    pdfFile: UploadedFile | null;
  }>({ batch: "", program: "B.Tech", pdfFile: null });

  // Course modal
  const [courseTargetSylId, setCourseTargetSylId] = useState<string | null>(null);
  const [courseForm, setCourseForm] = useState<{
    semester: string;
    code: string;
    title: string;
    ltp: string;
    credits: string;
    subjectNature: SubjectNature;
    type: "Core" | "Elective";
    coordinator: string;
  }>({
    semester: "1",
    code: "",
    title: "",
    ltp: "3-0-0",
    credits: "3",
    subjectNature: "Theory",
    type: "Core",
    coordinator: "",
  });

  // Course details modal
  const [detailsContext, setDetailsContext] = useState<{
    syllabusId: string;
    course: CourseItem;
  } | null>(null);
  const [detailsModalKey, setDetailsModalKey] = useState(0);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "program" | "syllabus" | "course";
    id: string;
    parentId?: string;
    label: string;
  } | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedSyllabusIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  /* Program handlers */
  const openAddProg = () => {
    setEditingProg(null);
    setProgForm({
      degreeLevel: "B.Tech",
      title: "",
      specialization: "",
      duration: "4 Years (8 Semesters)",
      sanctionedIntake: "60",
      admissionThrough: "JoSAA / CSAB",
      overview: "",
    });
    setProgModalOpen(true);
  };

  const openEditProg = (prog: ProgramOffered) => {
    setEditingProg(prog);
    setProgForm({
      degreeLevel: prog.degreeLevel,
      title: prog.title,
      specialization: prog.specialization,
      duration: prog.duration,
      sanctionedIntake: String(prog.sanctionedIntake),
      admissionThrough: prog.admissionThrough,
      overview: prog.overview,
    });
    setProgModalOpen(true);
  };

  const saveProgram = (e: FormEvent) => {
    e.preventDefault();
    if (!progForm.title.trim()) return;
    const payload = {
      degreeLevel: progForm.degreeLevel,
      title: progForm.title.trim(),
      specialization: progForm.specialization.trim(),
      duration: progForm.duration.trim(),
      sanctionedIntake: Number(progForm.sanctionedIntake) || 0,
      admissionThrough: progForm.admissionThrough.trim(),
      overview: progForm.overview.trim(),
    };
    if (editingProg) {
      onChange({
        ...data,
        programs: data.programs.map((p) =>
          p.id === editingProg.id ? { ...p, ...payload } : p
        ),
      });
      onNotify("Academic program updated.");
    } else {
      onChange({
        ...data,
        programs: [...data.programs, { id: createId("prog"), ...payload }],
      });
      onNotify("Academic program added.");
    }
    setProgModalOpen(false);
  };

  /* Syllabus handlers */
  const openAddSyl = () => {
    setEditingSyl(null);
    setSylForm({ batch: "", program: "B.Tech", pdfFile: null });
    setSylModalOpen(true);
  };

  const openEditSyl = (syl: SyllabusRecord) => {
    setEditingSyl(syl);
    setSylForm({
      batch: syl.batch,
      program: syl.program,
      pdfFile: syl.pdfFile,
    });
    setSylModalOpen(true);
  };

  const saveSyllabus = (e: FormEvent) => {
    e.preventDefault();
    if (!sylForm.batch.trim()) return;
    if (editingSyl) {
      onChange({
        ...data,
        syllabi: data.syllabi.map((s) =>
          s.id === editingSyl.id ? { ...s, ...sylForm } : s
        ),
      });
      onNotify("Curriculum record updated.");
    } else {
      const id = createId("syl");
      onChange({
        ...data,
        syllabi: [
          ...data.syllabi,
          { id, ...sylForm, courses: [] },
        ],
      });
      setExpandedSyllabusIds((prev) => [...prev, id]);
      onNotify("Curriculum record added.");
    }
    setSylModalOpen(false);
  };

  /* Course handlers */
  const openAddCourse = (syllabusId: string) => {
    setCourseTargetSylId(syllabusId);
    setCourseForm({
      semester: "1",
      code: "",
      title: "",
      ltp: "3-0-0",
      credits: "3",
      subjectNature: "Theory",
      type: "Core",
      coordinator: "",
    });
  };

  const saveCourse = (e: FormEvent) => {
    e.preventDefault();
    if (!courseTargetSylId || !courseForm.code.trim() || !courseForm.title.trim()) {
      return;
    }
    const newCourse: CourseItem = {
      id: createId("c"),
      semester: Number(courseForm.semester) || 1,
      code: courseForm.code.trim().toUpperCase(),
      title: courseForm.title.trim(),
      ltp: courseForm.ltp.trim() || "3-0-0",
      credits: Number(courseForm.credits) || 0,
      subjectNature: courseForm.subjectNature,
      type: courseForm.type,
      coordinator: courseForm.coordinator.trim(),
      details: {
        modules: [],
        objectives: [],
        outcomes: [],
        essentialReadings: [],
        supplementaryReadings: [],
      },
    };
    onChange({
      ...data,
      syllabi: data.syllabi.map((s) =>
        s.id === courseTargetSylId
          ? {
              ...s,
              courses: [...s.courses, newCourse].sort(
                (a, b) => a.semester - b.semester || a.code.localeCompare(b.code)
              ),
            }
          : s
      ),
    });
    setCourseTargetSylId(null);
    onNotify("Course added to syllabus table.");
  };

  const openCourseDetails = (syllabusId: string, course: CourseItem) => {
    setDetailsContext({ syllabusId, course });
    setDetailsModalKey((k) => k + 1);
  };

  const saveCourseDetails = (details: CourseDetails) => {
    if (!detailsContext) return;
    onChange({
      ...data,
      syllabi: data.syllabi.map((s) =>
        s.id === detailsContext.syllabusId
          ? {
              ...s,
              courses: s.courses.map((c) =>
                c.id === detailsContext.course.id ? { ...c, details } : c
              ),
            }
          : s
      ),
    });
    setDetailsContext(null);
    onNotify("Course syllabus details updated.");
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "program") {
      onChange({
        ...data,
        programs: data.programs.filter((p) => p.id !== deleteTarget.id),
      });
      onNotify("Program removed.");
    } else if (deleteTarget.kind === "syllabus") {
      onChange({
        ...data,
        syllabi: data.syllabi.filter((s) => s.id !== deleteTarget.id),
      });
      onNotify("Curriculum record removed.");
    } else if (deleteTarget.kind === "course" && deleteTarget.parentId) {
      onChange({
        ...data,
        syllabi: data.syllabi.map((s) =>
          s.id === deleteTarget.parentId
            ? { ...s, courses: s.courses.filter((c) => c.id !== deleteTarget.id) }
            : s
        ),
      });
      onNotify("Course removed from syllabus.");
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academics & Syllabus"
        description="Manage degree programs offered by the department, sanctioned intake, curriculum PDFs, and optional semester-wise course tables."
      />

      <SectionCard
        title="Programs Offered"
        description="Degree programs currently run by the department."
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddProg}
          >
            Add Program
          </Button>
        }
      >
        {data.programs.length === 0 ? (
          <EmptyState
            title="No programs configured"
            description="Add B.Tech, M.Tech, MCA, or Ph.D. programs offered by the department."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.programs.map((prog) => (
              <div
                key={prog.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="navy">{prog.degreeLevel}</Badge>
                    <Badge variant="neutral">Intake: {prog.sanctionedIntake}</Badge>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Edit program"
                      onClick={() => openEditProg(prog)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete program"
                      onClick={() =>
                        setDeleteTarget({
                          kind: "program",
                          id: prog.id,
                          label: prog.title,
                        })
                      }
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
                <h3 className="mt-3 text-base font-semibold text-slate-900">
                  {prog.title}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {prog.specialization} · {prog.duration}
                </p>
                {prog.admissionThrough && (
                  <p className="mt-2 text-xs text-slate-600">
                    <span className="font-medium text-slate-700">
                      Admission Through:
                    </span>{" "}
                    {prog.admissionThrough}
                  </p>
                )}
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 flex-1">
                  {prog.overview}
                </p>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Curriculum & Syllabus"
        description="Upload session-wise syllabus PDFs and optionally maintain a structured semester-wise course list."
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddSyl}
          >
            Add Syllabus
          </Button>
        }
      >
        {data.syllabi.length === 0 ? (
          <EmptyState
            title="No syllabus documents uploaded"
            description="Add curriculum records for active batches and attach PDFs."
          />
        ) : (
          <div className="space-y-4">
            {data.syllabi.map((syl) => {
              const isExpanded = expandedSyllabusIds.includes(syl.id);
              return (
                <div
                  key={syl.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-slate-50/70 px-4 py-3.5 sm:px-5">
                    <button
                      type="button"
                      onClick={() => toggleExpand(syl.id)}
                      className="flex items-center gap-2.5 text-left cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-4.5 w-4.5 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronRight className="h-4.5 w-4.5 text-slate-500 shrink-0" />
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">
                            {syl.program} — {syl.batch}
                          </span>
                          <Badge variant="neutral">
                            {syl.courses.length}{" "}
                            {syl.courses.length === 1 ? "course" : "courses"}
                          </Badge>
                        </div>
                        {syl.pdfFile ? (
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#1e3a5f]">
                            <FileText className="h-3.5 w-3.5" />
                            {syl.pdfFile.name}
                            {syl.pdfFile.size ? ` (${syl.pdfFile.size})` : ""}
                          </p>
                        ) : (
                          <p className="mt-0.5 text-xs text-slate-400">
                            No PDF uploaded yet
                          </p>
                        )}
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 self-end sm:self-center">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Plus className="h-3.5 w-3.5" />}
                        onClick={() => openAddCourse(syl.id)}
                      >
                        Add Course
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit syllabus"
                        onClick={() => openEditSyl(syl)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete syllabus"
                        onClick={() =>
                          setDeleteTarget({
                            kind: "syllabus",
                            id: syl.id,
                            label: `${syl.program} (${syl.batch})`,
                          })
                        }
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-slate-200">
                      {syl.courses.length === 0 ? (
                        <p className="px-5 py-6 text-center text-xs text-slate-500">
                          No individual courses added. You can upload just the
                          syllabus PDF or click &ldquo;Add Course&rdquo; to list
                          semester-wise courses.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[820px] text-left text-sm">
                            <thead className="border-b border-slate-200 bg-white text-xs font-semibold uppercase tracking-wider text-slate-500">
                              <tr>
                                <th className="px-5 py-2.5">Sem</th>
                                <th className="px-4 py-2.5">Course</th>
                                <th className="px-4 py-2.5">L-T-P</th>
                                <th className="px-4 py-2.5">Cr.</th>
                                <th className="px-4 py-2.5">Nature</th>
                                <th className="px-4 py-2.5">Coordinator</th>
                                <th className="px-5 py-2.5 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {syl.courses.map((course) => (
                                <tr key={course.id} className="hover:bg-slate-50/70">
                                  <td className="px-5 py-3 text-slate-600 whitespace-nowrap">
                                    Sem {course.semester}
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="font-mono text-xs font-semibold text-slate-800">
                                        {course.code}
                                      </span>
                                      <Badge
                                        variant={
                                          course.type === "Core" ? "navy" : "info"
                                        }
                                      >
                                        {course.type}
                                      </Badge>
                                    </div>
                                    <p className="text-slate-900 font-medium mt-0.5">
                                      {course.title}
                                    </p>
                                  </td>
                                  <td className="px-4 py-3 font-mono text-xs text-slate-700 whitespace-nowrap">
                                    {course.ltp}
                                  </td>
                                  <td className="px-4 py-3 text-slate-700">
                                    {course.credits}
                                  </td>
                                  <td className="px-4 py-3">
                                    <Badge
                                      variant={
                                        course.subjectNature === "Laboratory"
                                          ? "success"
                                          : course.subjectNature === "Sessional"
                                            ? "warning"
                                            : "neutral"
                                      }
                                    >
                                      {course.subjectNature}
                                    </Badge>
                                  </td>
                                  <td className="px-4 py-3 text-xs text-slate-600">
                                    {course.coordinator || "—"}
                                  </td>
                                  <td className="px-5 py-3 text-right whitespace-nowrap">
                                    <div className="inline-flex items-center gap-1">
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        leftIcon={<BookOpen className="h-3.5 w-3.5" />}
                                        onClick={() => openCourseDetails(syl.id, course)}
                                      >
                                        Course Details
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Remove course"
                                        onClick={() =>
                                          setDeleteTarget({
                                            kind: "course",
                                            id: course.id,
                                            parentId: syl.id,
                                            label: `${course.code} ${course.title}`,
                                          })
                                        }
                                      >
                                        <Trash2 className="h-3.5 w-3.5 text-red-600" />
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* Program Modal */}
      <Modal
        open={progModalOpen}
        onClose={() => setProgModalOpen(false)}
        title={editingProg ? "Edit Program" : "Add Program"}
        footer={
          <>
            <Button variant="outline" onClick={() => setProgModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="prog-form">
              Save Program
            </Button>
          </>
        }
      >
        <form id="prog-form" onSubmit={saveProgram} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Degree Level"
              value={progForm.degreeLevel}
              onChange={(e) =>
                setProgForm((prev) => ({
                  ...prev,
                  degreeLevel: e.target.value as DegreeLevel,
                }))
              }
              options={degreeOptions}
            />
            <Input
              label="Sanctioned Intake"
              type="number"
              min={0}
              value={progForm.sanctionedIntake}
              onChange={(e) =>
                setProgForm((prev) => ({
                  ...prev,
                  sanctionedIntake: e.target.value,
                }))
              }
            />
          </div>
          <Input
            label="Program Title"
            required
            value={progForm.title}
            onChange={(e) =>
              setProgForm((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="e.g., B.Tech in Computer Science & Engineering"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Specialization"
              value={progForm.specialization}
              onChange={(e) =>
                setProgForm((prev) => ({
                  ...prev,
                  specialization: e.target.value,
                }))
              }
              placeholder="e.g., Data Science & Distributed Systems"
            />
            <Input
              label="Duration"
              value={progForm.duration}
              onChange={(e) =>
                setProgForm((prev) => ({ ...prev, duration: e.target.value }))
              }
              placeholder="e.g., 4 Years (8 Semesters)"
            />
          </div>
          <Input
            label="Admission Through"
            value={progForm.admissionThrough}
            onChange={(e) =>
              setProgForm((prev) => ({
                ...prev,
                admissionThrough: e.target.value,
              }))
            }
            placeholder="e.g., JoSAA / CSAB, CCMT, NIMCET, GATE / Institute Test"
          />
          <Textarea
            label="Program Overview"
            rows={4}
            value={progForm.overview}
            onChange={(e) =>
              setProgForm((prev) => ({ ...prev, overview: e.target.value }))
            }
          />
        </form>
      </Modal>

      {/* Syllabus Modal */}
      <Modal
        open={sylModalOpen}
        onClose={() => setSylModalOpen(false)}
        title={editingSyl ? "Edit Curriculum & Syllabus" : "Add Curriculum & Syllabus"}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setSylModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="syl-form">
              Save Syllabus
            </Button>
          </>
        }
      >
        <form id="syl-form" onSubmit={saveSyllabus} className="space-y-4">
          <Input
            label="Academic Session / Batch"
            required
            value={sylForm.batch}
            onChange={(e) =>
              setSylForm((prev) => ({ ...prev, batch: e.target.value }))
            }
            placeholder="e.g., 2025 Onwards"
          />
          <Select
            label="Program Tag"
            value={sylForm.program}
            onChange={(e) =>
              setSylForm((prev) => ({ ...prev, program: e.target.value }))
            }
            options={degreeOptions}
          />
          <FileUpload
            label="Syllabus PDF"
            accept=".pdf,application/pdf"
            previewType="file"
            helperText="Upload the complete approved syllabus document (PDF)."
            value={sylForm.pdfFile}
            onChange={(pdfFile) => setSylForm((prev) => ({ ...prev, pdfFile }))}
          />
        </form>
      </Modal>

      {/* Course Modal */}
      <Modal
        open={Boolean(courseTargetSylId)}
        onClose={() => setCourseTargetSylId(null)}
        title="Add Course to Syllabus"
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setCourseTargetSylId(null)}
            >
              Cancel
            </Button>
            <Button type="submit" form="course-form">
              Add Course
            </Button>
          </>
        }
      >
        <form id="course-form" onSubmit={saveCourse} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Semester"
              type="number"
              min={1}
              max={10}
              required
              value={courseForm.semester}
              onChange={(e) =>
                setCourseForm((prev) => ({ ...prev, semester: e.target.value }))
              }
            />
            <Input
              label="Course Code"
              required
              value={courseForm.code}
              onChange={(e) =>
                setCourseForm((prev) => ({ ...prev, code: e.target.value }))
              }
              placeholder="e.g., CS1301"
            />
          </div>
          <Input
            label="Course Title"
            required
            value={courseForm.title}
            onChange={(e) =>
              setCourseForm((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="e.g., Data Structures & Algorithms"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="L-T-P"
              value={courseForm.ltp}
              onChange={(e) =>
                setCourseForm((prev) => ({ ...prev, ltp: e.target.value }))
              }
              placeholder="e.g., 3-1-0"
            />
            <Input
              label="Credits"
              type="number"
              min={1}
              max={12}
              required
              value={courseForm.credits}
              onChange={(e) =>
                setCourseForm((prev) => ({ ...prev, credits: e.target.value }))
              }
            />
            <Select
              label="Subject Nature"
              value={courseForm.subjectNature}
              onChange={(e) =>
                setCourseForm((prev) => ({
                  ...prev,
                  subjectNature: e.target.value as SubjectNature,
                }))
              }
              options={[
                { label: "Theory", value: "Theory" },
                { label: "Laboratory", value: "Laboratory" },
                { label: "Sessional", value: "Sessional" },
              ]}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Course Type"
              value={courseForm.type}
              onChange={(e) =>
                setCourseForm((prev) => ({
                  ...prev,
                  type: e.target.value as "Core" | "Elective",
                }))
              }
              options={[
                { label: "Core", value: "Core" },
                { label: "Elective", value: "Elective" },
              ]}
            />
            <Input
              label="Course Coordinator"
              value={courseForm.coordinator}
              onChange={(e) =>
                setCourseForm((prev) => ({
                  ...prev,
                  coordinator: e.target.value,
                }))
              }
              placeholder="e.g., Dr. Sanjay Kumar"
            />
          </div>
        </form>
      </Modal>

      <CourseDetailsModal
        key={detailsModalKey}
        open={Boolean(detailsContext)}
        onClose={() => setDetailsContext(null)}
        course={detailsContext?.course ?? null}
        onSave={saveCourseDetails}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        message={`Are you sure you want to delete "${deleteTarget?.label ?? ""}"?`}
      />
    </div>
  );
}
