import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Search, MessageCircle, Shield, Clock, CreditCard, Stethoscope, Home, FlaskConical, Pill, Ambulance, Phone } from "lucide-react";

interface FaqItem {
  q: string;
  a: string;
  icon: React.ReactNode;
  category: string;
}

const FAQS: FaqItem[] = [
  {
    category: "General",
    icon: <MessageCircle className="w-4 h-4" />,
    q: "What is MedConnect?",
    a: "MedConnect is a telehealth platform that connects patients with licensed doctors, nurses, pharmacists, and lab scientists instantly. You can get consultations, request home visits, order lab sample collections, get prescription reviews, and request ambulance dispatch — all from one app.",
  },
  {
    category: "General",
    icon: <Shield className="w-4 h-4" />,
    q: "Is MedConnect safe and secure?",
    a: "Yes. All consultations are private and comply with patient privacy standards. Video calls use peer-to-peer encryption (WebRTC), messages are stored securely, and your health data is never shared with third parties without your explicit consent. All medical professionals on the platform are verified and licensed.",
  },
  {
    category: "General",
    icon: <Clock className="w-4 h-4" />,
    q: "When are professionals available?",
    a: "Most professionals are available 24/7 for urgent and critical requests. For non-urgent consultations, typical response times are under 5 minutes during peak hours and under 15 minutes during off-peak hours. Auto-match always finds you the best available professional instantly.",
  },
  {
    category: "Booking & Consultations",
    icon: <Stethoscope className="w-4 h-4" />,
    q: "How do I book a consultation?",
    a: 'Go to "Find a professional" from your dashboard, select the booking type (Consultation, Home Visit, Lab Sample, or Prescription), pick a specialty if needed, set urgency, and either use Auto-match or manually choose a professional from the list. You\'ll be connected to a chat room and can start a voice or video call right away.',
  },
  {
    category: "Booking & Consultations",
    icon: <Home className="w-4 h-4" />,
    q: "What areas are covered for home visits?",
    a: "Home visits are available in most major cities and suburbs. Availability depends on the nurses and doctors operating near your location. When you request a home visit, we use your GPS (with permission) to find the closest available professionals. Coverage is expanding every month.",
  },
  {
    category: "Booking & Consultations",
    icon: <FlaskConical className="w-4 h-4" />,
    q: "How does lab sample collection work?",
    a: "Select 'Lab Sample' booking, describe the tests you need, and a certified lab scientist will come to your home at a scheduled time to collect samples. Results are shared back through your chat room. You can ask follow-up questions in the same room at no extra cost.",
  },
  {
    category: "Booking & Consultations",
    icon: <Pill className="w-4 h-4" />,
    q: "Can I get a prescription reviewed or refilled?",
    a: "Yes. Choose 'Prescription' as the booking type and upload a photo of your current prescription or describe what you need. A licensed pharmacist or doctor will review it, confirm appropriateness, advise on dosage, and send a digital prescription if appropriate.",
  },
  {
    category: "Video Calls",
    icon: <Phone className="w-4 h-4" />,
    q: "How do voice and video calls work?",
    a: "Once you're in a chat room with a professional, tap the voice 📞 or video 📹 icon at the top right. The other person will receive an incoming call popup they can accept or decline. Calls are peer-to-peer WebRTC with STUN relay for best connection quality. You can mute, turn off camera, share your screen, or go fullscreen during the call.",
  },
  {
    category: "Video Calls",
    icon: <Phone className="w-4 h-4" />,
    q: "What if my video call drops or lags?",
    a: "If your call drops due to poor network, simply navigate back to the chat room and call again. We recommend a stable Wi-Fi or 4G+ connection. You can always continue the conversation via chat messaging if video is not working well in your area.",
  },
  {
    category: "Emergency",
    icon: <Ambulance className="w-4 h-4" />,
    q: "How do I request an ambulance?",
    a: "From any chat room with a patient role, tap the red 🚑 Emergency button in the top right, or go to the dedicated Ambulance page. Your GPS location is used to dispatch the nearest available ambulance. You'll get ETA updates both in chat and on the ambulance tracking page.",
  },
  {
    category: "Emergency",
    icon: <Ambulance className="w-4 h-4" />,
    q: "When should I mark urgency as CRITICAL?",
    a: "Use the 'Critical' urgency level only for life-threatening situations such as severe chest pain, difficulty breathing, stroke symptoms, severe bleeding, loss of consciousness, or suspected poisoning. Critical cases jump the queue and are routed to the closest emergency responder first.",
  },
  {
    category: "Payments & Subscriptions",
    icon: <CreditCard className="w-4 h-4" />,
    q: "How does pricing and subscription work?",
    a: "MedConnect offers several monthly/yearly subscription plans on your dashboard, each with different consultation limits and response-time guarantees. Choose the plan that fits your needs — you can upgrade or downgrade at any time. Emergency ambulance dispatches are billed separately by the provider on arrival.",
  },
  {
    category: "Payments & Subscriptions",
    icon: <CreditCard className="w-4 h-4" />,
    q: "Which payment methods are supported?",
    a: "We support all major credit and debit cards, mobile money (MTN, AirtelTigo, Vodafone Cash), and bank transfers. All payments are processed through a PCI-DSS compliant provider — we never store your card details on our servers.",
  },
  {
    category: "Account",
    icon: <Shield className="w-4 h-4" />,
    q: "I'm a healthcare provider — how do I join the platform?",
    a: "On the registration page, select your role (Doctor, Nurse, Pharmacist, or Lab Scientist) and fill in your details including your license number. Our team will verify your credentials within 24–48 hours. Once verified and marked available, you'll start receiving patient match requests.",
  },
  {
    category: "Account",
    icon: <MessageCircle className="w-4 h-4" />,
    q: "How do I delete my account or get a copy of my data?",
    a: "Send a request through the chat or email support@medconnect.app. You have the right to export all your consultation history and messages, or to permanently delete your account and associated data under applicable privacy laws. Requests are processed within 7 business days.",
  },
];

