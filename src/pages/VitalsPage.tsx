import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Thermometer, HeartPulse, Wind, Droplets, Scale, Ruler, Activity, CircleAlert, Plus, History, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { vitalsApi } from "@/lib/api";
import type { Vitals, VitalsCreateRequest, LevelOfConsciousness, BloodGlucoseUnit } from "@/types";

const LOC_OPTIONS: { value: LevelOfConsciousness; label: string; color: string }[] = [
  { value: "ALERT", label: "Alert", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  { value: "CONFUSED", label: "Confused", color: "bg-amber-100 text-amber-700 border-amber-200" },
  { value: "DROWSY", label: "Drowsy", color: "bg-orange-100 text-orange-700 border-orange-200" },
  { value: "UNCONSCIOUS", label: "Unconscious", color: "bg-red-100 text-red-700 border-red-200" },
];

const GLUCOSE_UNITS: { value: BloodGlucoseUnit; label: string; mgDlRange: string }[] = [
  { value: "MG_DL", label: "mg/dL", mgDlRange: "70–130 fasting" },
  { value: "MMOL_L", label: "mmol/L", mgDlRange: "3.9–7.2 fasting" },
];

interface VitalsFormState {
  temperature: string;
  bpSystolic: string;
  bpDiastolic: string;
  heartRate: string;
  respiratoryRate: string;
  oxygenSaturation: string;
  weight: string;
  height: string;
  bloodGlucose: string;
  bloodGlucoseUnit: BloodGlucoseUnit;
  painLevel: string;
  levelOfConsciousness: LevelOfConsciousness;
  notes: string;
  recordedAt: string;
}

const EMPTY_FORM: VitalsFormState = {
  temperature: "",
  bpSystolic: "",
  bpDiastolic: "",
  heartRate: "",
  respiratoryRate: "",
  oxygenSaturation: "",
  weight: "",
  height: "",
  bloodGlucose: "",
  bloodGlucoseUnit: "MG_DL",
  painLevel: "",
  levelOfConsciousness: "ALERT",
  notes: "",
  recordedAt: "",
};

const PAGE_SIZE = 10;

function formatDateTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

/** Get BMI category label & color */
function bmiCategory(bmi: number) {
  if (bmi < 18.5) return { label: "Underweight", color: "text-sky-600 bg-sky-50" };
  if (bmi < 25) return { label: "Normal", color: "text-emerald-600 bg-emerald-50" };
  if (bmi < 30) return { label: "Overweight", color: "text-amber-600 bg-amber-50" };
  return { label: "Obese", color: "text-red-600 bg-red-50" };
}

/** Flag abnormal vitals for quick visual cue */
function isAbnormal(key: string, value: number): boolean {
  switch (key) {
    case "temperature": return value < 35.5 || value > 37.8;
    case "bpSystolic": return value < 90 || value > 140;
    case "bpDiastolic": return value < 60 || value > 90;
    case "heartRate": return value < 60 || value > 100;
    case "respiratoryRate": return value < 12 || value > 20;
    case "oxygenSaturation": return value < 92;
    case "bloodGlucose": return value < 70 || value > 140;
    default: return false;
  }
}

export default function VitalsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const patientId = searchParams.get("patient_id") || user?.id || "";

  const [form, setForm] = useState<VitalsFormState>(EMPTY_FORM);
  const [records, setRecords] = useState<Vitals[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [viewMode, setViewMode] = useState<"form" | "history">(
    searchParams.get("view") === "history" ? "history" : "form"
  );
  const [selectedRecord, setSelectedRecord] = useState<Vitals | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const isStaff = user?.role === "DOCTOR" || user?.role === "NURSE" ||
    user?.role === "PHARMACIST" || user?.role === "LAB_SCIENTIST" || user?.role === "ADMIN";

  const canRecord = isStaff || user?.role === "PATIENT";

  // Calculated BMI preview
  const bmiPreview = useMemo(() => {
    const w = parseFloat(form.weight);
    const h = parseFloat(form.height);
    if (!isNaN(w) && !isNaN(h) && h > 0) {
      const hm = h / 100;
      return w / (hm * hm);
    }
    return null;
  }, [form.weight, form.height]);

  async function fetchRecords(targetPage = 1) {
    try {
      setLoading(true);
      setError("");
      const res = await vitalsApi.list({
        patient_id: patientId,
        page: targetPage,
        limit: PAGE_SIZE,
        sort_by: "recorded_at",
        sort_order: "desc",
      });
      setRecords(res.data || []);
      setTotal(res.total || 0);
      setPage(targetPage);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load vitals history");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (viewMode === "history") {
      fetchRecords(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, patientId]);

  function updateField(field: keyof VitalsFormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSelectRecord(record: Vitals) {
    setSelectedRecord(record);
    // Prefill the form for quick edits
    setForm({
      temperature: record.temperature?.toString() ?? "",
      bpSystolic: record.blood_pressure_systolic?.toString() ?? "",
      bpDiastolic: record.blood_pressure_diastolic?.toString() ?? "",
      heartRate: record.heart_rate?.toString() ?? "",
      respiratoryRate: record.respiratory_rate?.toString() ?? "",
      oxygenSaturation: record.oxygen_saturation?.toString() ?? "",
      weight: record.weight?.toString() ?? "",
      height: record.height?.toString() ?? "",
      bloodGlucose: record.blood_glucose?.toString() ?? "",
      bloodGlucoseUnit: record.blood_glucose_unit ?? "MG_DL",
      painLevel: record.pain_level?.toString() ?? "",
      levelOfConsciousness: record.level_of_consciousness ?? "ALERT",
      notes: record.notes ?? "",
      recordedAt: record.recorded_at ? new Date(record.recorded_at).toISOString().slice(0, 16) : "",
    });
    setViewMode("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const numeric = (v: string) => {
      const n = parseFloat(v);
      return isNaN(n) ? undefined : n;
    };

    const payload: VitalsCreateRequest = {
      patient_id: patientId,
      temperature: numeric(form.temperature),
      blood_pressure_systolic: form.bpSystolic ? parseInt(form.bpSystolic) : undefined,
      blood_pressure_diastolic: form.bpDiastolic ? parseInt(form.bpDiastolic) : undefined,
      heart_rate: form.heartRate ? parseInt(form.heartRate) : undefined,
      respiratory_rate: form.respiratoryRate ? parseInt(form.respiratoryRate) : undefined,
      oxygen_saturation: form.oxygenSaturation ? parseInt(form.oxygenSaturation) : undefined,
      weight: numeric(form.weight),
      height: numeric(form.height),
      blood_glucose: numeric(form.bloodGlucose),
      blood_glucose_unit: form.bloodGlucoseUnit,
      pain_level: form.painLevel ? parseInt(form.painLevel) : undefined,
      level_of_consciousness: form.levelOfConsciousness,
      notes: form.notes || undefined,
      recorded_at: form.recordedAt ? new Date(form.recordedAt).toISOString() : undefined,
    };

    // Validation
    if (payload.pain_level !== undefined && (payload.pain_level < 0 || payload.pain_level > 10)) {
      toast.error("Pain level must be between 0 and 10.");
      return;
    }
    if (payload.oxygen_saturation !== undefined && (payload.oxygen_saturation < 0 || payload.oxygen_saturation > 100)) {
      toast.error("Oxygen saturation must be between 0 and 100.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      if (selectedRecord) {
        const { patient_id, recorded_at, ...updatePayload } = payload as any;
        const updated = await vitalsApi.update(selectedRecord.id, updatePayload);
        toast.success("Vitals updated successfully.");
        setSelectedRecord(null);
        setForm(EMPTY_FORM);
        if (viewMode === "history") fetchRecords(page);
        setSelectedRecord(updated);
      } else {
        await vitalsApi.create(payload);
        toast.success("Vitals recorded successfully.");
        setForm(EMPTY_FORM);
        if (viewMode === "history") fetchRecords(1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save vitals.");
      toast.error(err instanceof Error ? err.message : "Failed to save vitals.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await vitalsApi.delete(id);
      toast.success("Vitals record deleted.");
      setConfirmDelete(null);
      if (selectedRecord?.id === id) setSelectedRecord(null);
      fetchRecords(page);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete vitals.");
    }
  }

  async function handleClearForm() {
    setForm(EMPTY_FORM);
    setSelectedRecord(null);
    setError("");
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link to="/dashboard" className="text-gray-400 hover:text-gray-600">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-semibold text-gray-900">Patient Vitals</h1>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setViewMode("form")}
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${
                viewMode === "form" ? "bg-sky-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              <Plus className="w-3.5 h-3.5" /> Record
            </button>
            <button
              onClick={() => { setViewMode("history"); fetchRecords(1); }}
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${
                viewMode === "history" ? "bg-sky-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              <History className="w-3.5 h-3.5" /> History
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Patient info bar */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6 flex flex-wrap items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-100 to-cyan-100 flex items-center justify-center text-sky-700 font-semibold text-sm shrink-0">
            {user?.name?.split(" ").map((n) => n[0]).slice(0, 2).join("") || "P"}
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">{user?.name || "Patient"}</p>
            <p className="text-xs text-gray-400">
              {user?.role === "PATIENT" ? "Self-recorded vitals" : "Recorded by hospital staff"}
              {" · "}Patient ID: <span className="font-mono">{patientId.slice(0, 8)}…</span>
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2 text-xs text-gray-500">
            {records.length > 0 && (
              <>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                  <Activity className="w-3.5 h-3.5" /> {total} readings
                </span>
              </>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600">{error}</div>
        )}

        {viewMode === "form" ? (
          <>
            {selectedRecord && (
              <div className="mb-4 p-3 bg-sky-50 border border-sky-100 rounded-xl flex items-center gap-3">
                <RefreshCw className="w-4 h-4 text-sky-600 shrink-0" />
                <p className="text-xs text-sky-700">
                  Editing vitals recorded on{" "}
                  <span className="font-semibold">{formatDateTime(selectedRecord.recorded_at)}</span>{" "}
                  by <span className="font-semibold">{selectedRecord.recorded_by_name || "Staff"}</span>
                </p>
                <button onClick={handleClearForm} className="ml-auto text-xs font-medium text-sky-600 hover:underline">
                  Cancel edit
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Core vitals grid */}
              <section className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-sky-500" /> Core Vitals
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {/* Temperature */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
                      <Thermometer className="w-3.5 h-3.5 text-sky-500" /> Temperature (°C)
                    </label>
                    <input
                      type="number" step="0.1" min="30" max="45"
                      value={form.temperature} onChange={(e) => updateField("temperature", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent ${
                        form.temperature && isAbnormal("temperature", parseFloat(form.temperature)) ? "border-red-300 bg-red-50" : "border-gray-200"
                      }`}
                      placeholder="36.6"
                    />
                    {form.temperature && isAbnormal("temperature", parseFloat(form.temperature)) && (
                      <p className="mt-1 text-[10px] text-red-500 flex items-center gap-1">
                        <CircleAlert className="w-3 h-3" /> Outside 35.5–37.8°C
                      </p>
                    )}
                  </div>

                  {/* Blood pressure */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
                      <HeartPulse className="w-3.5 h-3.5 text-red-500" /> Blood Pressure (mmHg)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number" min="30" max="300"
                        value={form.bpSystolic} onChange={(e) => updateField("bpSystolic", e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent ${
                          form.bpSystolic && isAbnormal("bpSystolic", parseInt(form.bpSystolic)) ? "border-red-300 bg-red-50" : "border-gray-200"
                        }`}
                        placeholder="120"
                        title="Systolic"
                      />
                      <span className="text-gray-400 text-xs shrink-0">/</span>
                      <input
                        type="number" min="20" max="200"
                        value={form.bpDiastolic} onChange={(e) => updateField("bpDiastolic", e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent ${
                          form.bpDiastolic && isAbnormal("bpDiastolic", parseInt(form.bpDiastolic)) ? "border-red-300 bg-red-50" : "border-gray-200"
                        }`}
                        placeholder="80"
                        title="Diastolic"
                      />
                    </div>
                    {(form.bpSystolic && isAbnormal("bpSystolic", parseInt(form.bpSystolic))) ||
                     (form.bpDiastolic && isAbnormal("bpDiastolic", parseInt(form.bpDiastolic))) ? (
                      <p className="mt-1 text-[10px] text-red-500 flex items-center gap-1">
                        <CircleAlert className="w-3 h-3" /> Normal ≈ 90–140 / 60–90
                      </p>
                    ) : null}
                  </div>

                  {/* Heart rate */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
                      <HeartPulse className="w-3.5 h-3.5 text-rose-500" /> Heart Rate (BPM)
                    </label>
                    <input
                      type="number" min="20" max="250"
                      value={form.heartRate} onChange={(e) => updateField("heartRate", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent ${
                        form.heartRate && isAbnormal("heartRate", parseInt(form.heartRate)) ? "border-red-300 bg-red-50" : "border-gray-200"
                      }`}
                      placeholder="72"
                    />
                    {form.heartRate && isAbnormal("heartRate", parseInt(form.heartRate)) && (
                      <p className="mt-1 text-[10px] text-red-500 flex items-center gap-1">
                        <CircleAlert className="w-3 h-3" /> Outside 60–100 BPM
                      </p>
                    )}
                  </div>

                  {/* Respiratory rate */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
                      <Wind className="w-3.5 h-3.5 text-cyan-500" /> Respiratory Rate
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number" min="4" max="60"
                        value={form.respiratoryRate} onChange={(e) => updateField("respiratoryRate", e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent ${
                          form.respiratoryRate && isAbnormal("respiratoryRate", parseInt(form.respiratoryRate)) ? "border-red-300 bg-red-50" : "border-gray-200"
                        }`}
                        placeholder="16"
                      />
                      <span className="text-[10px] text-gray-400 shrink-0">breaths/min</span>
                    </div>
                    {form.respiratoryRate && isAbnormal("respiratoryRate", parseInt(form.respiratoryRate)) && (
                      <p className="mt-1 text-[10px] text-red-500 flex items-center gap-1">
                        <CircleAlert className="w-3 h-3" /> Outside 12–20/min
                      </p>
                    )}
                  </div>

                  {/* Oxygen saturation */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
                      <Droplets className="w-3.5 h-3.5 text-blue-500" /> SpO₂ (%)
                    </label>
                    <input
                      type="number" min="0" max="100"
                      value={form.oxygenSaturation} onChange={(e) => updateField("oxygenSaturation", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent ${
                        form.oxygenSaturation && isAbnormal("oxygenSaturation", parseInt(form.oxygenSaturation)) ? "border-red-300 bg-red-50" : "border-gray-200"
                      }`}
                      placeholder="98"
                    />
                    {form.oxygenSaturation && isAbnormal("oxygenSaturation", parseInt(form.oxygenSaturation)) && (
                      <p className="mt-1 text-[10px] text-red-500 flex items-center gap-1">
                        <CircleAlert className="w-3 h-3" /> Below 92% — needs attention
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* Anthropometrics */}
              <section className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-emerald-500" /> Anthropometrics
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
                      <Scale className="w-3.5 h-3.5 text-emerald-500" /> Weight (kg)
                    </label>
                    <input
                      type="number" step="0.1" min="1" max="500"
                      value={form.weight} onChange={(e) => updateField("weight", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent"
                      placeholder="70.0"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
                      <Ruler className="w-3.5 h-3.5 text-emerald-500" /> Height (cm)
                    </label>
                    <input
                      type="number" step="0.1" min="30" max="250"
                      value={form.height} onChange={(e) => updateField("height", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent"
                      placeholder="170"
                    />
                  </div>
                  {/* BMI (auto-calculated) */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
                      <Activity className="w-3.5 h-3.5 text-emerald-500" /> BMI (auto)
                    </label>
                    <div className={`w-full px-3 py-2 border rounded-xl text-sm flex items-center justify-between ${
                      bmiPreview ? "border-emerald-200 bg-emerald-50" : "border-gray-200 bg-gray-50"
                    }`}>
                      <span className={bmiPreview ? "font-semibold text-gray-800" : "text-gray-400"}>
                        {bmiPreview ? bmiPreview.toFixed(1) : "—"}
                      </span>
                      {bmiPreview && (
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${bmiCategory(bmiPreview).color}`}>
                          {bmiCategory(bmiPreview).label}
                        </span>
                      )}
                    </div>
                    {!bmiPreview && (
                      <p className="mt-1 text-[10px] text-gray-400">Calculated from weight & height</p>
                    )}
                  </div>
                </div>
              </section>

              {/* Additional measurements */}
              <section className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-violet-500" /> Additional Measurements
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {/* Blood glucose */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
                      <Droplets className="w-3.5 h-3.5 text-violet-500" /> Blood Glucose
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number" step="0.1" min="0" max="1000"
                        value={form.bloodGlucose} onChange={(e) => updateField("bloodGlucose", e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent ${
                          form.bloodGlucose && isAbnormal("bloodGlucose", parseFloat(form.bloodGlucose)) ? "border-red-300 bg-red-50" : "border-gray-200"
                        }`}
                        placeholder="95"
                      />
                    </div>
                    <div className="flex gap-1 mt-1.5">
                      {GLUCOSE_UNITS.map((u) => (
                        <button
                          key={u.value}
                          type="button"
                          onClick={() => updateField("bloodGlucoseUnit", u.value)}
                          className={`text-[10px] px-2 py-1 rounded-full border transition-colors ${
                            form.bloodGlucoseUnit === u.value
                              ? "border-violet-400 bg-violet-50 text-violet-700"
                              : "border-gray-200 text-gray-500"
                          }`}
                        >
                          {u.label}
                        </button>
                      ))}
                    </div>
                    {form.bloodGlucose && (
                      <p className="mt-1 text-[10px] text-gray-400">{GLUCOSE_UNITS.find(u => u.value === form.bloodGlucoseUnit)?.mgDlRange}</p>
                    )}
                  </div>

                  {/* Pain level */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
                      <CircleAlert className="w-3.5 h-3.5 text-amber-500" /> Pain Level (0–10)
                    </label>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 11 }, (_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => updateField("painLevel", String(i))}
                          className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors ${
                            form.painLevel === String(i)
                              ? i === 0
                                ? "bg-emerald-500 text-white"
                                : i <= 3
                                  ? "bg-emerald-500 text-white"
                                  : i <= 6
                                    ? "bg-amber-500 text-white"
                                    : "bg-red-500 text-white"
                              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                          }`}
                          title={`Pain level ${i}`}
                        >
                          {i}
                        </button>
                      ))}
                    </div>
                    <p className="mt-1 text-[10px] text-gray-400">
                      {form.painLevel !== "" && (
                        <>
                          {parseInt(form.painLevel) === 0 && "No pain"}
                          {parseInt(form.painLevel) >= 1 && parseInt(form.painLevel) <= 3 && "Mild"}
                          {parseInt(form.painLevel) >= 4 && parseInt(form.painLevel) <= 6 && "Moderate"}
                          {parseInt(form.painLevel) >= 7 && parseInt(form.painLevel) <= 10 && "Severe"}
                        </>
                      )}
                    </p>
                  </div>

                  {/* Level of consciousness */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
                      <Activity className="w-3.5 h-3.5 text-cyan-600" /> Level of Consciousness
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {LOC_OPTIONS.map((loc) => (
                        <button
                          key={loc.value}
                          type="button"
                          onClick={() => updateField("levelOfConsciousness", loc.value)}
                          className={`text-[10px] px-2.5 py-1.5 rounded-lg border transition-colors ${
                            form.levelOfConsciousness === loc.value
                              ? loc.color + " font-semibold border-2"
                              : "border-gray-200 text-gray-500 hover:border-gray-300"
                          }`}
                        >
                          {loc.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Notes & timestamp */}
              <section className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="text-sm font-semibold text-gray-900 mb-4">Notes & Timestamp</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">Recorded at</label>
                    <input
                      type="datetime-local"
                      value={form.recordedAt}
                      onChange={(e) => updateField("recordedAt", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent"
                    />
                    <p className="mt-1 text-[10px] text-gray-400">Defaults to now if left blank</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">Notes</label>
                    <textarea
                      value={form.notes} onChange={(e) => updateField("notes", e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent resize-none"
                      placeholder="Additional observations (optional)"
                    />
                  </div>
                </div>
              </section>

              {/* Submit */}
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 bg-sky-500 hover:bg-sky-600 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors shadow-sm"
                >
                  {saving
                    ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Saving…</span>
                    : selectedRecord ? "Update Vitals" : "Record Vitals"}
                </button>
                <button
                  type="button"
                  onClick={handleClearForm}
                  className="px-5 py-3 bg-white border border-gray-200 hover:border-gray-300 text-gray-600 font-semibold rounded-xl transition-colors text-sm"
                >
                  Clear
                </button>
              </div>
            </form>
          </>
        ) : (
          /* ── History view ── */
          <div className="space-y-4">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 animate-pulse">
                    <div className="h-4 bg-gray-100 rounded w-1/3 mb-3" />
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                      {Array.from({ length: 6 }).map((_, j) => (
                        <div key={j} className="h-14 bg-gray-100 rounded-xl" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : records.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
                <div className="text-4xl mb-3">📋</div>
                <p className="text-sm font-medium text-gray-700">No vitals recorded yet</p>
                <p className="text-xs text-gray-400 mt-1 mb-4">Record the patient's first set of vitals to get started.</p>
                <button
                  onClick={() => setViewMode("form")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold rounded-xl transition-colors"
                >
                  <Plus className="w-4 h-4" /> Record first vitals
                </button>
              </div>
            ) : (
              <>
                {/* Latest vitals summary */}
                {records[0] && (
                  <div className="bg-gradient-to-br from-sky-500 to-cyan-600 rounded-2xl p-5 text-white">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Activity className="w-5 h-5" />
                        <h2 className="text-sm font-semibold">Latest Reading</h2>
                      </div>
                      <span className="text-xs opacity-80">{formatDateTime(records[0].recorded_at)}</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {records[0].temperature !== undefined && (
                        <div className="bg-white/10 rounded-xl p-3">
                          <p className="text-[10px] uppercase tracking-wide opacity-70">Temp</p>
                          <p className="text-lg font-semibold">{records[0].temperature.toFixed(1)}°C</p>
                        </div>
                      )}
                      {records[0].blood_pressure_systolic !== undefined && (
                        <div className="bg-white/10 rounded-xl p-3">
                          <p className="text-[10px] uppercase tracking-wide opacity-70">BP</p>
                          <p className="text-lg font-semibold">
                            {records[0].blood_pressure_systolic}
                            {records[0].blood_pressure_diastolic !== undefined && <span className="text-sm">/{records[0].blood_pressure_diastolic}</span>}
                            <span className="text-[10px] font-normal opacity-70 ml-1">mmHg</span>
                          </p>
                        </div>
                      )}
                      {records[0].heart_rate !== undefined && (
                        <div className="bg-white/10 rounded-xl p-3">
                          <p className="text-[10px] uppercase tracking-wide opacity-70">HR</p>
                          <p className="text-lg font-semibold">{records[0].heart_rate}<span className="text-[10px] font-normal opacity-70 ml-1">BPM</span></p>
                        </div>
                      )}
                      {records[0].oxygen_saturation !== undefined && (
                        <div className="bg-white/10 rounded-xl p-3">
                          <p className="text-[10px] uppercase tracking-wide opacity-70">SpO₂</p>
                          <p className="text-lg font-semibold">{records[0].oxygen_saturation}%</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* History list */}
                <div className="space-y-3">
                  {records.map((v) => {
                    const bmi = v.bmi ? bmiCategory(v.bmi) : null;
                    const abnormalCount = [
                      v.temperature !== undefined && isAbnormal("temperature", v.temperature),
                      v.blood_pressure_systolic !== undefined && isAbnormal("bpSystolic", v.blood_pressure_systolic),
                      v.blood_pressure_diastolic !== undefined && isAbnormal("bpDiastolic", v.blood_pressure_diastolic),
                      v.heart_rate !== undefined && isAbnormal("heartRate", v.heart_rate),
                      v.respiratory_rate !== undefined && isAbnormal("respiratoryRate", v.respiratory_rate),
                      v.oxygen_saturation !== undefined && isAbnormal("oxygenSaturation", v.oxygen_saturation),
                    ].filter(Boolean).length;

                    return (
                      <div key={v.id} className="bg-white rounded-2xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <span className="text-sm font-semibold text-gray-900">{formatDateTime(v.recorded_at)}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                            {v.recorded_by_name || "Staff"} · {v.recorded_by_role?.replace("_", " ").toLowerCase()}
                          </span>
                          {abnormalCount > 0 && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-50 text-red-600 flex items-center gap-1">
                              <CircleAlert className="w-3 h-3" /> {abnormalCount} abnormal
                            </span>
                          )}
                          <div className="ml-auto flex items-center gap-2">
                            <button
                              onClick={() => handleSelectRecord(v)}
                              className="text-xs font-medium text-sky-600 hover:text-sky-700 hover:underline"
                            >
                              View / Edit
                            </button>
                            <button
                              onClick={() => setConfirmDelete(confirmDelete === v.id ? null : v.id)}
                              className="text-xs font-medium text-red-400 hover:text-red-600 hover:underline"
                            >
                              {confirmDelete === v.id ? "Cancel" : "Delete"}
                            </button>
                          </div>
                        </div>

                        {confirmDelete === v.id && (
                          <div className="mb-3 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3">
                            <p className="text-xs text-red-700 flex-1">Delete this vitals record? This cannot be undone.</p>
                            <button
                              onClick={() => handleDelete(v.id)}
                              className="text-xs font-semibold px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg"
                            >
                              Delete
                            </button>
                          </div>
                        )}

                        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                          {v.temperature !== undefined && (
                            <div className="text-center">
                              <p className="text-[10px] text-gray-400 uppercase tracking-wide">Temp</p>
                              <p className={`text-sm font-semibold ${isAbnormal("temperature", v.temperature) ? "text-red-600" : "text-gray-800"}`}>
                                {v.temperature.toFixed(1)}°C
                              </p>
                            </div>
                          )}
                          {v.blood_pressure_systolic !== undefined && (
                            <div className="text-center">
                              <p className="text-[10px] text-gray-400 uppercase tracking-wide">BP</p>
                              <p className={`text-sm font-semibold ${isAbnormal("bpSystolic", v.blood_pressure_systolic) ? "text-red-600" : "text-gray-800"}`}>
                                {v.blood_pressure_systolic}
                                {v.blood_pressure_diastolic !== undefined && <span className="text-xs">/{v.blood_pressure_diastolic}</span>}
                              </p>
                            </div>
                          )}
                          {v.heart_rate !== undefined && (
                            <div className="text-center">
                              <p className="text-[10px] text-gray-400 uppercase tracking-wide">HR</p>
                              <p className={`text-sm font-semibold ${isAbnormal("heartRate", v.heart_rate) ? "text-red-600" : "text-gray-800"}`}>
                                {v.heart_rate}
                              </p>
                            </div>
                          )}
                          {v.respiratory_rate !== undefined && (
                            <div className="text-center">
                              <p className="text-[10px] text-gray-400 uppercase tracking-wide">RR</p>
                              <p className={`text-sm font-semibold ${isAbnormal("respiratoryRate", v.respiratory_rate) ? "text-red-600" : "text-gray-800"}`}>
                                {v.respiratory_rate}
                              </p>
                            </div>
                          )}
                          {v.oxygen_saturation !== undefined && (
                            <div className="text-center">
                              <p className="text-[10px] text-gray-400 uppercase tracking-wide">SpO₂</p>
                              <p className={`text-sm font-semibold ${isAbnormal("oxygenSaturation", v.oxygen_saturation) ? "text-red-600" : "text-gray-800"}`}>
                                {v.oxygen_saturation}%
                              </p>
                            </div>
                          )}
                          {v.pain_level !== undefined && (
                            <div className="text-center">
                              <p className="text-[10px] text-gray-400 uppercase tracking-wide">Pain</p>
                              <p className={`text-sm font-semibold ${v.pain_level >= 7 ? "text-red-600" : v.pain_level >= 4 ? "text-amber-600" : "text-gray-800"}`}>
                                {v.pain_level}/10
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Secondary metrics row */}
                        <div className="mt-3 pt-3 border-t border-gray-50 flex flex-wrap gap-3 text-[11px] text-gray-500">
                          {v.weight !== undefined && <span>Weight: <strong>{v.weight} kg</strong></span>}
                          {v.height !== undefined && <span>Height: <strong>{v.height} cm</strong></span>}
                          {v.bmi !== undefined && bmi && (
                            <span className={`px-2 py-0.5 rounded-full ${bmi.color}`}>
                              BMI: <strong>{v.bmi.toFixed(1)}</strong> · {bmi.label}
                            </span>
                          )}
                          {v.blood_glucose !== undefined && (
                            <span>
                              Glucose: <strong>{v.blood_glucose} {v.blood_glucose_unit === "MMOL_L" ? "mmol/L" : "mg/dL"}</strong>
                            </span>
                          )}
                          {v.level_of_consciousness && (
                            <span>LOC: <strong className="capitalize">{v.level_of_consciousness.toLowerCase()}</strong></span>
                          )}
                          {v.notes && <span className="italic">"{v.notes}"</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      onClick={() => fetchRecords(page - 1)}
                      disabled={page <= 1}
                      className="p-2 bg-white border border-gray-200 rounded-xl disabled:opacity-40 hover:border-gray-300 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4 text-gray-600" />
                    </button>
                    <span className="text-xs text-gray-500">
                      Page {page} of {totalPages} · {total} total
                    </span>
                    <button
                      onClick={() => fetchRecords(page + 1)}
                      disabled={page >= totalPages}
                      className="p-2 bg-white border border-gray-200 rounded-xl disabled:opacity-40 hover:border-gray-300 transition-colors"
                    >
                      <ChevronRight className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}