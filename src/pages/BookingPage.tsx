import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Star, Shield, CheckCircle2, Clock, UserRound, Sparkles, BellRing } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/hooks/useApi";
import Skeleton, { SkeletonProfessionalCard } from "@/components/Skeleton";

const BOOKING_TYPES = [
  { value: "CONSULTATION", label: "Consultation", icon: "🩺", desc: "Video or chat with a doctor", role: "DOCTOR" },
  { value: "HOME_VISIT", label: "Home Visit", icon: "🏠", desc: "Nurse or doctor comes to you", role: "NURSE" },
  { value: "SAMPLE_COLLECTION", label: "Lab Sample", icon: "🔬", desc: "Lab scientist collects samples", role: "LAB_SCIENTIST" },
  { value: "PRESCRIPTION", label: "Prescription", icon: "💊", desc: "Pharmacist review", role: "PHARMACIST" },
];

const ROLE_FOR_TYPE: Record<string, string> = {
  CONSULTATION: "DOCTOR",
  HOME_VISIT: "NURSE",
  SAMPLE_COLLECTION: "LAB_SCIENTIST",
  PRESCRIPTION: "PHARMACIST",
};

const SPECIALTIES = ["General Practice", "Cardiology", "Neurology", "Pediatrics", "Dermatology", "Orthopedics", "Oncology", "Psychiatry"];

interface Professional {
  id: string;
  name: string;
  role: string;
  specialty?: string;
  avatar_url?: string;
  is_available: boolean;
}