const CATEGORIES = ["All", "General", "Booking & Consultations", "Video Calls", "Emergency", "Payments & Subscriptions", "Account"];

export default function FaqPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [open, setOpen] = useState<string | null>(null);

  const filtered = FAQS.filter(
    (f) =>
      (category === "All" || f.category === category) &&
      (query.trim() === "" ||
        f.q.toLowerCase().includes(query.toLowerCase()) ||
        f.a.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 h-14">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500 text-white text-sm font-bold">+</div>
            <span className="font-bold text-slate-900">MedConnect</span>
          </Link>
          <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-sky-600">
            Back to dashboard →
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 via-cyan-500/5 to-transparent" />
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4 py-16 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-sky-100 text-sky-700 px-4 py-1.5 text-xs font-semibold shadow-sm">
            <MessageCircle className="w-3.5 h-3.5" /> Help Center
          </span>
          <h1 className="mt-5 text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
            Frequently asked questions
          </h1>
          <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
            Find answers to the most common questions about using MedConnect. If you can't find what you're looking for, our support team is here to help.
          </p>

          <div className="mt-8 max-w-xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search questions, e.g. 'home visit area', 'video call quality'…"
                className="w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent shadow-sm"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-8">
        <div className="flex flex-wrap gap-2 justify-center">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition-all ${
                category === c
                  ? "bg-sky-500 text-white shadow-sm"
                  : "bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-800"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20">
        {filtered.length === 0 ? (
          <div className="text-center py-16 rounded-2xl bg-white border border-slate-100">
            <div className="text-4xl mb-3">🔍</div>
            <p className="text-slate-600 font-medium">No matching questions found.</p>
            <p className="text-sm text-slate-400 mt-1">Try a different keyword or category.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((f, idx) => {
              const isOpen = open === `${f.category}-${idx}`;
              return (
                <div
                  key={`${f.category}-${idx}`}
                  className={`rounded-2xl border bg-white transition-all ${
                    isOpen ? "border-sky-200 shadow-sm" : "border-slate-100"
                  }`}
                >
                  <button
                    onClick={() => setOpen(isOpen ? null : `${f.category}-${idx}`)}
                    className="w-full flex items-start gap-3 p-5 text-left"
                  >
                    <div className={`shrink-0 mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${isOpen ? "bg-sky-100 text-sky-600" : "bg-slate-100 text-slate-500"}`}>
                      {f.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-500 mb-0.5">{f.category}</p>
                          <h3 className="text-sm md:text-base font-semibold text-slate-900">{f.q}</h3>
                        </div>
                        <ChevronDown
                          className={`w-5 h-5 text-slate-400 shrink-0 transition-transform mt-0.5 ${isOpen ? "rotate-180 text-sky-500" : ""}`}
                        />
                      </div>
                    </div>
                  </button>
                  <div
                    className={`grid transition-all duration-200 ease-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 pb-5 pl-16 text-sm md:text-[15px] leading-relaxed text-slate-600">
                        {f.a}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-12 rounded-3xl bg-gradient-to-br from-sky-600 to-cyan-500 p-8 text-white text-center shadow-lg">
          <h2 className="text-xl md:text-2xl font-bold">Still have questions?</h2>
          <p className="text-sky-50 text-sm mt-2 max-w-lg mx-auto">
            Our support team is available 24/7. Reach out through your dashboard chat or email us directly.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 justify-center">
            <Link to="/dashboard" className="rounded-full bg-white text-sky-700 px-6 py-2.5 text-sm font-semibold hover:bg-sky-50 transition-colors">
              Go to dashboard
            </Link>
            <a href="mailto:support@medconnect.app" className="rounded-full bg-white/15 backdrop-blur border border-white/20 text-white px-6 py-2.5 text-sm font-semibold hover:bg-white/25 transition-colors">
              Email support
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto max-w-5xl px-4 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-slate-500">
          <p>© 2026 MedConnect. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/faq" className="hover:text-sky-600">FAQ</Link>
            <Link to="/terms" className="hover:text-sky-600">Terms</Link>
            <Link to="/privacy" className="hover:text-sky-600">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
