"use client";

import { useState, type FormEvent } from "react";
import {
  ExternalLink,
  FileText,
  Pencil,
  Pin,
  Plus,
  Trash2,
} from "lucide-react";
import type {
  NoticeCategory,
  NoticeItem,
  NoticesData,
  TimetableItem,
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
  Toggle,
} from "@/components/ui";

interface NoticesTabProps {
  data: NoticesData;
  onChange: (updated: NoticesData) => void;
  onNotify: (message: string, tone?: "success" | "info" | "error") => void;
}

const noticeCategories: NoticeCategory[] = [
  "Notice",
  "Event",
  "Seminar",
  "Recruitment",
];

export function NoticesTab({ data, onChange, onNotify }: NoticesTabProps) {
  const [noticeFilter, setNoticeFilter] = useState("ALL");

  // Notice modal
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<NoticeItem | null>(null);
  const [noticeForm, setNoticeForm] = useState<{
    title: string;
    category: NoticeCategory;
    publishDate: string;
    expiryDate: string;
    attachmentType: "pdf" | "link" | "none";
    pdfFile: UploadedFile | null;
    externalLink: string;
    isNew: boolean;
    isPinned: boolean;
  }>({
    title: "",
    category: "Notice",
    publishDate: new Date().toISOString().slice(0, 10),
    expiryDate: "",
    attachmentType: "pdf",
    pdfFile: null,
    externalLink: "",
    isNew: true,
    isPinned: false,
  });

  // Timetable modal
  const [ttModalOpen, setTtModalOpen] = useState(false);
  const [editingTt, setEditingTt] = useState<TimetableItem | null>(null);
  const [ttForm, setTtForm] = useState<{
    title: string;
    session: string;
    programYear: string;
    pdfFile: UploadedFile | null;
    isActive: boolean;
  }>({
    title: "",
    session: "Autumn 2026–27",
    programYear: "",
    pdfFile: null,
    isActive: true,
  });

  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "notice" | "timetable";
    id: string;
    label: string;
  } | null>(null);

  const visibleNotices = [...data.notices]
    .filter((n) => noticeFilter === "ALL" || n.category === noticeFilter)
    .sort((a, b) => Number(b.isPinned) - Number(a.isPinned));

  /* Notice CRUD */
  const openAddNotice = () => {
    setEditingNotice(null);
    setNoticeForm({
      title: "",
      category: "Notice",
      publishDate: new Date().toISOString().slice(0, 10),
      expiryDate: "",
      attachmentType: "pdf",
      pdfFile: null,
      externalLink: "",
      isNew: true,
      isPinned: false,
    });
    setNoticeModalOpen(true);
  };

  const openEditNotice = (item: NoticeItem) => {
    setEditingNotice(item);
    setNoticeForm({
      title: item.title,
      category: item.category,
      publishDate: item.publishDate,
      expiryDate: item.expiryDate,
      attachmentType: item.attachmentType,
      pdfFile: item.pdfFile,
      externalLink: item.externalLink,
      isNew: item.isNew,
      isPinned: item.isPinned,
    });
    setNoticeModalOpen(true);
  };

  const saveNotice = (e: FormEvent) => {
    e.preventDefault();
    if (!noticeForm.title.trim()) return;
    if (editingNotice) {
      onChange({
        ...data,
        notices: data.notices.map((n) =>
          n.id === editingNotice.id ? { ...n, ...noticeForm } : n
        ),
      });
      onNotify("Notice updated.");
    } else {
      onChange({
        ...data,
        notices: [{ id: createId("not"), ...noticeForm }, ...data.notices],
      });
      onNotify("Notice published.");
    }
    setNoticeModalOpen(false);
  };

  const toggleNoticeFlag = (id: string, key: "isNew" | "isPinned") => {
    onChange({
      ...data,
      notices: data.notices.map((n) =>
        n.id === id ? { ...n, [key]: !n[key] } : n
      ),
    });
  };

  /* Timetable CRUD */
  const openAddTt = () => {
    setEditingTt(null);
    setTtForm({
      title: "",
      session: "Autumn 2026–27",
      programYear: "",
      pdfFile: null,
      isActive: true,
    });
    setTtModalOpen(true);
  };

  const openEditTt = (tt: TimetableItem) => {
    setEditingTt(tt);
    setTtForm({
      title: tt.title,
      session: tt.session,
      programYear: tt.programYear,
      pdfFile: tt.pdfFile,
      isActive: tt.isActive,
    });
    setTtModalOpen(true);
  };

  const saveTimetable = (e: FormEvent) => {
    e.preventDefault();
    if (!ttForm.title.trim()) return;
    if (editingTt) {
      onChange({
        ...data,
        timetables: data.timetables.map((t) =>
          t.id === editingTt.id ? { ...t, ...ttForm } : t
        ),
      });
      onNotify("Timetable updated.");
    } else {
      onChange({
        ...data,
        timetables: [{ id: createId("tt"), ...ttForm }, ...data.timetables],
      });
      onNotify("Timetable added.");
    }
    setTtModalOpen(false);
  };

  const toggleTimetableActive = (id: string) => {
    onChange({
      ...data,
      timetables: data.timetables.map((t) =>
        t.id === id ? { ...t, isActive: !t.isActive } : t
      ),
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "notice") {
      onChange({
        ...data,
        notices: data.notices.filter((n) => n.id !== deleteTarget.id),
      });
      onNotify("Notice deleted.");
    } else {
      onChange({
        ...data,
        timetables: data.timetables.filter((t) => t.id !== deleteTarget.id),
      });
      onNotify("Timetable deleted.");
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notices & Timetables"
        description="Publish department announcements, seminars, recruitment notices, and semester timetables."
      />

      <SectionCard
        title="Notices & Events"
        description="Pinned notices remain at the top of the department notice board."
        contentClassName="p-0 sm:p-0"
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddNotice}
          >
            Add Notice
          </Button>
        }
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-5 py-3 sm:px-6">
          {["ALL", ...noticeCategories].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setNoticeFilter(cat)}
              className={
                noticeFilter === cat
                  ? "rounded-full bg-[#1e3a5f] px-3 py-1 text-xs font-medium text-white cursor-pointer"
                  : "rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              }
            >
              {cat === "ALL" ? "All" : cat}
            </button>
          ))}
        </div>

        {visibleNotices.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No notices found"
              description="Publish a notice, event, seminar, or recruitment announcement."
            />
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {visibleNotices.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 sm:px-6 hover:bg-slate-50/70"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="navy">{item.category}</Badge>
                    {item.isPinned && (
                      <Badge variant="warning">
                        <Pin className="h-3 w-3" />
                        Pinned
                      </Badge>
                    )}
                    {item.isNew && <Badge variant="danger">NEW</Badge>}
                    <span className="text-xs text-slate-500">
                      Published {formatDate(item.publishDate)}
                      {item.expiryDate &&
                        ` · Archives ${formatDate(item.expiryDate)}`}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </p>
                  {item.attachmentType === "pdf" && item.pdfFile && (
                    <p className="inline-flex items-center gap-1.5 text-xs text-[#1e3a5f]">
                      <FileText className="h-3.5 w-3.5" />
                      {item.pdfFile.name}
                    </p>
                  )}
                  {item.attachmentType === "link" && item.externalLink && (
                    <p className="inline-flex items-center gap-1.5 text-xs text-[#1e3a5f] truncate max-w-md">
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      {item.externalLink}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button
                    variant={item.isPinned ? "secondary" : "outline"}
                    size="sm"
                    onClick={() => toggleNoticeFlag(item.id, "isPinned")}
                  >
                    {item.isPinned ? "Unpin" : "Pin"}
                  </Button>
                  <Button
                    variant={item.isNew ? "secondary" : "outline"}
                    size="sm"
                    onClick={() => toggleNoticeFlag(item.id, "isNew")}
                  >
                    {item.isNew ? "Remove NEW" : "Mark NEW"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Edit notice"
                    onClick={() => openEditNotice(item)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete notice"
                    onClick={() =>
                      setDeleteTarget({
                        kind: "notice",
                        id: item.id,
                        label: item.title,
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
        title="Timetables & Downloads"
        description="Toggle timetables between Active and Archived without deleting previous sessions."
        contentClassName="p-0 sm:p-0"
        actions={
          <Button
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openAddTt}
          >
            Add Timetable
          </Button>
        }
      >
        {data.timetables.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No timetables uploaded"
              description="Upload class or laboratory timetables for students."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Title</th>
                  <th className="px-4 py-3">Session</th>
                  <th className="px-4 py-3">Program / Year</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.timetables.map((tt) => (
                  <tr key={tt.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-slate-900">{tt.title}</p>
                      {tt.pdfFile && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-[#1e3a5f]">
                          <FileText className="h-3.5 w-3.5" />
                          {tt.pdfFile.name}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{tt.session}</td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {tt.programYear}
                    </td>
                    <td className="px-4 py-3.5">
                      <Toggle
                        checked={tt.isActive}
                        onChange={() => toggleTimetableActive(tt.id)}
                        label={tt.isActive ? "Active" : "Archived"}
                      />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit timetable"
                          onClick={() => openEditTt(tt)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete timetable"
                          onClick={() =>
                            setDeleteTarget({
                              kind: "timetable",
                              id: tt.id,
                              label: tt.title,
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

      {/* Notice Modal */}
      <Modal
        open={noticeModalOpen}
        onClose={() => setNoticeModalOpen(false)}
        title={editingNotice ? "Edit Notice / Event" : "Add Notice / Event"}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setNoticeModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" form="notice-form">
              Save Notice
            </Button>
          </>
        }
      >
        <form id="notice-form" onSubmit={saveNotice} className="space-y-4">
          <Input
            label="Notice Title"
            required
            value={noticeForm.title}
            onChange={(e) =>
              setNoticeForm((prev) => ({ ...prev, title: e.target.value }))
            }
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select
              label="Category"
              value={noticeForm.category}
              onChange={(e) =>
                setNoticeForm((prev) => ({
                  ...prev,
                  category: e.target.value as NoticeCategory,
                }))
              }
              options={noticeCategories.map((c) => ({ label: c, value: c }))}
            />
            <Input
              label="Publish Date"
              type="date"
              required
              value={noticeForm.publishDate}
              onChange={(e) =>
                setNoticeForm((prev) => ({
                  ...prev,
                  publishDate: e.target.value,
                }))
              }
            />
            <Input
              label="Archive / Expiry Date"
              type="date"
              value={noticeForm.expiryDate}
              onChange={(e) =>
                setNoticeForm((prev) => ({
                  ...prev,
                  expiryDate: e.target.value,
                }))
              }
            />
          </div>

          <Select
            label="Attachment Type"
            value={noticeForm.attachmentType}
            onChange={(e) =>
              setNoticeForm((prev) => ({
                ...prev,
                attachmentType: e.target.value as "pdf" | "link" | "none",
              }))
            }
            options={[
              { label: "PDF Attachment", value: "pdf" },
              { label: "External Link", value: "link" },
              { label: "None", value: "none" },
            ]}
          />

          {noticeForm.attachmentType === "pdf" && (
            <FileUpload
              label="PDF Attachment"
              accept=".pdf,application/pdf"
              previewType="file"
              value={noticeForm.pdfFile}
              onChange={(pdfFile) =>
                setNoticeForm((prev) => ({ ...prev, pdfFile }))
              }
            />
          )}

          {noticeForm.attachmentType === "link" && (
            <Input
              label="External URL"
              type="url"
              placeholder="https://nitjsr.ac.in/..."
              value={noticeForm.externalLink}
              onChange={(e) =>
                setNoticeForm((prev) => ({
                  ...prev,
                  externalLink: e.target.value,
                }))
              }
            />
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <Toggle
              checked={noticeForm.isNew}
              onChange={(isNew) =>
                setNoticeForm((prev) => ({ ...prev, isNew }))
              }
              label='Show "NEW" Badge'
              description="Highlights this notice as recently published."
            />
            <Toggle
              checked={noticeForm.isPinned}
              onChange={(isPinned) =>
                setNoticeForm((prev) => ({ ...prev, isPinned }))
              }
              label="Pin to Top"
              description="Keeps this item at the top of the notice board."
            />
          </div>
        </form>
      </Modal>

      {/* Timetable Modal */}
      <Modal
        open={ttModalOpen}
        onClose={() => setTtModalOpen(false)}
        title={editingTt ? "Edit Timetable" : "Add Timetable"}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setTtModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="tt-form">
              Save Timetable
            </Button>
          </>
        }
      >
        <form id="tt-form" onSubmit={saveTimetable} className="space-y-4">
          <Input
            label="Title"
            required
            value={ttForm.title}
            onChange={(e) =>
              setTtForm((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="e.g., B.Tech CSE Class Timetable"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Semester / Session"
              required
              value={ttForm.session}
              onChange={(e) =>
                setTtForm((prev) => ({ ...prev, session: e.target.value }))
              }
              placeholder="e.g., Autumn 2026–27"
            />
            <Input
              label="Program / Year"
              value={ttForm.programYear}
              onChange={(e) =>
                setTtForm((prev) => ({ ...prev, programYear: e.target.value }))
              }
              placeholder="e.g., B.Tech (Sem III, V, VII)"
            />
          </div>
          <FileUpload
            label="Timetable PDF"
            accept=".pdf,application/pdf"
            previewType="file"
            value={ttForm.pdfFile}
            onChange={(pdfFile) => setTtForm((prev) => ({ ...prev, pdfFile }))}
          />
          <Toggle
            checked={ttForm.isActive}
            onChange={(isActive) =>
              setTtForm((prev) => ({ ...prev, isActive }))
            }
            label="Active Timetable"
            description="Turn off to mark as archived."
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
