import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronLeft, Plus, FlaskConical, X, CheckCircle2, Clock, Ban, ClipboardList } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { labOrdersApi } from "@/lib/api";
import type { LabOrder, LabOrderPriority, LabResultItem, LabResultFlag } from "@/types";

const PRIORITY_COLORS: Record<LabOrderPriority, string> = {
  ROUTINE: "bg-gray-100 text-gray-600",
  URGENT: "bg-amber-50 text-amber-700",
  STAT: "bg-red-50 text-red-700",
};

const STATUS_META: Record<string, { label: string; color: string; icon: any }> = {
  REQUESTED: { label: "Requested", color: "bg-sky-50 text-sky-700", icon: Clock },
  IN_PROGRESS: { label: "In Progress", color: "bg-amber-50 text-amber-700", icon: FlaskConical },
  COMPLETED: { label: "Completed", color: "bg-emerald-50 text-emerald-700", icon: CheckCircle2 },
  CANCELLED: { label: "Cancelled", color: "bg-gray-100 text-gray-500", icon: Ban },
};

const FLAG_COLORS: Record<LabResultFlag, string> = {
  NORMAL: "text-emerald-600",
  LOW: "text-sky-600",
  HIGH: "text-amber-600",
  CRITICAL: "text-red-600",
};

function formatDate(iso?: string) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return iso;
  }
}

