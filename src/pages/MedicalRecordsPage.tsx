import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronLeft, Plus, FileText, Share2, Trash2, Pencil, X, Lock, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { medicalRecordsApi } from "@/lib/api";
import type { MedicalRecord, MedicalRecordCreateRequest, RecordType, RecordStatus } from "@/types";

const TYPE_OPTIONS: { value: RecordType; label: string }[] = [
  { value: "CONSULTATION_NOTE", label: "Consultation Note" },
  { value: "DIAGNOSIS", label: "Diagnosis" },
  { value: "PROGRESS_NOTE", label: "Progress Note" },
  { value: "DISCHARGE_SUMMARY", label: "Discharge Summary" },
  { value: "REFERRAL", label: "Referral" },
  { value: "GENERAL", label: "General" },
];

const TYPE_COLORS: Record<RecordType, string> = {
  CONSULTATION_NOTE: "bg-sky-50 text-sky-700",
  DIAGNOSIS: "bg-red-50 text-red-700",
  PROGRESS_NOTE: "bg-emerald-50 text-emerald-700",
  DISCHARGE_SUMMARY: "bg-purple-50 text-purple-700",
  REFERRAL: "bg-amber-50 text-amber-700",
  GENERAL: "bg-gray-100 text-gray-700",
};

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return iso;
  }
}

const EMPTY_FORM: MedicalRecordCreateRequest = {
  patient_id: "",
  type: "GENERAL",
  title: "",
  content: "",
  diagnosis: "",
  status: "DRAFT",
};

