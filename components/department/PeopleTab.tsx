"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import type {
  CommitteeMember,
  CommitteeRecord,
  FacultyMember,
  FacultyType,
  PeopleData,
  ResearchScholar,
  ScholarProgram,
  ScholarStatus,
  StaffMember,
  UploadedFile,
} from "@/types/department";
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

interface PeopleTabProps {
  data: PeopleData;
  onChange: (updated: PeopleData) => void;
  onNotify: (message: string, tone?: "success" | "info" | "error") => void;
}

const facultyTypeOptions: FacultyType[] = [
  "Regular",
  "Adjunct",
  "Visiting",
  "Emeritus",
  "Former",
];

export function PeopleTab({ data, onChange, onNotify }: PeopleTabProps) {
  // Faculty modal
  const [facultyModalOpen, setFacultyModalOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<FacultyMember | null>(
    null
  );
  const [facultyForm, setFacultyForm] = useState<{
    name: string;
    designation: string;
    email: string;
    phone: string;
    specialization: string;
    type: FacultyType;
  }>({
    name: "",
    designation: "Assistant Professor",
    email: "",
    phone: "",
    specialization: "",
    type: "Regular",
  });

  // Staff modal
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [staffForm, setStaffForm] = useState<{
    name: string;
    designation: string;
    email: string;
    phone: string;
    assignedLocation: string;
    photo: UploadedFile | null;
  }>({
    name: "",
    designation: "",
    email: "",
    phone: "",
    assignedLocation: "",
    photo: null,
  });

  // Scholar modal
  const [scholarModalOpen, setScholarModalOpen] = useState(false);
  const [editingScholar, setEditingScholar] =
    useState<ResearchScholar | null>(null);
  const [scholarForm, setScholarForm] = useState<{
    name: string;
    rollNo: string;
    program: ScholarProgram;
    researchArea: string;
    supervisorName: string;
    joiningYear: string;
    status: ScholarStatus;
    email: string;
    photo: UploadedFile | null;
  }>({
    name: "",
    rollNo: "",
    program: "Ph.D.",
    researchArea: "",
    supervisorName: "",
    joiningYear: "2026",
    status: "Ongoing",
    email: "",
    photo: null,
  });

  // Committee modal
  const [comModalOpen, setComModalOpen] = useState(false);
  const [editingCom, setEditingCom] = useState<CommitteeRecord | null>(null);
  const [comForm, setComForm] = useState<{
    name: string;
    term: string;
    description: string;
    members: CommitteeMember[];
  }>({ name: "", term: "", description: "", members: [] });
  const [newMember, setNewMember] = useState({
    name: "",
    role: "Member",
    designation: "",
  });

  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "faculty" | "staff" | "scholar" | "committee";
    id: string;
    label: string;
  } | null>(null);

  const sortedFaculty = [...data.faculty].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );

  const updateFacultyType = (id: string, type: FacultyType) => {
    onChange({
      ...data,
      faculty: data.faculty.map((f) => (f.id === id ? { ...f, type } : f)),
    });
    onNotify("Faculty category updated.");
  };

  const moveFaculty = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sortedFaculty.length) return;
    const reordered = [...sortedFaculty];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    onChange({
      ...data,
      faculty: reordered.map((f, idx) => ({ ...f, displayOrder: idx + 1 })),
    });
  };

  /* Faculty CRUD */
  const openAddFaculty = () => {
    setEditingFaculty(null);
    setFacultyForm({
      name: "",
      designation: "Assistant Professor",
      email: "",
      phone: "",
      specialization: "",
      type: "Regular",
    });
    setFacultyModalOpen(true);
  };

  const openEditFaculty = (member: FacultyMember) => {
    setEditingFaculty(member);
    setFacultyForm({
      name: member.name,
      designation: member.designation,
      email: member.email,
      phone: member.phone,
      specialization: member.specialization,
      type: member.type,
    });
    setFacultyModalOpen(true);
  };

  const saveFaculty = (e: FormEvent) => {
    e.preventDefault();
    if (!facultyForm.name.trim() || !facultyForm.designation.trim()) return;
    if (editingFaculty) {
      onChange({
        ...data,
        faculty: data.faculty.map((f) =>
          f.id === editingFaculty.id ? { ...f, ...facultyForm } : f
        ),
      });
      onNotify("Faculty member updated.");
    } else {
      onChange({
        ...data,
        faculty: [
          ...data.faculty,
          {
            id: createId("fac"),
            ...facultyForm,
            displayOrder: data.faculty.length + 1,
          },
        ],
      });
      onNotify("Faculty member added.");
    }
    setFacultyModalOpen(false);
  };

  /* Staff CRUD */
  const openAddStaff = () => {
    setEditingStaff(null);
    setStaffForm({
      name: "",
      designation: "",
      email: "",
      phone: "",
      assignedLocation: "",
      photo: null,
    });
    setStaffModalOpen(true);
  };

  const openEditStaff = (member: StaffMember) => {
    setEditingStaff(member);
    setStaffForm({
      name: member.name,
      designation: member.designation,
      email: member.email,
      phone: member.phone,
      assignedLocation: member.assignedLocation,
      photo: member.photo,
    });
    setStaffModalOpen(true);
  };

  const saveStaff = (e: FormEvent) => {
    e.preventDefault();
    if (!staffForm.name.trim() || !staffForm.designation.trim()) return;
    if (editingStaff) {
      onChange({
        ...data,
        staff: data.staff.map((s) =>
          s.id === editingStaff.id ? { ...s, ...staffForm } : s
        ),
      });
      onNotify("Staff member updated.");
    } else {
      onChange({
        ...data,
        staff: [...data.staff, { id: createId("stf"), ...staffForm }],
      });
      onNotify("Staff member added.");
    }
    setStaffModalOpen(false);
  };

  /* Scholar CRUD */
  const openAddScholar = () => {
    setEditingScholar(null);
    setScholarForm({
      name: "",
      rollNo: "",
      program: "Ph.D.",
      researchArea: "",
      supervisorName: data.faculty[0]?.name ?? "",
      joiningYear: String(new Date().getFullYear()),
      status: "Ongoing",
      email: "",
      photo: null,
    });
    setScholarModalOpen(true);
  };

  const openEditScholar = (scholar: ResearchScholar) => {
    setEditingScholar(scholar);
    setScholarForm({
      name: scholar.name,
      rollNo: scholar.rollNo,
      program: scholar.program,
      researchArea: scholar.researchArea,
      supervisorName: scholar.supervisorName,
      joiningYear: scholar.joiningYear,
      status: scholar.status,
      email: scholar.email,
      photo: scholar.photo,
    });
    setScholarModalOpen(true);
  };

  const saveScholar = (e: FormEvent) => {
    e.preventDefault();
    if (!scholarForm.name.trim() || !scholarForm.rollNo.trim()) return;
    if (editingScholar) {
      onChange({
        ...data,
        scholars: data.scholars.map((sc) =>
          sc.id === editingScholar.id ? { ...sc, ...scholarForm } : sc
        ),
      });
      onNotify("Research scholar updated.");
    } else {
      onChange({
        ...data,
        scholars: [...data.scholars, { id: createId("sch"), ...scholarForm }],
      });
      onNotify("Research scholar added.");
    }
    setScholarModalOpen(false);
  };

  /* Committee CRUD */
  const openAddCommittee = () => {
    setEditingCom(null);
    setComForm({ name: "", term: "2026 – 2028", description: "", members: [] });
    setNewMember({ name: "", role: "Member", designation: "" });
    setComModalOpen(true);
  };

  const openEditCommittee = (committee: CommitteeRecord) => {
    setEditingCom(committee);
    setComForm({
      name: committee.name,
      term: committee.term,
      description: committee.description ?? "",
      members: [...committee.members],
    });
    setNewMember({ name: "", role: "Member", designation: "" });
    setComModalOpen(true);
  };

  const addCommitteeMember = () => {
    if (!newMember.name.trim()) return;
    setComForm((prev) => ({
      ...prev,
      members: [
        ...prev.members,
        {
          id: createId("cm"),
          name: newMember.name.trim(),
          role: newMember.role.trim() || "Member",
          designation: newMember.designation.trim(),
        },
      ],
    }));
    setNewMember({ name: "", role: "Member", designation: "" });
  };

  const saveCommittee = (e: FormEvent) => {
    e.preventDefault();
    if (!comForm.name.trim() || !comForm.term.trim()) return;
    if (editingCom) {
      onChange({
        ...data,
        committees: data.committees.map((c) =>
          c.id === editingCom.id ? { ...c, ...comForm } : c
        ),
      });
      onNotify("Departmental committee updated.");
    } else {
      onChange({
        ...data,
        committees: [
          ...data.committees,
          { id: createId("com"), ...comForm },
        ],
      });
      onNotify("Departmental committee added.");
    }
    setComModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "faculty") {
      const remaining = data.faculty
        .filter((f) => f.id !== deleteTarget.id)
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((f, idx) => ({ ...f, displayOrder: idx + 1 }));
      onChange({ ...data, faculty: remaining });
      onNotify("Faculty member removed.");
    } else if (deleteTarget.kind === "staff") {
      onChange({
        ...data,
        staff: data.staff.filter((s) => s.id !== deleteTarget.id),
      });
      onNotify("Staff member removed.");
    } else if (deleteTarget.kind === "scholar") {
      onChange({
        ...data,
        scholars: data.scholars.filter((sc) => sc.id !== deleteTarget.id),
      });
      onNotify("Research scholar removed.");
    } else {
      onChange({
        ...data,
        committees: data.committees.filter((c) => c.id !== deleteTarget.id),
      });
      onNotify("Departmental committee removed.");
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="People"
        description="Configure faculty listing order and categories, maintain department technical & office staff, and track research scholars."
      />

      <SectionCard
        title="Faculty Mapping"
        description="Add, edit, or remove faculty members, update their role/designation, set Faculty Type, and control display order."
        contentClassName="p-0 sm:p-0"
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddFaculty}
          >
            Add Faculty
          </Button>
        }
      >
        {sortedFaculty.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No faculty members added"
              description="Add professors, associate/assistant professors, and visiting faculty."
              action={
                <Button size="sm" onClick={openAddFaculty}>
                  Add First Faculty
                </Button>
              }
            />
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 text-center w-16">Order</th>
                <th className="px-4 py-3">Faculty Member</th>
                <th className="px-4 py-3">Specialization</th>
                <th className="px-4 py-3">Faculty Type</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {sortedFaculty.map((fac, index) => (
                <tr key={fac.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 text-center font-medium text-slate-500">
                    #{index + 1}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{fac.name}</p>
                    <p className="text-xs text-slate-500">
                      {fac.designation} · {fac.email}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">
                    {fac.specialization}
                  </td>
                  <td className="px-4 py-3 w-40">
                    <Select
                      aria-label={`Faculty type for ${fac.name}`}
                      value={fac.type}
                      onChange={(e) =>
                        updateFacultyType(fac.id, e.target.value as FacultyType)
                      }
                      options={facultyTypeOptions.map((t) => ({
                        label: t,
                        value: t,
                      }))}
                    />
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Move faculty up"
                        disabled={index === 0}
                        onClick={() => moveFaculty(index, -1)}
                      >
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Move faculty down"
                        disabled={index === sortedFaculty.length - 1}
                        onClick={() => moveFaculty(index, 1)}
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit faculty"
                        onClick={() => openEditFaculty(fac)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete faculty"
                        onClick={() =>
                          setDeleteTarget({
                            kind: "faculty",
                            id: fac.id,
                            label: fac.name,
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
        title="Department Staff"
        description="Technical assistants, system engineers, and administrative staff."
        contentClassName="p-0 sm:p-0"
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddStaff}
          >
            Add Staff
          </Button>
        }
      >
        {data.staff.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No staff members added"
              description="Add technical and administrative staff assigned to the department."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Name & Designation</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Assigned Lab / Office</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.staff.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900">{member.name}</p>
                      <p className="text-xs text-slate-500">
                        {member.designation}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <p>{member.email}</p>
                      <p className="mt-0.5">{member.phone}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {member.assignedLocation}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit staff"
                          onClick={() => openEditStaff(member)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete staff"
                          onClick={() =>
                            setDeleteTarget({
                              kind: "staff",
                              id: member.id,
                              label: member.name,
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
        title="Research Scholars"
        description="Ph.D. and M.Tech research scholars associated with the department."
        contentClassName="p-0 sm:p-0"
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddScholar}
          >
            Add Scholar
          </Button>
        }
      >
        {data.scholars.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No research scholars listed"
              description="Add ongoing or awarded Ph.D. and M.Tech scholars."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Scholar</th>
                  <th className="px-4 py-3">Program</th>
                  <th className="px-4 py-3">Research Area</th>
                  <th className="px-4 py-3">Supervisor</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.scholars.map((sc) => (
                  <tr key={sc.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900">{sc.name}</p>
                      <p className="text-xs text-slate-500">
                        {sc.rollNo} · Joined {sc.joiningYear}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="navy">{sc.program}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 max-w-xs">
                      {sc.researchArea}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700">
                      {sc.supervisorName}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={sc.status === "Ongoing" ? "info" : "success"}
                      >
                        {sc.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit scholar"
                          onClick={() => openEditScholar(sc)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete scholar"
                          onClick={() =>
                            setDeleteTarget({
                              kind: "scholar",
                              id: sc.id,
                              label: sc.name,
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
        title="Departmental Committees"
        description="Manage DUGC, DPGC, Advisory, Purchase, and other statutory departmental committees."
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddCommittee}
          >
            Add Committee
          </Button>
        }
      >
        {data.committees.length === 0 ? (
          <EmptyState
            title="No committees configured"
            description="Add departmental committees and list their chairperson, convenor, and members."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {data.committees.map((committee) => (
              <div
                key={committee.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900">
                        {committee.name}
                      </h3>
                      <Badge variant="navy">{committee.term}</Badge>
                    </div>
                    {committee.description && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {committee.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Edit committee"
                      onClick={() => openEditCommittee(committee)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete committee"
                      onClick={() =>
                        setDeleteTarget({
                          kind: "committee",
                          id: committee.id,
                          label: committee.name,
                        })
                      }
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>

                {committee.members.length > 0 ? (
                  <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50/50">
                    {committee.members.map((member) => (
                      <div
                        key={member.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-medium text-slate-900">
                            {member.name}
                          </span>
                          {member.designation && (
                            <span className="text-slate-500">
                              {" "}
                              · {member.designation}
                            </span>
                          )}
                        </div>
                        <Badge
                          variant={
                            member.role === "Chairperson"
                              ? "navy"
                              : member.role === "Convenor"
                                ? "info"
                                : "neutral"
                          }
                        >
                          {member.role}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    No members added yet.
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Faculty Modal */}
      <Modal
        open={facultyModalOpen}
        onClose={() => setFacultyModalOpen(false)}
        title={editingFaculty ? "Edit Faculty Member" : "Add Faculty Member"}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setFacultyModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" form="faculty-form">
              Save Faculty
            </Button>
          </>
        }
      >
        <form id="faculty-form" onSubmit={saveFaculty} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              placeholder="e.g., Dr. Anil Kumar"
              value={facultyForm.name}
              onChange={(e) =>
                setFacultyForm((prev) => ({ ...prev, name: e.target.value }))
              }
            />
            <Select
              label="Faculty Type"
              value={facultyForm.type}
              onChange={(e) =>
                setFacultyForm((prev) => ({
                  ...prev,
                  type: e.target.value as FacultyType,
                }))
              }
              options={facultyTypeOptions.map((t) => ({
                label: t,
                value: t,
              }))}
            />
            <Input
              label="Designation / Role"
              required
              placeholder="e.g., Professor & HOD, Associate Professor"
              value={facultyForm.designation}
              onChange={(e) =>
                setFacultyForm((prev) => ({
                  ...prev,
                  designation: e.target.value,
                }))
              }
            />
            <Input
              label="Official Email"
              type="email"
              placeholder="name@nitjsr.ac.in"
              value={facultyForm.email}
              onChange={(e) =>
                setFacultyForm((prev) => ({ ...prev, email: e.target.value }))
              }
            />
            <Input
              label="Phone / Extension"
              placeholder="+91-657-237-4120"
              value={facultyForm.phone}
              onChange={(e) =>
                setFacultyForm((prev) => ({ ...prev, phone: e.target.value }))
              }
            />
            <Input
              label="Specialization"
              placeholder="e.g., Machine Learning, Networks"
              value={facultyForm.specialization}
              onChange={(e) =>
                setFacultyForm((prev) => ({
                  ...prev,
                  specialization: e.target.value,
                }))
              }
            />
          </div>
        </form>
      </Modal>

      {/* Staff Modal */}
      <Modal
        open={staffModalOpen}
        onClose={() => setStaffModalOpen(false)}
        title={editingStaff ? "Edit Staff Member" : "Add Staff Member"}
        footer={
          <>
            <Button variant="outline" onClick={() => setStaffModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="staff-form">
              Save Staff
            </Button>
          </>
        }
      >
        <form id="staff-form" onSubmit={saveStaff} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              value={staffForm.name}
              onChange={(e) =>
                setStaffForm((prev) => ({ ...prev, name: e.target.value }))
              }
            />
            <Input
              label="Designation"
              required
              value={staffForm.designation}
              onChange={(e) =>
                setStaffForm((prev) => ({
                  ...prev,
                  designation: e.target.value,
                }))
              }
            />
            <Input
              label="Email"
              type="email"
              value={staffForm.email}
              onChange={(e) =>
                setStaffForm((prev) => ({ ...prev, email: e.target.value }))
              }
            />
            <Input
              label="Phone"
              value={staffForm.phone}
              onChange={(e) =>
                setStaffForm((prev) => ({ ...prev, phone: e.target.value }))
              }
            />
          </div>
          <Input
            label="Assigned Lab / Office"
            value={staffForm.assignedLocation}
            onChange={(e) =>
              setStaffForm((prev) => ({
                ...prev,
                assignedLocation: e.target.value,
              }))
            }
          />
          <FileUpload
            label="Photo (Optional)"
            accept="image/*"
            previewType="image"
            value={staffForm.photo}
            onChange={(photo) => setStaffForm((prev) => ({ ...prev, photo }))}
          />
        </form>
      </Modal>

      {/* Scholar Modal */}
      <Modal
        open={scholarModalOpen}
        onClose={() => setScholarModalOpen(false)}
        title={
          editingScholar ? "Edit Research Scholar" : "Add Research Scholar"
        }
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setScholarModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" form="scholar-form">
              Save Scholar
            </Button>
          </>
        }
      >
        <form id="scholar-form" onSubmit={saveScholar} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              value={scholarForm.name}
              onChange={(e) =>
                setScholarForm((prev) => ({ ...prev, name: e.target.value }))
              }
            />
            <Input
              label="Roll Number"
              required
              value={scholarForm.rollNo}
              onChange={(e) =>
                setScholarForm((prev) => ({ ...prev, rollNo: e.target.value }))
              }
              placeholder="e.g., 2022RSCS004"
            />
            <Select
              label="Program"
              value={scholarForm.program}
              onChange={(e) =>
                setScholarForm((prev) => ({
                  ...prev,
                  program: e.target.value as ScholarProgram,
                }))
              }
              options={[
                { label: "Ph.D.", value: "Ph.D." },
                { label: "M.Tech", value: "M.Tech" },
              ]}
            />
            <Select
              label="Status"
              value={scholarForm.status}
              onChange={(e) =>
                setScholarForm((prev) => ({
                  ...prev,
                  status: e.target.value as ScholarStatus,
                }))
              }
              options={[
                { label: "Ongoing", value: "Ongoing" },
                { label: "Awarded", value: "Awarded" },
              ]}
            />
            <Input
              label="Supervisor"
              value={scholarForm.supervisorName}
              onChange={(e) =>
                setScholarForm((prev) => ({
                  ...prev,
                  supervisorName: e.target.value,
                }))
              }
            />
            <Input
              label="Joining Year"
              inputMode="numeric"
              value={scholarForm.joiningYear}
              onChange={(e) =>
                setScholarForm((prev) => ({
                  ...prev,
                  joiningYear: e.target.value,
                }))
              }
            />
          </div>
          <Input
            label="Research Area / Topic"
            value={scholarForm.researchArea}
            onChange={(e) =>
              setScholarForm((prev) => ({
                ...prev,
                researchArea: e.target.value,
              }))
            }
          />
          <Input
            label="Email"
            type="email"
            value={scholarForm.email}
            onChange={(e) =>
              setScholarForm((prev) => ({ ...prev, email: e.target.value }))
            }
          />
          <FileUpload
            label="Photo (Optional)"
            accept="image/*"
            previewType="image"
            value={scholarForm.photo}
            onChange={(photo) => setScholarForm((prev) => ({ ...prev, photo }))}
          />
        </form>
      </Modal>

      {/* Committee Modal */}
      <Modal
        open={comModalOpen}
        onClose={() => setComModalOpen(false)}
        title={
          editingCom
            ? "Edit Departmental Committee"
            : "Add Departmental Committee"
        }
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setComModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="committee-form">
              Save Committee
            </Button>
          </>
        }
      >
        <form id="committee-form" onSubmit={saveCommittee} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Committee Name"
                required
                value={comForm.name}
                onChange={(e) =>
                  setComForm((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="e.g., Departmental Undergraduate Committee (DUGC)"
              />
            </div>
            <Input
              label="Academic Year / Term"
              required
              value={comForm.term}
              onChange={(e) =>
                setComForm((prev) => ({ ...prev, term: e.target.value }))
              }
              placeholder="e.g., 2025 – 2027"
            />
          </div>
          <Textarea
            label="Description (Optional)"
            rows={2}
            value={comForm.description}
            onChange={(e) =>
              setComForm((prev) => ({ ...prev, description: e.target.value }))
            }
          />

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <p className="text-sm font-medium text-slate-800">
              Committee Members ({comForm.members.length})
            </p>
            {comForm.members.length > 0 && (
              <ul className="space-y-1.5">
                {comForm.members.map((member) => (
                  <li
                    key={member.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-slate-900">
                        {member.name}
                      </span>
                      <span className="text-slate-500">
                        {" "}
                        · {member.role}
                        {member.designation ? ` (${member.designation})` : ""}
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove member"
                      onClick={() =>
                        setComForm((prev) => ({
                          ...prev,
                          members: prev.members.filter(
                            (m) => m.id !== member.id
                          ),
                        }))
                      }
                      className="text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 pt-2 border-t border-slate-200">
              <Input
                placeholder="Member name"
                value={newMember.name}
                onChange={(e) =>
                  setNewMember((prev) => ({ ...prev, name: e.target.value }))
                }
              />
              <Select
                aria-label="Member role"
                value={newMember.role}
                onChange={(e) =>
                  setNewMember((prev) => ({ ...prev, role: e.target.value }))
                }
                options={[
                  { label: "Chairperson", value: "Chairperson" },
                  { label: "Convenor", value: "Convenor" },
                  { label: "Member", value: "Member" },
                  { label: "External Member", value: "External Member" },
                ]}
              />
              <Input
                placeholder="Designation"
                value={newMember.designation}
                onChange={(e) =>
                  setNewMember((prev) => ({
                    ...prev,
                    designation: e.target.value,
                  }))
                }
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={addCommitteeMember}
            >
              Add Member
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        message={`Are you sure you want to remove "${deleteTarget?.label ?? ""}"?`}
      />
    </div>
  );
}