export default function LabOrdersPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const patientId = searchParams.get("patient_id") || (user?.role === "PATIENT" ? user.id : "");
  const role = user?.role;

  const [orders, setOrders] = useState<LabOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  // create form (doctor)
  const [formPatientId, setFormPatientId] = useState(patientId);
  const [testNamesInput, setTestNamesInput] = useState("");
  const [priority, setPriority] = useState<LabOrderPriority>("ROUTINE");
  const [clinicalNotes, setClinicalNotes] = useState("");

  // result submission (lab scientist)
  const [resultTarget, setResultTarget] = useState<string | null>(null);
  const [resultSummary, setResultSummary] = useState("");
  const [resultItems, setResultItems] = useState<LabResultItem[]>([{ name: "", value: "", unit: "", reference_range: "", flag: "NORMAL" }]);
  const [resultFileUrl, setResultFileUrl] = useState("");

  async function fetchOrders() {
    try {
      setLoading(true);
      const res = await labOrdersApi.list({ patient_id: role !== "LAB_SCIENTIST" ? (patientId || undefined) : undefined, sort_by: "requested_at", sort_order: "desc", limit: 50 });
      setOrders(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load lab orders");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId, role]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const testNames = testNamesInput.split(",").map((t) => t.trim()).filter(Boolean);
    if (!formPatientId || testNames.length === 0) {
      toast.error("Patient ID and at least one test name are required.");
      return;
    }
    setSaving(true);
    try {
      await labOrdersApi.create({ patient_id: formPatientId, test_names: testNames, priority, clinical_notes: clinicalNotes || undefined });
      toast.success("Lab order placed.");
      setShowForm(false);
      setTestNamesInput("");
      setClinicalNotes("");
      fetchOrders();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create lab order");
    } finally {
      setSaving(false);
    }
  }

  async function handleClaim(id: string) {
    try {
      await labOrdersApi.claim(id);
      toast.success("Order claimed. You can now run the test and submit results.");
      fetchOrders();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to claim order");
    }
  }

  async function handleCancel(id: string) {
    if (!confirm("Cancel this lab order?")) return;
    try {
      await labOrdersApi.cancel(id);
      toast.success("Order cancelled.");
      fetchOrders();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel order");
    }
  }

  function openResultForm(id: string) {
    setResultTarget(id);
    setResultSummary("");
    setResultItems([{ name: "", value: "", unit: "", reference_range: "", flag: "NORMAL" }]);
    setResultFileUrl("");
  }

  function updateResultItem(idx: number, field: keyof LabResultItem, value: string) {
    setResultItems((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)));
  }

  async function handleSubmitResult(id: string) {
    const cleanItems = resultItems.filter((item) => item.name && item.value);
    if (!resultSummary && cleanItems.length === 0) {
      toast.error("Provide a result summary or at least one result item.");
      return;
    }
    try {
      await labOrdersApi.submitResult(id, { result_summary: resultSummary, result_items: cleanItems, result_file_url: resultFileUrl || undefined });
      toast.success("Result submitted and shared with the ordering doctor.");
      setResultTarget(null);
      fetchOrders();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit result");
    }
  }

  const isDoctor = role === "DOCTOR" || role === "ADMIN";
  const isLabScientist = role === "LAB_SCIENTIST";

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link to="/dashboard" className="text-gray-400 hover:text-gray-600"><ChevronLeft className="w-5 h-5" /></Link>
          <h1 className="font-semibold text-gray-900">Lab Orders</h1>
          {isDoctor && (
            <button onClick={() => { setShowForm(true); setFormPatientId(patientId); }} className="ml-auto flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-sky-500 text-white hover:bg-sky-600 transition-colors">
              <Plus className="w-3.5 h-3.5" /> Order Test
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {isLabScientist && (
          <div className="mb-4 p-3 bg-sky-50 border border-sky-100 rounded-xl text-sm text-sky-700 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 shrink-0" /> Showing unclaimed requests and orders assigned to you.
          </div>
        )}

        {showForm && (
          <div className="mb-6 bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">Order a Lab Test</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Patient ID</label>
                <input value={formPatientId} onChange={(e) => setFormPatientId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" placeholder="Patient user ID" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Test(s) — comma separated</label>
                <input value={testNamesInput} onChange={(e) => setTestNamesInput(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" placeholder="Full Blood Count, Malaria Test" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Priority</label>
                <select value={priority} onChange={(e) => setPriority(e.target.value as LabOrderPriority)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400">
                  <option value="ROUTINE">Routine</option>
                  <option value="URGENT">Urgent</option>
                  <option value="STAT">STAT</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Clinical notes (optional)</label>
                <textarea value={clinicalNotes} onChange={(e) => setClinicalNotes(e.target.value)} rows={3}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" placeholder="Reason for test / relevant history" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={saving} className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold rounded-xl disabled:opacity-50">
                  {saving ? "Placing order..." : "Place Order"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full" /></div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center">
            <FlaskConical className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No lab orders found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => {
              const meta = STATUS_META[o.status];
              const StatusIcon = meta.icon;
              const canClaim = isLabScientist && o.status === "REQUESTED";
              const canSubmitResult = isLabScientist && o.status === "IN_PROGRESS" && o.lab_scientist_id === user?.id;
              const canCancel = ((role === "DOCTOR" && o.doctor_id === user?.id) || role === "ADMIN") && (o.status === "REQUESTED" || o.status === "IN_PROGRESS");

              return (
                <div key={o.id} className="bg-white rounded-2xl border border-gray-100 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${meta.color}`}>
                      <StatusIcon className="w-3 h-3" /> {meta.label}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[o.priority]}`}>{o.priority}</span>
                    <span className="ml-auto text-[11px] text-gray-400">{formatDate(o.requested_at)}</span>
                  </div>

                  <h3 className="text-sm font-semibold text-gray-900 mt-2">{o.test_names.join(", ")}</h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Ordered by Dr. {o.doctor_name}{o.patient?.name && <> · Patient: {o.patient.name}</>}
                    {o.lab_scientist_name && <> · Lab: {o.lab_scientist_name}</>}
                  </p>
                  {o.clinical_notes && <p className="text-xs text-gray-500 mt-1 italic">"{o.clinical_notes}"</p>}

                  {o.status === "COMPLETED" && (
                    <div className="mt-3 pt-3 border-t border-gray-50">
                      {o.result_summary && <p className="text-sm text-gray-700 mb-2">{o.result_summary}</p>}
                      {o.result_items && o.result_items.length > 0 && (
                        <div className="space-y-1">
                          {o.result_items.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between text-xs bg-gray-50 rounded-lg px-3 py-1.5">
                              <span className="text-gray-600">{item.name}</span>
                              <span className={`font-semibold ${item.flag ? FLAG_COLORS[item.flag] : "text-gray-800"}`}>
                                {item.value} {item.unit} {item.flag && item.flag !== "NORMAL" && `(${item.flag})`}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      {o.result_file_url && (
                        <a href={o.result_file_url} target="_blank" rel="noreferrer" className="text-xs text-sky-600 hover:underline mt-2 inline-block">View attached result file →</a>
                      )}
                      <p className="text-[10px] text-gray-400 mt-2">Shared with ordering doctor {formatDate(o.shared_with_doctor_at)}</p>
                    </div>
                  )}

                  <div className="flex items-center gap-3 mt-3">
                    {canClaim && (
                      <button onClick={() => handleClaim(o.id)} className="text-xs font-semibold px-3 py-1.5 bg-sky-500 text-white rounded-lg hover:bg-sky-600">Claim Order</button>
                    )}
                    {canSubmitResult && (
                      <button onClick={() => openResultForm(o.id)} className="text-xs font-semibold px-3 py-1.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600">Submit Result</button>
                    )}
                    {canCancel && (
                      <button onClick={() => handleCancel(o.id)} className="text-xs text-red-400 hover:text-red-600">Cancel</button>
                    )}
                  </div>

                  {resultTarget === o.id && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-xl space-y-3">
                      <div>
                        <label className="text-xs font-medium text-gray-600 mb-1.5 block">Result summary</label>
                        <textarea value={resultSummary} onChange={(e) => setResultSummary(e.target.value)} rows={2}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-sky-400" placeholder="Overall summary of findings" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-gray-600 block">Result items</label>
                        {resultItems.map((item, idx) => (
                          <div key={idx} className="grid grid-cols-5 gap-1.5">
                            <input placeholder="Name" value={item.name} onChange={(e) => updateResultItem(idx, "name", e.target.value)} className="col-span-2 px-2 py-1.5 border border-gray-200 rounded-lg text-xs" />
                            <input placeholder="Value" value={item.value} onChange={(e) => updateResultItem(idx, "value", e.target.value)} className="px-2 py-1.5 border border-gray-200 rounded-lg text-xs" />
                            <input placeholder="Unit" value={item.unit} onChange={(e) => updateResultItem(idx, "unit", e.target.value)} className="px-2 py-1.5 border border-gray-200 rounded-lg text-xs" />
                            <select value={item.flag} onChange={(e) => updateResultItem(idx, "flag", e.target.value)} className="px-2 py-1.5 border border-gray-200 rounded-lg text-xs">
                              <option value="NORMAL">Normal</option>
                              <option value="LOW">Low</option>
                              <option value="HIGH">High</option>
                              <option value="CRITICAL">Critical</option>
                            </select>
                          </div>
                        ))}
                        <button type="button" onClick={() => setResultItems((prev) => [...prev, { name: "", value: "", unit: "", reference_range: "", flag: "NORMAL" }])}
                          className="text-xs text-sky-600 hover:underline">+ Add another item</button>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-600 mb-1.5 block">Result file URL (optional)</label>
                        <input value={resultFileUrl} onChange={(e) => setResultFileUrl(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs" placeholder="https://..." />
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleSubmitResult(o.id)} className="text-xs font-semibold px-3 py-1.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600">Submit & Share with Doctor</button>
                        <button onClick={() => setResultTarget(null)} className="text-xs font-medium text-gray-500 hover:text-gray-700">Cancel</button>
                      </div>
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