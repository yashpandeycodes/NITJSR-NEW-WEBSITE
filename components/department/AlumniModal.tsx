"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type {
  AlumniDegree,
  AlumniRecord,
  CareerTrack,
  PublishStatus,
  UploadedFile,
} from "@/types/department";
import {
  Button,
  FileUpload,
  Input,
  Modal,
  Select,
  Textarea,
  Toggle,
} from "@/components/ui";

export type AlumniFormState = Omit<AlumniRecord, "id">;

interface AlumniModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  initialValues: AlumniFormState;
  onSubmit: (values: AlumniFormState) => void;
}

const degreeOptions: AlumniDegree[] = [
  "B.Tech",
  "M.Tech",
  "MCA",
  "M.Sc",
  "Ph.D.",
  "B.E./B.Sc. Engg.",
];

const careerTrackOptions: CareerTrack[] = [
  "Industry",
  "Higher Studies",
  "Academia",
  "Entrepreneurship",
  "Govt/PSU",
];

export function AlumniModal({
  open,
  onClose,
  title,
  initialValues,
  onSubmit,
}: AlumniModalProps) {
  const [form, setForm] = useState<AlumniFormState>(initialValues);
  const [prevOrgInput, setPrevOrgInput] = useState("");

  const addPreviousOrg = () => {
    const trimmed = prevOrgInput.trim();
    if (!trimmed) return;
    if (form.previousOrganizations.includes(trimmed)) {
      setPrevOrgInput("");
      return;
    }
    setForm((prev) => ({
      ...prev,
      previousOrganizations: [...prev.previousOrganizations, trimmed],
    }));
    setPrevOrgInput("");
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.graduationYear.trim()) return;
    onSubmit(form);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description="Complete alumnus profile for the official department alumni directory."
      size="xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="alumni-form">
            Save Alumnus
          </Button>
        </>
      }
    >
      <form id="alumni-form" onSubmit={handleFormSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              label="Full Name"
              required
              value={form.fullName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, fullName: e.target.value }))
              }
            />
          </div>
          <Select
            label="Publication Status"
            value={form.status}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                status: e.target.value as PublishStatus,
              }))
            }
            options={[
              { label: "Published", value: "Published" },
              { label: "Draft", value: "Draft" },
            ]}
          />
          <Select
            label="Degree"
            value={form.degree}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                degree: e.target.value as AlumniDegree,
              }))
            }
            options={degreeOptions.map((d) => ({ label: d, value: d }))}
          />
          <Input
            label="Graduation Year"
            required
            inputMode="numeric"
            placeholder="e.g., 2015"
            value={form.graduationYear}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, graduationYear: e.target.value }))
            }
          />
          <Input
            label="Roll No. (Optional)"
            value={form.rollNo}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, rollNo: e.target.value }))
            }
            placeholder="e.g., 2011UGCS018"
          />
        </div>

        <FileUpload
          label="Profile Photo (Optional)"
          accept="image/*"
          previewType="image"
          value={form.photo}
          onChange={(photo: UploadedFile | null) =>
            setForm((prev) => ({ ...prev, photo }))
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Career Track"
            value={form.careerTrack}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                careerTrack: e.target.value as CareerTrack,
              }))
            }
            options={careerTrackOptions.map((c) => ({ label: c, value: c }))}
          />
          <Input
            label="Current Role"
            value={form.currentRole}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, currentRole: e.target.value }))
            }
            placeholder="e.g., Principal Software Engineer"
          />
          <Input
            label="Current Organization / University"
            value={form.currentOrganization}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                currentOrganization: e.target.value,
              }))
            }
          />
          <Input
            label="Current Location (City, Country)"
            value={form.currentLocation}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, currentLocation: e.target.value }))
            }
            placeholder="e.g., Bengaluru, India"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">
            Previous Organizations (Tags)
          </label>
          <div className="flex gap-2">
            <Input
              value={prevOrgInput}
              onChange={(e) => setPrevOrgInput(e.target.value)}
              placeholder="Type organization name and press Add"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addPreviousOrg();
                }
              }}
            />
            <Button variant="secondary" onClick={addPreviousOrg}>
              Add
            </Button>
          </div>
          {form.previousOrganizations.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {form.previousOrganizations.map((org) => (
                <span
                  key={org}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                >
                  {org}
                  <button
                    type="button"
                    aria-label={`Remove ${org}`}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        previousOrganizations: prev.previousOrganizations.filter(
                          (item) => item !== org
                        ),
                      }))
                    }
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <Textarea
          label="Short Bio / Key Achievement"
          rows={3}
          value={form.bio}
          onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="LinkedIn URL"
            type="url"
            placeholder="https://linkedin.com/in/..."
            value={form.linkedInUrl}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, linkedInUrl: e.target.value }))
            }
          />
          <Input
            label="Personal / Google Scholar Link"
            type="url"
            placeholder="https://..."
            value={form.scholarUrl}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, scholarUrl: e.target.value }))
            }
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, email: e.target.value }))
              }
            />
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, phone: e.target.value }))
              }
            />
          </div>
          <Toggle
            checked={form.showContactPublicly}
            onChange={(showContactPublicly) =>
              setForm((prev) => ({ ...prev, showContactPublicly }))
            }
            label="Show Email & Phone Publicly"
            description="Off by default to protect alumni privacy."
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-center">
          <Toggle
            checked={form.isNotable}
            onChange={(isNotable) =>
              setForm((prev) => ({ ...prev, isNotable }))
            }
            label="Notable Alumnus"
            description="Feature this profile in the Notable Alumni spotlight."
          />
          <Input
            label="Display Order"
            type="number"
            min={1}
            value={String(form.displayOrder)}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                displayOrder: Number(e.target.value) || 1,
              }))
            }
          />
        </div>
      </form>
    </Modal>
  );
}
