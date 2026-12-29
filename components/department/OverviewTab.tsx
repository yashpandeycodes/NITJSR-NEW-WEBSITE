"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type {
  DepartmentCategory,
  DepartmentOverview,
  FacultyMember,
} from "@/types/department";
import { slugify } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionCard } from "@/components/layout/SectionCard";
import {
  FileUpload,
  Input,
  Select,
  Textarea,
} from "@/components/ui";

interface OverviewTabProps {
  data: DepartmentOverview;
  faculty: FacultyMember[];
  onSave: (updated: DepartmentOverview) => boolean;
  onNotify: (message: string, tone?: "success" | "info" | "error") => void;
  onDirty: () => void;
  onRegisterSave: (save: (() => void) | null) => void;
}

const categoryOptions = [
  { label: "Engineering", value: "Engineering" },
  { label: "Science", value: "Science" },
  { label: "Humanities", value: "Humanities" },
];

export function OverviewTab({
  data,
  faculty,
  onSave,
  onNotify,
  onDirty,
  onRegisterSave,
}: OverviewTabProps) {
  const [form, setForm] = useState<DepartmentOverview>(data);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const requestSave = useCallback(() => {
    formRef.current?.requestSubmit();
  }, []);

  useEffect(() => {
    onRegisterSave(requestSave);
    return () => onRegisterSave(null);
  }, [onRegisterSave, requestSave]);

  const facultyOptions = faculty.map((f) => ({
    label: `${f.name} (${f.designation})`,
    value: f.id,
  }));

  const selectedHod = faculty.find((f) => f.id === form.hodFacultyId);

  const updateField = <K extends keyof DepartmentOverview>(
    key: K,
    value: DepartmentOverview[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    onDirty();
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = "Department name is required.";
    if (!form.shortCode.trim()) nextErrors.shortCode = "Short code is required.";
    if (!form.slug.trim()) nextErrors.slug = "URL slug is required.";
    if (!form.officeEmail.trim()) {
      nextErrors.officeEmail = "Office email is required.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      onNotify("Please fix the highlighted required fields.", "error");
      return;
    }
    const saved = onSave({ ...form, slug: slugify(form.slug) });
    onNotify(
      saved
        ? "Department overview & HOD details saved locally."
        : "Could not save changes in this browser.",
      saved ? "success" : "error"
    );
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        title="Overview & HOD"
        description="Manage the department identity, branding media, public description, Head of Department message, and office contact details."
      />

      <SectionCard
        title="Basic Identity"
        description="Core details shown across the NIT Jamshedpur website header, cards, and URLs."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              label="Department Name"
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              error={errors.name}
              placeholder="e.g., Department of Computer Science & Engineering"
            />
          </div>
          <Input
            label="Short Code"
            required
            value={form.shortCode}
            onChange={(e) =>
              updateField("shortCode", e.target.value.toUpperCase())
            }
            error={errors.shortCode}
            placeholder="e.g., CSE"
          />
          <div className="sm:col-span-2 lg:col-span-1">
            <Input
              label="URL Slug"
              required
              value={form.slug}
              onChange={(e) => updateField("slug", e.target.value)}
              onBlur={() => updateField("slug", slugify(form.slug))}
              error={errors.slug}
              helperText={`Public path: /departments/${slugify(form.slug) || "..."}`}
            />
          </div>
          <Select
            label="Category"
            value={form.category}
            onChange={(e) =>
              updateField("category", e.target.value as DepartmentCategory)
            }
            options={categoryOptions}
          />
          <Input
            label="Established Year"
            value={form.establishedYear}
            onChange={(e) => updateField("establishedYear", e.target.value)}
            placeholder="e.g., 1992"
            inputMode="numeric"
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Media & Branding"
        description="Upload a banner image for the department homepage and an optional department emblem or icon."
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FileUpload
            label="Hero Banner Image"
            helperText="Recommended: 1600 × 500 px landscape JPG or PNG."
            accept="image/*"
            previewType="image"
            value={form.heroBanner}
            onChange={(file) => updateField("heroBanner", file)}
          />
          <FileUpload
            label="Department Logo / Icon (Optional)"
            helperText="Recommended: Square PNG with transparent background."
            accept="image/*"
            previewType="image"
            value={form.logo}
            onChange={(file) => updateField("logo", file)}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Descriptions & History"
        description="Written content displayed on the institute homepage card and the department's About page."
      >
        <div className="space-y-4">
          <Textarea
            label="Short Intro (for homepage cards)"
            rows={2}
            value={form.shortIntro}
            onChange={(e) => updateField("shortIntro", e.target.value)}
            helperText="Keep concise (1–2 sentences) for department listing cards."
          />
          <Textarea
            label="Full About the Department"
            rows={5}
            value={form.about}
            onChange={(e) => updateField("about", e.target.value)}
          />
          <Textarea
            label="History of the Department"
            rows={4}
            value={form.history}
            onChange={(e) => updateField("history", e.target.value)}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Head of Department (HOD)"
        description="Select the current HOD from the department faculty directory and update their welcome message."
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-end">
            <Select
              label="Current HOD"
              value={form.hodFacultyId}
              onChange={(e) => updateField("hodFacultyId", e.target.value)}
              options={facultyOptions}
              helperText="Pulled directly from the People → Faculty Mapping list."
            />
            {selectedHod && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                <p className="font-semibold text-slate-800">{selectedHod.name}</p>
                <p>
                  {selectedHod.email} · {selectedHod.phone}
                </p>
              </div>
            )}
          </div>
          <Textarea
            label="HOD's Message"
            rows={5}
            value={form.hodMessage}
            onChange={(e) => updateField("hodMessage", e.target.value)}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Office Contact Information"
        description="Official contact details displayed in the footer and contact section of the department page."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            label="Office Email"
            type="email"
            required
            value={form.officeEmail}
            onChange={(e) => updateField("officeEmail", e.target.value)}
            error={errors.officeEmail}
            placeholder="hod.dept@nitjsr.ac.in"
          />
          <Input
            label="Office Phone / Extension"
            value={form.officePhone}
            onChange={(e) => updateField("officePhone", e.target.value)}
            placeholder="+91-657-237-4120"
          />
          <Input
            label="Fax (Optional)"
            value={form.fax}
            onChange={(e) => updateField("fax", e.target.value)}
            placeholder="+91-657-237-3246"
          />
          <div className="sm:col-span-2 lg:col-span-3">
            <Input
              label="Building / Location Address"
              value={form.buildingAddress}
              onChange={(e) => updateField("buildingAddress", e.target.value)}
              placeholder="Building name, block, NIT Jamshedpur, Adityapur – 831014"
            />
          </div>
        </div>
      </SectionCard>

    </form>
  );
}