export default function BookingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { get, post } = useApi();
  const [searchParams] = useSearchParams();

  const [bookingType, setBookingType] = useState(searchParams.get("type") || "CONSULTATION");
  const [specialty, setSpecialty] = useState("");
  const [urgency, setUrgency] = useState<"normal" | "urgent" | "critical">("normal");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingPros, setLoadingPros] = useState(true);
  const [error, setError] = useState("");
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [selectedPro, setSelectedPro] = useState<Professional | null>(null);
  const [mode, setMode] = useState<"auto" | "manual">("auto");
  const [pending, setPending] = useState(false);
  const [pendingSince, setPendingSince] = useState<string | null>(null);
  const retryRef = useRef<number | null>(null);

  const roleFilter = ROLE_FOR_TYPE[bookingType] || "";

  useEffect(() => {
    setLoadingPros(true);
    setSelectedPro(null);
    const params = new URLSearchParams();
    params.set("role", roleFilter);
    if (specialty) params.set("specialty", specialty);
    get<Professional[]>(`/api/matching?${params.toString()}`)
      .then((data) => {
        setProfessionals(Array.isArray(data) ? data : []);
        setLoadingPros(false);
      })
      .catch(() => {
        setProfessionals([]);
        setLoadingPros(false);
      });
  }, [get, roleFilter, specialty]);

  useEffect(() => {
    if (mode === "auto") setSelectedPro(null);
  }, [mode]);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (retryRef.current) window.clearTimeout(retryRef.current);
    };
  }, []);

  /** Queue the request when no professional is available yet */
  function queuePendingRequest() {
    setPending(true);
    setPendingSince(new Date().toISOString());
    toast.success(
      "No professional available right now. Your request is queued — we'll notify you as soon as one becomes available.",
      { duration: 6000 }
    );
  }

  /** Poll for an available professional until one shows up */
  function pollForProfessional() {
    const params = new URLSearchParams();
    params.set("role", roleFilter);
    if (specialty) params.set("specialty", specialty);

    get<Professional[]>(`/api/matching?${params.toString()}`)
      .then((data) => {
        const available = (Array.isArray(data) ? data : []).filter((p) => p.is_available);
        if (available.length > 0) {
          setProfessionals(Array.isArray(data) ? data : []);
          setPending(false);
          toast.success("A professional is now available! Match in progress…");
          // Complete the auto-match now that someone is free
          finalizeMatch(available[0]);
        } else if (retryRef.current === null) {
          // Keep waiting — retry every 15 seconds
          retryRef.current = window.setTimeout(() => {
            retryRef.current = null;
            pollForProfessional();
          }, 15000);
        }
      })
      .catch(() => {
        // Transient error — keep polling
        if (retryRef.current === null) {
          retryRef.current = window.setTimeout(() => {
            retryRef.current = null;
            pollForProfessional();
          }, 15000);
        }
      });
  }

  /** Complete the match with the chosen/available professional */
  async function finalizeMatch(pro: Professional) {
    try {
      const room = await createRoomDirect(pro.id);
      setLoading(false);
      setPending(false);
      toast.dismiss();
      toast.success(`Connected with ${pro.name}.`);
      navigate(`/chat/${room.id}`);
    } catch (err) {
      setLoading(false);
      setPending(false);
      const message = err instanceof Error ? err.message : "No professional available.";
      toast.dismiss();
      toast.error(message);
      setError(message);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const matchToast = toast.loading(
      mode === "auto" ? "Finding the best match…" : "Connecting you…"
    );

    let latitude: number | undefined;
    let longitude: number | undefined;

    if (["HOME_VISIT", "SAMPLE_COLLECTION"].includes(bookingType) || urgency === "critical") {
      try {
        const pos = await new Promise<GeolocationPosition>((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 })
        );
        latitude = pos.coords.latitude;
        longitude = pos.coords.longitude;
      } catch { /* proceed without GPS */ }
    }

    try {
      if (mode === "manual" && selectedPro) {
        const room = await createRoomDirect(selectedPro.id);
        setLoading(false);
        toast.dismiss(matchToast);
        toast.success(`Connected with ${selectedPro.name}.`);
        navigate(`/chat/${room.id}`);
      } else {
        // Auto mode: check if any professional is available first
        const availableNow = (Array.isArray(professionals) ? professionals : []).filter((p) => p.is_available);

        if (availableNow.length === 0) {
          setLoading(false);
          toast.dismiss(matchToast);
          // No one available -> queue the request and poll until someone frees up
          queuePendingRequest();
          pollForProfessional();
          return;
        }

        const data = await post<{ room: { id: string }; professional?: Professional; error?: string }>("/api/matching", {
          bookingType,
          specialty,
          urgency,
          description,
          latitude,
          longitude,
        });
        setLoading(false);
        toast.dismiss(matchToast);
        toast.success("A professional has been matched for you.");
        navigate(`/chat/${data.room.id}`);
      }
    } catch (err) {
      setLoading(false);
      const message = err instanceof Error ? err.message : "No professional available.";
      toast.dismiss(matchToast);
      // If the server rejected the match because nobody is available, queue instead of failing
      if (mode === "auto" && /no (.*) available|unavailable|not found|no match/i.test(message)) {
        queuePendingRequest();
        pollForProfessional();
      } else {
        toast.error(message);
        setError(message);
      }
    }
  }

  async function createRoomDirect(proId: string) {
    const bk = await post<any>("/api/booking", {
      professionalId: proId,
      type: bookingType,
      notes: description,
      address,
      urgency,
    });
    if (bk?.room_id) {
      return { id: bk.room_id };
    }
    const data = await post<{ room: { id: string } }>("/api/matching", {
      bookingType,
      specialty,
      urgency: "normal",
      description,
    });
    return data.room;
  }

  function selectPro(pro: Professional) {
    setSelectedPro(pro);
    setMode("manual");
  }

  if (user?.role !== "PATIENT") {
    navigate("/dashboard");
    return null;
  }

  const initials = (name: string) => name?.split(" ").map((n) => n[0]).slice(0, 2).join("") || "?";
  const roleLabel = (r: string) => r?.replace("_", " ") || "Professional";

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link to="/dashboard" className="text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </Link>
          <h1 className="font-semibold text-gray-900">Find a professional</h1>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-gray-700 mb-3">What kind of help do you need?</h2>
            <div className="grid grid-cols-2 gap-3">
              {BOOKING_TYPES.map((t) => (
                <button key={t.value} type="button" onClick={() => setBookingType(t.value)}
                  className={`text-left p-4 rounded-2xl border transition-all ${bookingType === t.value ? "border-sky-500 bg-sky-50 shadow-sm" : "border-gray-100 bg-white hover:border-gray-200"}`}>
                  <div className="text-2xl mb-2">{t.icon}</div>
                  <div className="text-sm font-semibold text-gray-800">{t.label}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{t.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Specialty (optional)</label>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setSpecialty("")}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${!specialty ? "border-sky-500 bg-sky-50 text-sky-700" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}>Any</button>
              {SPECIALTIES.map((s) => (
                <button key={s} type="button" onClick={() => setSpecialty(s)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${specialty === s ? "border-sky-500 bg-sky-50 text-sky-700" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}>{s}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Urgency</label>
            <div className="flex gap-3">
              {([{ value: "normal", label: "Normal" }, { value: "urgent", label: "Urgent" }, { value: "critical", label: "Critical" }] as const).map((u) => (
                <button key={u.value} type="button" onClick={() => setUrgency(u.value)}
                  className={`flex-1 py-2 rounded-xl border text-sm font-medium transition-all ${urgency === u.value
                    ? u.value === "critical" ? "border-red-500 bg-red-50 text-red-600" : u.value === "urgent" ? "border-amber-500 bg-amber-50 text-amber-600" : "border-sky-500 bg-sky-50 text-sky-600"
                    : "border-gray-200 text-gray-500 hover:border-gray-300 bg-white"}`}>{u.label}</button>
              ))}
            </div>
          </div>

          {["HOME_VISIT", "SAMPLE_COLLECTION"].includes(bookingType) && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Your address</label>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent bg-white" placeholder="123 Main Street, City" />
              <p className="text-xs text-gray-400 mt-1">We'll also try to get your GPS location for accuracy.</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Describe your situation</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent bg-white resize-none" placeholder="Briefly describe your symptoms or what you need help with…" />
          </div>

          {/* Mode toggle + Professional list */}
          <div className="rounded-2xl border border-slate-100 bg-white p-4">
            {/* Pending / waiting queue UI */}
            {pending && (
              <div className="mb-4 p-4 rounded-xl bg-amber-50 border border-amber-100 animate-pulse">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                    <BellRing className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-amber-900">Waiting for an available professional…</p>
                    <p className="text-xs text-amber-700 mt-0.5">
                      Your request is in the queue. We'll connect you automatically as soon as a professional becomes available.
                    </p>
                    <div className="mt-3 flex items-center gap-3 text-xs text-amber-700">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                        Searching…
                      </span>
                      {pendingSince && (
                        <span>
                          Queued since {new Date(pendingSince).toLocaleTimeString()}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPending(false);
                        setPendingSince(null);
                        if (retryRef.current) window.clearTimeout(retryRef.current);
                        retryRef.current = null;
                      }}
                      className="mt-3 text-xs font-medium text-amber-700 hover:underline"
                    >
                      Cancel wait and search manually
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">
                {mode === "auto" ? "Auto-match (fastest)" : `Pick your own ${roleLabel(roleFilter)}`}
              </h2>
              <div className="flex items-center gap-1 rounded-full bg-gray-100 p-1 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setMode("auto")}
                  className={`px-3 py-1.5 rounded-full transition-all ${mode === "auto" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
                >
                  <Sparkles className="w-3 h-3 inline mr-1" />
                  Auto
                </button>
                <button
                  type="button"
                  onClick={() => setMode("manual")}
                  className={`px-3 py-1.5 rounded-full transition-all ${mode === "manual" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
                >
                  <UserRound className="w-3 h-3 inline mr-1" />
                  Choose
                </button>
              </div>
            </div>

            {mode === "auto" && (
              <div className="rounded-xl bg-gradient-to-br from-sky-50 to-cyan-50 border border-sky-100 p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-sky-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800">Smart match</p>
                  <p className="text-xs text-slate-500 mt-0.5">We'll find the best available professional based on specialty, availability, and location.</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="inline-flex items-center gap-1 text-[11px] bg-white/80 text-slate-600 rounded-full px-2.5 py-1 border border-sky-100">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Verified
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] bg-white/80 text-slate-600 rounded-full px-2.5 py-1 border border-sky-100">
                      <Clock className="w-3 h-3 text-amber-500" /> Under 3 min
                    </span>
                  </div>
                </div>
              </div>
            )}

            {mode === "manual" && (
              <div className="space-y-3">
                {loadingPros ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <SkeletonProfessionalCard />
                    <SkeletonProfessionalCard />
                  </div>
                ) : professionals.length === 0 ? (
                  <div className="text-center py-6 rounded-xl bg-gray-50">
                    <div className="text-3xl mb-2">🔎</div>
                    <p className="text-sm text-gray-500">No {roleLabel(roleFilter).toLowerCase()}s available for this filter right now.</p>
                    <p className="text-xs text-gray-400 mt-1">Try removing specialty filters or switch to auto-match.</p>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 max-h-[420px] overflow-y-auto pr-1">
                    {professionals.map((pro) => {
                      const isSelected = selectedPro?.id === pro.id;
                      return (
                        <button
                          key={pro.id}
                          type="button"
                          onClick={() => selectPro(pro)}
                          className={`text-left p-4 rounded-2xl border transition-all ${
                            isSelected
                              ? "border-sky-500 bg-sky-50 shadow-sm ring-2 ring-sky-200"
                              : "border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="relative shrink-0">
                              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-sky-100 to-cyan-100 flex items-center justify-center text-sky-700 font-semibold text-sm">
                                {initials(pro.name)}
                              </div>
                              {pro.is_available && (
                                <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1">
                                <p className="text-sm font-semibold text-gray-900 truncate">{pro.name}</p>
                                <Shield className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                              </div>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {pro.specialty || roleLabel(pro.role)}
                              </p>
                              <div className="flex items-center gap-2 mt-2">
                                <span className="inline-flex items-center gap-0.5 text-[11px] bg-amber-50 text-amber-700 rounded-full px-2 py-0.5">
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> 4.9
                                </span>
                                <span className="text-[11px] text-gray-400">
                                  {pro.is_available ? "Available now" : "Busy"}
                                </span>
                              </div>
                            </div>
                          </div>
                          {isSelected && (
                            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-sky-700 bg-sky-100/60 rounded-lg py-1.5 border border-sky-200">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Selected
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
                {mode === "manual" && selectedPro && (
                  <p className="text-xs text-center text-sky-600 pt-1">
                    You'll connect directly with <span className="font-semibold">{selectedPro.name}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {error && <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600">{error}</div>}

          <button type="submit" disabled={loading || (mode === "manual" && !selectedPro)}
            className="w-full py-3 bg-sky-500 hover:bg-sky-600 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors shadow-sm">
            {loading
              ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Finding the best match…</span>
              : mode === "manual" && selectedPro
                ? `Connect with ${selectedPro.name.split(" ")[0]}`
                : "Find & Connect Now"}
          </button>
        </form>
      </main>
    </div>
  );
}
