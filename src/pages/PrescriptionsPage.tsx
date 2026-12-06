import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronLeft, Plus, Pill, X, CheckCircle2, Clock, Ban, ClipboardList, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { prescriptionsApi } from "@/lib/api";
import type { Prescription, PrescriptionItem } from "@/types";

const STATUS_META: Record<string, { label: string; color: string; icon: any }> = {
  PENDING: { label: "Pending", color: "bg-sky-50 text-sky-700", icon: Clock },
  PROCESSING: { label: "Processing", color: "bg-amber-50 text-amber-700", icon: Pill },
  DISPENSED: { label: "Dispensed", color: "bg-emerald-50 text-emerald-700", icon: CheckCircle2 },
  CANCELLED: { label: "Cancelled", color: "bg-gray-100 text-gray-500", icon: Ban },
};

const EMPTY_ITEM: PrescriptionItem = { drug_name: "", dosage: "", frequency: "", duration: "", quantity: "", instructions: "" };

function formatDate(iso?: string) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return iso;
  }
}

export default function PrescriptionsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const patientId = searchParams.get("patient_id") || (user?.role === "PATIENT" ? user.id : "");
  const role = user?.role;

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  // create form (doctor)
  const [formPatientId, setFormPatientId] = useState(patientId);
  const [medications, setMedications] = useState<PrescriptionItem[]>([{ ...EMPTY_ITEM }]);
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");

  // dispense (pharmacist)
  const [dispenseTarget, setDispenseTarget] = useState<string | null>(null);
  const [dispenseNotes, setDispenseNotes] = useState("");

  async function fetchPrescriptions() {
    try {
      setLoading(true);
      const res = await prescriptionsApi.list({ patient_id: role !== "PHARMACIST" ? (patientId || undefined) : undefined, sort_by: "created_at", sort_order: "desc", limit: 50 });
      setPrescriptions(res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load prescriptions");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPrescriptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId, role]);

  function updateMedication(idx: number, field: keyof PrescriptionItem, value: string) {
    setMedications((prev) => prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m)));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const cleanMeds = medications.filter((m) => m.drug_name.trim());
    if (!formPatientId || cleanMeds.length === 0) {
      toast.error("Patient ID and at least one medication (with a drug name) are required.");
      return;
    }
    setSaving(true);
    try {
      await prescriptionsApi.create({ patient_id: formPatientId, medications: cleanMeds, diagnosis: diagnosis || undefined, notes: notes || undefined });
      toast.success("Prescription issued.");
      setShowForm(false);
      setMedications([{ ...EMPTY_ITEM }]);
      setDiagnosis("");
      setNotes("");
      fetchPrescriptions();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to issue prescription");
    } finally {
      setSaving(false);
    }
  }

  async function handleClaim(id: string) {
    try {
      await prescriptionsApi.claim(id);
      toast.success("Prescription claimed. Ready to dispense once filled.");
      fetchPrescriptions();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to claim prescription");
    }
  }

  async function handleDispense(id: string) {
    try {
      await prescriptionsApi.dispense(id, { dispense_notes: dispenseNotes || undefined });
      toast.success("Prescription marked as dispensed.");
      setDispenseTarget(null);
      setDispenseNotes("");
      fetchPrescriptions();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to dispense prescription");
    }
  }

  async function handleCancel(id: string) {
    if (!confirm("Cancel this prescription?")) return;
    try {
      await prescriptionsApi.cancel(id);
      toast.success("Prescription cancelled.");
      fetchPrescriptions();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel prescription");
    }
  }

  const isDoctor = role === "DOCTOR" || role === "ADMIN";
  const isPharmacist = role === "PHARMACIST";

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link to="/dashboard" className="text-gray-400 hover:text-gray-600"><ChevronLeft className="w-5 h-5" /></Link>
          <h1 className="font-semibold text-gray-900">Prescriptions</h1>
          {isDoctor && (
            <button onClick={() => { setShowForm(true); setFormPatientId(patientId); }} className="ml-auto flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-sky-500 text-white hover:bg-sky-600 transition-colors">
              <Plus className="w-3.5 h-3.5" /> New Prescription
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {isPharmacist && (
          <div className="mb-4 p-3 bg-sky-50 border border-sky-100 rounded-xl text-sm text-sky-700 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 shrink-0" /> Showing unclaimed prescriptions and ones assigned to you.
          </div>
        )}

        {showForm && (
          <div className="mb-6 bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">Issue a Prescription</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Patient ID</label>
                <input value={formPatientId} onChange={(e) => setFormPatientId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400" placeholder="Patient user ID" />
              </div>

              <div className="space-y-3">
                <label className="text-xs font-medium text-gray-600 block">Medications</label>
                {medications.map((med, idx) => (
                  <div key={idx} className="p-3 bg-gray-50 rounded-xl space-y-2 relative">
                    {medications.length > 1 && (
                      <button type="button" onClick={() => setMedications((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-2 right-2 text-gray-300 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                    )}
                    <input placeholder="Drug name" value={med.drug_name} onChange={(e) => updateMedication(idx, "drug_name", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
                    <div className="grid grid-cols-4 gap-2">
                      <input placeholder="Dosage" value={med.dosage} onChange={(e) => updateMedication(idx, "dosage", e.target.value)} className="px-2 py-1.5 border border-gray-200 rounded-lg text-xs" />
                      <input placeholder="Frequency" value={med.frequency} onChange={(e) => updateMedication(idx, "frequency", e.target.value)} className="px-2 py-1.5 border border-gray-200 rounded-lg text-xs" />
                      <input placeholder="Duration" value={med.duration} onChange={(e) => updateMedication(idx, "duration", e.target.value)} className="px-2 py-1.5 border border-gray-200 rounded-lg text-xs" />
                      <input placeholder="Quantity" value={med.quantity} onChange={(e) => updateMedication(idx, "quantity", e.target.value)} className="px-2 py-1.5 border border-gray-200 rounded-lg text-xs" />
                    </div>
                    <input placeholder="Instructions (e.g. take with food)" value={med.instructions} onChange={(e) => updateMedication(idx, "instructions", e.target.value)}
                      className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-xs" />
                  </div>
                ))}
                <button type="button" onClick={() => setMedications((prev) => [...prev, { ...EMPTY_ITEM }])} className="text-xs text-sky-600 hover:underline">+ Add another medication</button>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Diagnosis (optional)</label>
                <input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm" placeholder="e.g. Bacterial sinusitis" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">Notes for pharmacist (optional)</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm" />
              </div>

              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={saving} className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold rounded-xl disabled:opacity-50">
                  {saving ? "Issuing..." : "Issue Prescription"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full" /></div>
        ) : prescriptions.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center">
            <Pill className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No prescriptions found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {prescriptions.map((p) => {
              const meta = STATUS_META[p.status];
              const StatusIcon = meta.icon;
              const canClaim = isPharmacist && p.status === "PENDING";
              const canDispense = isPharmacist && p.status === "PROCESSING" && p.pharmacist_id === user?.id;
              const canCancel = ((role === "DOCTOR" && p.doctor_id === user?.id) || role === "ADMIN") && (p.status === "PENDING" || p.status === "PROCESSING");

              return (
                <div key={p.id} className="bg-white rounded-2xl border border-gray-100 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${meta.color}`}>
                      <StatusIcon className="w-3 h-3" /> {meta.label}
                    </span>
                    <span className="ml-auto text-[11px] text-gray-400">{formatDate(p.created_at)}</span>
                  </div>

                  <p className="text-[11px] text-gray-400 mt-2">
                    Prescribed by Dr. {p.doctor_name}{p.patient?.name && <> · Patient: {p.patient.name}</>}
                    {p.pharmacist_name && <> · Pharmacist: {p.pharmacist_name}</>}
                  </p>
                  {p.diagnosis && <p className="text-xs text-gray-500 mt-1"><span className="font-semibold text-gray-700">Diagnosis:</span> {p.diagnosis}</p>}

                  <div className="mt-3 space-y-1.5">
                    {p.medications.map((m, idx) => (
                      <div key={idx} className="text-sm bg-gray-50 rounded-lg px-3 py-2">
                        <p className="font-semibold text-gray-800">{m.drug_name}</p>
                        <p className="text-[11px] text-gray-500">
                          {[m.dosage, m.frequency, m.duration, m.quantity && `Qty: ${m.quantity}`].filter(Boolean).join(" · ")}
                        </p>
                        {m.instructions && <p className="text-[11px] text-gray-400 italic mt-0.5">{m.instructions}</p>}
                      </div>
                    ))}
                  </div>

                  {p.notes && <p className="text-xs text-gray-500 mt-2 italic">Note: {p.notes}</p>}

                  {p.status === "DISPENSED" && (
                    <p className="text-[11px] text-emerald-600 mt-2 pt-2 border-t border-gray-50">
                      Dispensed {formatDate(p.dispensed_at)}{p.dispense_notes && ` · ${p.dispense_notes}`}
                    </p>
                  )}

                  <div className="flex items-center gap-3 mt-3">
                    {canClaim && <button onClick={() => handleClaim(p.id)} className="text-xs font-semibold px-3 py-1.5 bg-sky-500 text-white rounded-lg hover:bg-sky-600">Claim to Fill</button>}
                    {canDispense && <button onClick={() => setDispenseTarget(dispenseTarget === p.id ? null : p.id)} className="text-xs font-semibold px-3 py-1.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600">Mark Dispensed</button>}
                    {canCancel && <button onClick={() => handleCancel(p.id)} className="text-xs text-red-400 hover:text-red-600">Cancel</button>}
                  </div>

                  {dispenseTarget === p.id && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-xl flex items-center gap-2">
                      <input value={dispenseNotes} onChange={(e) => setDispenseNotes(e.target.value)} placeholder="Dispense notes (optional)"
                        className="flex-1 px-2 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-sky-400" />
                      <button onClick={() => handleDispense(p.id)} className="text-xs font-semibold px-3 py-1.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600">Confirm</button>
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