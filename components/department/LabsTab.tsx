"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  FileText,
  ImagePlus,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type {
  FacultyMember,
  LabCategory,
  LabRecord,
  UploadedFile,
} from "@/types/department";
import { createId, formatFileSize } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  FileUpload,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui";

interface LabsTabProps {
  labs: LabRecord[];
  faculty: FacultyMember[];
  onChange: (updated: LabRecord[]) => void;
  onNotify: (message: string, tone?: "success" | "info" | "error") => void;
}

const emptyLabForm = {
  name: "",
  roomNumber: "",
  category: "UG Teaching Lab" as LabCategory,
  facultyInChargeId: "",
  technicianName: "",
  description: "",
  majorExperiments: "",
  equipmentList: [] as string[],
  equipmentPdf: null as UploadedFile | null,
  photos: [] as UploadedFile[],
};

export function LabsTab({ labs, faculty, onChange, onNotify }: LabsTabProps) {
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLab, setEditingLab] = useState<LabRecord | null>(null);
  const [form, setForm] = useState(emptyLabForm);
  const [newEquipment, setNewEquipment] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<LabRecord | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const facultyOptions = faculty.map((f) => ({ label: f.name, value: f.id }));
  const getFacultyName = (id: string) =>
    faculty.find((f) => f.id === id)?.name ?? "Unassigned";

  const filteredLabs = labs.filter(
    (lab) => categoryFilter === "ALL" || lab.category === categoryFilter
  );

  const openAdd = () => {
    setEditingLab(null);
    setForm({
      ...emptyLabForm,
      facultyInChargeId: faculty[0]?.id ?? "",
    });
    setNewEquipment("");
    setModalOpen(true);
  };

  const openEdit = (lab: LabRecord) => {
    setEditingLab(lab);
    setForm({
      name: lab.name,
      roomNumber: lab.roomNumber,
      category: lab.category,
      facultyInChargeId: lab.facultyInChargeId,
      technicianName: lab.technicianName,
      description: lab.description,
      majorExperiments: lab.majorExperiments,
      equipmentList: [...lab.equipmentList],
      equipmentPdf: lab.equipmentPdf,
      photos: [...lab.photos],
    });
    setNewEquipment("");
    setModalOpen(true);
  };

  const addEquipmentItem = () => {
    const trimmed = newEquipment.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      equipmentList: [...prev.equipmentList, trimmed],
    }));
    setNewEquipment("");
  };

  const removeEquipmentItem = (index: number) => {
    setForm((prev) => ({
      ...prev,
      equipmentList: prev.equipmentList.filter((_, i) => i !== index),
    }));
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const uploaded: UploadedFile[] = files.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
      size: formatFileSize(file.size),
    }));
    setForm((prev) => ({ ...prev, photos: [...prev.photos, ...uploaded] }));
    e.target.value = "";
  };

  const saveLab = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.roomNumber.trim()) return;
    if (editingLab) {
      onChange(
        labs.map((l) => (l.id === editingLab.id ? { ...l, ...form } : l))
      );
      onNotify("Laboratory details updated.");
    } else {
      onChange([...labs, { id: createId("lab"), ...form }]);
      onNotify("New laboratory added.");
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Labs & Facilities"
        description="Manage undergraduate teaching labs, postgraduate research facilities, equipment inventories, and lab photographs."
        actions={
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openAdd}
          >
            Add Lab
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {["ALL", "UG Teaching Lab", "PG / Research Lab"].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={
              categoryFilter === cat
                ? "rounded-full bg-[#1e3a5f] px-3.5 py-1.5 text-xs font-medium text-white cursor-pointer"
                : "rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            }
          >
            {cat === "ALL" ? `All Labs (${labs.length})` : cat}
          </button>
        ))}
      </div>

      {filteredLabs.length === 0 ? (
        <EmptyState
          title="No laboratories found"
          description="Add a teaching or research lab to showcase department infrastructure."
          action={<Button onClick={openAdd}>Add Lab</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredLabs.map((lab) => (
            <Card key={lab.id} padding="none" className="overflow-hidden flex flex-col">
              {lab.photos[0] ? (
                <div className="h-44 w-full bg-slate-100 overflow-hidden border-b border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={lab.photos[0].url}
                    alt={lab.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-32 w-full items-center justify-center bg-slate-100 border-b border-slate-200 text-xs font-medium text-slate-400">
                  No lab photo uploaded
                </div>
              )}

              <div className="flex flex-1 flex-col p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        lab.category === "PG / Research Lab" ? "info" : "navy"
                      }
                    >
                      {lab.category}
                    </Badge>
                    <Badge variant="neutral">Room {lab.roomNumber}</Badge>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Edit lab"
                      onClick={() => openEdit(lab)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete lab"
                      onClick={() => setDeleteTarget(lab)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {lab.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Faculty In-Charge:{" "}
                    <span className="font-medium text-slate-700">
                      {getFacultyName(lab.facultyInChargeId)}
                    </span>
                    {lab.technicianName && ` · Staff: ${lab.technicianName}`}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-slate-600">
                  {lab.description}
                </p>

                <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 text-xs text-slate-500">
                  <span>{lab.equipmentList.length} equipment item(s)</span>
                  <div className="flex items-center gap-3">
                    {lab.equipmentPdf && (
                      <span className="inline-flex items-center gap-1 text-[#1e3a5f] font-medium">
                        <FileText className="h-3.5 w-3.5" />
                        Inventory PDF
                      </span>
                    )}
                    <span>{lab.photos.length} photo(s)</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLab ? "Edit Laboratory" : "Add Laboratory"}
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="lab-form">
              Save Lab
            </Button>
          </>
        }
      >
        <form id="lab-form" onSubmit={saveLab} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Lab Name"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="e.g., Artificial Intelligence & HPC Lab"
              />
            </div>
            <Input
              label="Room Number"
              required
              value={form.roomNumber}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, roomNumber: e.target.value }))
              }
              placeholder="e.g., GJB-312"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Category"
              value={form.category}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  category: e.target.value as LabCategory,
                }))
              }
              options={[
                { label: "UG Teaching Lab", value: "UG Teaching Lab" },
                { label: "PG / Research Lab", value: "PG / Research Lab" },
              ]}
            />
            <Select
              label="Faculty In-Charge"
              value={form.facultyInChargeId}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  facultyInChargeId: e.target.value,
                }))
              }
              options={facultyOptions}
            />
            <Input
              label="Lab Technician / Staff"
              value={form.technicianName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, technicianName: e.target.value }))
              }
              placeholder="e.g., Mr. Rajesh Kumar Verma"
            />
          </div>

          <Textarea
            label="Description"
            rows={3}
            value={form.description}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, description: e.target.value }))
            }
          />
          <Textarea
            label="Major Experiments / Research Work"
            rows={2}
            value={form.majorExperiments}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, majorExperiments: e.target.value }))
            }
          />

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              Equipment List
            </label>
            <div className="flex gap-2">
              <Input
                value={newEquipment}
                onChange={(e) => setNewEquipment(e.target.value)}
                placeholder="e.g., 4 × Dual NVIDIA A100 GPU Nodes"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addEquipmentItem();
                  }
                }}
              />
              <Button variant="secondary" onClick={addEquipmentItem}>
                Add
              </Button>
            </div>
            {form.equipmentList.length > 0 && (
              <ul className="space-y-1.5 pt-1">
                {form.equipmentList.map((item, index) => (
                  <li
                    key={`${item}-${index}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() => removeEquipmentItem(index)}
                      aria-label="Remove equipment"
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <FileUpload
            label="Equipment Inventory PDF (Optional)"
            accept=".pdf,application/pdf"
            previewType="file"
            value={form.equipmentPdf}
            onChange={(equipmentPdf) =>
              setForm((prev) => ({ ...prev, equipmentPdf }))
            }
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="block text-sm font-medium text-slate-700">
                Lab Photos (Multiple)
              </span>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handlePhotoUpload}
              />
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ImagePlus className="h-4 w-4" />}
                onClick={() => photoInputRef.current?.click()}
              >
                Add Photos
              </Button>
            </div>
            {form.photos.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center text-xs text-slate-500">
                No photos uploaded yet. Select one or more images to preview.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {form.photos.map((photo, index) => (
                  <div
                    key={`${photo.name}-${index}`}
                    className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.url}
                      alt={photo.name}
                      className="h-24 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          photos: prev.photos.filter((_, i) => i !== index),
                        }))
                      }
                      aria-label="Remove photo"
                      className="absolute right-1.5 top-1.5 rounded-full bg-white/90 p-1 text-slate-600 shadow-xs hover:text-red-600 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <p className="truncate px-2 py-1 text-[11px] text-slate-600">
                      {photo.name}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          onChange(labs.filter((l) => l.id !== deleteTarget.id));
          onNotify("Laboratory deleted.");
          setDeleteTarget(null);
        }}
        message={`Are you sure you want to delete "${deleteTarget?.name ?? ""}"?`}
      />
    </div>
  );
}