export default function MedicalRecordsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const patientId = searchParams.get("patient_id") || (user?.role === "PATIENT" ? user.id : "");

  const isPractitioner = user?.role !== "PATIENT";

  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<MedicalRecordCreateRequest>({ ...EMPTY_FORM, patient_id: patientId });
  const [editing, setEditing] = useState<MedicalRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [shareTarget, setShareTarget] = useState<string | null>(null);
  const [shareUserId, setShareUserId] = useState("");

  async function fetchRecords() {
    try {
      setLoading(true);
      const res = await medicalRecordsApi.list({ patient_id: patientId || undefined, sort_by: "created_at", sort_order: "desc", limit: 50 });
      setRecords(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load records");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId]);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, patient_id: patientId });
    setShowForm(true);
  }

  function openEdit(record: MedicalRecord) {
    setEditing(record);
    setForm({
      patient_id: record.patient_id,
      type: record.type,
      title: record.title,
      content: record.content,
      diagnosis: record.diagnosis || "",
      status: record.status,
    });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.patient_id || !form.title || !form.content) {
      toast.error("Patient ID, title, and content are required.");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await medicalRecordsApi.update(editing.id, {
          title: form.title,
          content: form.content,
          diagnosis: form.diagnosis,
          status: form.status as RecordStatus,
        });
        toast.success("Record updated.");
      } else {
        await medicalRecordsApi.create(form);
        toast.success("Record created.");
      }
      setShowForm(false);
      fetchRecords();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save record");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this record? This cannot be undone.")) return;
    try {
      await medicalRecordsApi.delete(id);
      toast.success("Record deleted.");
      fetchRecords();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete record");
    }
  }

  async function handleShare(id: string) {
    if (!shareUserId.trim()) {
      toast.error("Enter the practitioner's user ID to share with.");
      return;
    }
    try {
      await medicalRecordsApi.share(id, shareUserId.trim());
      toast.success("Record shared.");
      setShareTarget(null);
      setShareUserId("");
      fetchRecords();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to share record");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link to="/dashboard" className="text-gray-400 hover:text-gray-600"><ChevronLeft className="w-5 h-5" /></Link>
          <h1 className="font-semibold text-gray-900">Medical Records</h1>
          {isPractitioner && (
            <button onClick={openCreate} className="ml-auto flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-sky-500 text-white hover:bg-sky-600 transition-colors">
              <Plus className="w-3.5 h-3.5" /> New Note
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {!patientId && isPractitioner && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-100 rounded-xl text-sm text-amber-700">
            Showing notes you authored or that have been shared with you. Add <code className="font-mono">?patient_id=...</code> to the URL to scope to a specific patient.
          </div>
        )}

        {showForm && (
          <div className="mb-6 bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">{editing ? "Edit Note" : "New Clinical Note / Report"}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!editing && (
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Patient ID</label>
                  <input value={form.patient_id} onChange={(e) => setForm((p) => ({ ...p, patient_id: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                    placeholder="Patient user ID" />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Type</label>
                  <select disabled={!!editing} value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value as RecordType }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:bg-gray-50 disabled:text-gray-400">
                    {TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1.5 block">Status</label>
                  <select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as RecordStatus }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400">
                    <option value="DRAFT">Draft</option>
                    <option value="FINALIZED">Finalized</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Title</label>
                <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                  placeholder="e.g. Follow-up consultation" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Content</label>
                <textarea value={form.content} onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} rows={5}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                  placeholder="Clinical findings, observations, plan..." />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Diagnosis (optional)</label>
                <input value={form.diagnosis} onChange={(e) => setForm((p) => ({ ...p, diagnosis: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                  placeholder="e.g. Acute pharyngitis" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={saving} className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold rounded-xl disabled:opacity-50">
                  {saving ? "Saving..." : editing ? "Save Changes" : "Create Note"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full" /></div>
        ) : records.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center">
            <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No medical records found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((r) => {
              const isAuthor = r.author_id === user?.id;
              const isExpanded = expanded === r.id;
              return (
                <div key={r.id} className="bg-white rounded-2xl border border-gray-100 p-4">
                  <div className="flex flex-wrap items-start gap-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${TYPE_COLORS[r.type]}`}>{r.type.replace(/_/g, " ")}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${r.status === "FINALIZED" ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                      {r.status === "FINALIZED" ? <CheckCircle2 className="w-3 h-3 inline mr-0.5" /> : <Pencil className="w-3 h-3 inline mr-0.5" />}
                      {r.status === "FINALIZED" ? "Finalized" : "Draft"}
                    </span>
                    {r.shared_with?.length > 0 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 flex items-center gap-1">
                        <Share2 className="w-3 h-3" /> Shared with {r.shared_with.length}
                      </span>
                    )}
                    <div className="ml-auto flex items-center gap-2">
                      {isAuthor && (
                        <>
                          <button onClick={() => setShareTarget(shareTarget === r.id ? null : r.id)} className="text-xs text-sky-600 hover:underline flex items-center gap-1"><Share2 className="w-3.5 h-3.5" /> Share</button>
                          <button onClick={() => openEdit(r)} className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"><Pencil className="w-3.5 h-3.5" /> Edit</button>
                          <button onClick={() => handleDelete(r.id)} className="text-xs text-red-400 hover:text-red-600 flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                        </>
                      )}
                    </div>
                  </div>

                  <h3 className="text-sm font-semibold text-gray-900 mt-2">{r.title}</h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    {r.author_name} ({r.author_role?.replace("_", " ").toLowerCase()}) · {formatDate(r.created_at)}
                    {r.patient?.name && <> · Patient: {r.patient.name}</>}
                  </p>

                  <p className={`text-sm text-gray-600 mt-2 ${isExpanded ? "" : "line-clamp-2"}`}>{r.content}</p>
                  {r.content.length > 140 && (
                    <button onClick={() => setExpanded(isExpanded ? null : r.id)} className="text-xs text-sky-600 hover:underline mt-1">
                      {isExpanded ? "Show less" : "Read more"}
                    </button>
                  )}

                  {r.diagnosis && (
                    <p className="text-xs text-gray-500 mt-2 pt-2 border-t border-gray-50">
                      <span className="font-semibold text-gray-700">Diagnosis:</span> {r.diagnosis}
                    </p>
                  )}

                  {shareTarget === r.id && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-xl flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <input value={shareUserId} onChange={(e) => setShareUserId(e.target.value)}
                        placeholder="Practitioner user ID"
                        className="flex-1 px-2 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-sky-400" />
                      <button onClick={() => handleShare(r.id)} className="text-xs font-semibold px-3 py-1.5 bg-sky-500 text-white rounded-lg hover:bg-sky-600">Share</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}