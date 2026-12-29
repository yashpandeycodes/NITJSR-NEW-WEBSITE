"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2, X } from "lucide-react";
import type { CourseDetails, CourseItem, SyllabusModule } from "@/types/department";
import { createId } from "@/lib/utils";
import { Badge, Button, Input, Modal, Textarea } from "@/components/ui";

interface CourseDetailsModalProps {
  open: boolean;
  onClose: () => void;
  course: CourseItem | null;
  onSave: (details: CourseDetails) => void;
}

function DynamicStringList({
  label,
  placeholder,
  items,
  onChange,
}: {
  label: string;
  placeholder: string;
  items: string[];
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState("");

  const addItem = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([...items, trimmed]);
    setDraft("");
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addItem();
            }
          }}
        />
        <Button variant="secondary" onClick={addItem}>
          Add
        </Button>
      </div>
      {items.length > 0 && (
        <ul className="space-y-1.5 pt-1">
          {items.map((item, idx) => (
            <li
              key={`${label}-${idx}`}
              className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 leading-relaxed"
            >
              <span className="flex-1">{item}</span>
              <button
                type="button"
                aria-label={`Remove item ${idx + 1}`}
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                className="text-slate-400 hover:text-red-600 cursor-pointer shrink-0 mt-0.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function CourseDetailsModal({
  open,
  onClose,
  course,
  onSave,
}: CourseDetailsModalProps) {
  const [details, setDetails] = useState<CourseDetails>(
    course?.details ?? {
      modules: [],
      objectives: [],
      outcomes: [],
      essentialReadings: [],
      supplementaryReadings: [],
    }
  );

  const [newModule, setNewModule] = useState<{
    title: string;
    topics: string;
    hours: string;
  }>({ title: "", topics: "", hours: "8" });

  if (!course) return null;

  const addModule = () => {
    if (!newModule.title.trim()) return;
    const mod: SyllabusModule = {
      id: createId("mod"),
      title: newModule.title.trim(),
      topics: newModule.topics.trim(),
      hours: Number(newModule.hours) || 0,
    };
    setDetails((prev) => ({ ...prev, modules: [...prev.modules, mod] }));
    setNewModule({ title: "", topics: "", hours: "8" });
  };

  const removeModule = (id: string) => {
    setDetails((prev) => ({
      ...prev,
      modules: prev.modules.filter((m) => m.id !== id),
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(details);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${course.code}: ${course.title}`}
      description={`Sem ${course.semester} · L-T-P ${course.ltp} · ${course.credits} Credits · ${course.subjectNature}`}
      size="xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="course-details-form">
            Save Course Details
          </Button>
        </>
      }
    >
      <form id="course-details-form" onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <Badge variant="navy">{course.type}</Badge>
          <Badge variant="info">{course.subjectNature}</Badge>
          {course.coordinator && (
            <span>
              Coordinator:{" "}
              <strong className="text-slate-800">{course.coordinator}</strong>
            </span>
          )}
        </div>

        {/* Syllabus Modules */}
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Syllabus Modules ({details.modules.length})
            </h3>
            <span className="text-xs text-slate-500">
              Total:{" "}
              {details.modules.reduce((sum, m) => sum + (m.hours || 0), 0)} hrs
            </span>
          </div>

          {details.modules.length > 0 && (
            <div className="space-y-2">
              {details.modules.map((mod) => (
                <div
                  key={mod.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-slate-900">
                        {mod.title}
                      </p>
                      <Badge variant="neutral">{mod.hours} hrs</Badge>
                    </div>
                    {mod.topics && (
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {mod.topics}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Remove module"
                    onClick={() => removeModule(mod.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-600" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2.5 pt-2 border-t border-slate-200">
            <p className="text-xs font-medium text-slate-600">Add New Module</p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
              <div className="sm:col-span-3">
                <Input
                  placeholder="Module title (e.g., Module 1: Linear Structures)"
                  value={newModule.title}
                  onChange={(e) =>
                    setNewModule((prev) => ({ ...prev, title: e.target.value }))
                  }
                />
              </div>
              <Input
                type="number"
                min={0}
                placeholder="Hours"
                value={newModule.hours}
                onChange={(e) =>
                  setNewModule((prev) => ({ ...prev, hours: e.target.value }))
                }
              />
            </div>
            <Textarea
              rows={2}
              placeholder="Topics covered in this module..."
              value={newModule.topics}
              onChange={(e) =>
                setNewModule((prev) => ({ ...prev, topics: e.target.value }))
              }
            />
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={addModule}
            >
              Add Module
            </Button>
          </div>
        </div>

        <DynamicStringList
          label="Course Objectives"
          placeholder="Add a course objective and click Add"
          items={details.objectives}
          onChange={(objectives) =>
            setDetails((prev) => ({ ...prev, objectives }))
          }
        />

        <DynamicStringList
          label="Course Outcomes (COs)"
          placeholder="e.g., CO1: Analyze algorithm complexity..."
          items={details.outcomes}
          onChange={(outcomes) => setDetails((prev) => ({ ...prev, outcomes }))}
        />

        <DynamicStringList
          label="Essential Readings (Textbooks)"
          placeholder="Author — Title (Publisher)"
          items={details.essentialReadings}
          onChange={(essentialReadings) =>
            setDetails((prev) => ({ ...prev, essentialReadings }))
          }
        />

        <DynamicStringList
          label="Supplementary Readings (References)"
          placeholder="Author — Reference Book / Paper"
          items={details.supplementaryReadings}
          onChange={(supplementaryReadings) =>
            setDetails((prev) => ({ ...prev, supplementaryReadings }))
          }
        />
      </form>
    </Modal>
  );
}
