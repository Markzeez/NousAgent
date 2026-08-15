import { Link } from "react-router-dom";
import { FileText, Shield, AlertTriangle, CheckCircle2, CreditCard, Scale, MessageSquare } from "lucide-react";

interface Section {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

const SECTIONS: Section[] = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    icon: <CheckCircle2 className="w-4 h-4" />,
    content: (
      <>
        <p>
          Welcome to <strong>MedConnect</strong>. These Terms and Conditions ("Terms") govern your access
          to and use of the MedConnect web application, mobile applications, and related services (the
          "Service"). By creating an account, registering, or using the Service in any manner, you agree
          to be bound by these Terms. If you do not agree to all of these Terms, you may not use the
          Service.
        </p>
        <p>
          MedConnect reserves the right to update or modify these Terms at any time without prior notice.
          Your continued use of the Service after any changes constitutes acceptance of the updated Terms.
        </p>
      </>
    ),
  },
  {
    id: "services",
    title: "2. Description of Services",
    icon: <FileText className="w-4 h-4" />,
    content: (
      <>
        <p>MedConnect is a digital health platform that connects patients with licensed healthcare professionals. The Service includes, but is not limited to:</p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li>Text, voice, and video consultations with doctors, nurses, pharmacists, and lab scientists.</li>
          <li>Home-visit requests by nurses and doctors.</li>
          <li>At-home sample collection and laboratory-test coordination.</li>
          <li>Prescription review, counseling, and digital prescriptions.</li>
          <li>Ambulance dispatch in supported geographic areas.</li>
          <li>Subscription-based access plans and per-service fees.</li>
        </ul>
        <p>
          The Service is provided for informational purposes and as a conduit between patients and
          independent healthcare providers. MedConnect does not itself practice medicine, issue
          diagnoses, or write prescriptions.
        </p>
      </>
    ),
  },
  {
    id: "eligibility",
    title: "3. Eligibility and Accounts",
    icon: <Shield className="w-4 h-4" />,
    content: (
      <>
        <p>You must be at least 18 years of age to create an account and use the Service. Minors may only use the Service through a parent or legal guardian account.</p>
        <p>When you create an account, you agree to:</p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li>Provide accurate, current, and complete registration information.</li>
          <li>Maintain the security of your password and account credentials.</li>
          <li>Promptly notify MedConnect of any unauthorized account use.</li>
          <li>Not impersonate another person or misrepresent your identity or role.</li>
        </ul>
        <p>Healthcare professionals (doctors, nurses, pharmacists, lab scientists) must hold a valid, unexpired license in their jurisdiction of practice. MedConnect verifies credentials before activating "available" status and may re-verify at any time.</p>
      </>
    ),
  },
  {
    id: "medical",
    title: "4. Medical Disclaimer",
    icon: <AlertTriangle className="w-4 h-4" />,
    content: (
      <div className="space-y-3">
        <p>
          <strong>Important — Read carefully.</strong> The Service does not replace your existing
          in-person relationship with a primary-care physician and is not a substitute for emergency
          medical care.
        </p>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800 text-sm">
          <p className="font-semibold mb-1">🚨 In case of emergency</p>
          <p>
            If you think you have a medical or psychiatric emergency — including but not limited to chest
            pain, difficulty breathing, severe trauma, stroke symptoms, or suicidal ideation — call your
            local emergency number or go to the nearest emergency room immediately. Do not rely on the
            Service, chat messaging, or non-emergency ambulance dispatch for critical emergencies.
          </p>
        </div>
        <p>
          All healthcare professionals providing services through MedConnect are independent contractors,
          not employees or agents of MedConnect. MedConnect does not endorse, recommend, or make any
          representations regarding the skill, competence, or quality of any provider. Treatment
          decisions are solely between you and your chosen provider.
        </p>
      </div>
    ),
  },
  {
    id: "payments",
    title: "5. Subscriptions, Fees and Payments",
    icon: <CreditCard className="w-4 h-4" />,
    content: (
      <>
        <p>Access to the Service is provided through paid subscription plans and/or per-service fees as displayed at the time of booking.</p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li>Subscription fees are charged at the beginning of each billing period (monthly or annually).</li>
          <li>Unless canceled before renewal, subscriptions auto-renew at the then-current rate.</li>
          <li>Per-service fees, ambulance transport costs, and laboratory fees are additional and are the responsibility of the patient.</li>
          <li>All prices are inclusive of applicable taxes unless otherwise stated.</li>
          <li>Failed payments may result in restricted access to the Service until payment is resolved.</li>
        </ul>
        <p>
          Refunds, if applicable, are evaluated on a case-by-case basis. No-shows or cancellations made
          less than one hour before a scheduled home visit or sample collection may be charged in full.
        </p>
      </>
    ),
  },
  {
    id: "conduct",
    title: "6. Acceptable Use and Conduct",
    icon: <MessageSquare className="w-4 h-4" />,
    content: (
      <>
        <p>You agree to use the Service only for lawful purposes and to not:</p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li>Harass, threaten, or discriminate against any patient, provider, or staff member.</li>
          <li>Record voice or video calls without the explicit consent of all participants.</li>
          <li>Submit false or misleading medical information or symptoms.</li>
          <li>Attempt to access the accounts, records, or communications of other users.</li>
          <li>Introduce malware, viruses, or any other harmful code into the platform.</li>
          <li>Use the Service to solicit drugs, controlled substances, or services not offered by MedConnect.</li>
        </ul>
        <p>
          Violation of these rules may result in immediate account termination, reporting to the
          appropriate professional licensing body, and/or referral to law enforcement where warranted.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    title: "7. Limitation of Liability",
    icon: <Scale className="w-4 h-4" />,
    content: (
      <>
        <p>
          To the fullest extent permitted by law, MedConnect and its officers, employees, and affiliates
          shall not be liable for any indirect, incidental, special, consequential, or punitive damages
          arising out of or related to your use of (or inability to use) the Service, including loss of
          data, lost profits, business interruption, or personal injury.
        </p>
        <p>
          MedConnect's total aggregate liability for any claim relating to the Service, whether in
          contract, tort, or otherwise, is limited to the total amount actually paid by you to MedConnect
          during the twelve (12) months preceding the date the claim arose.
        </p>
      </>
    ),
  },
  {
    id: "termination",
    title: "8. Termination",
    icon: <AlertTriangle className="w-4 h-4" />,
    content: (
      <>
        <p>
          Either party may terminate use of the Service at any time. MedConnect may suspend or terminate
          your account immediately, without refund, for violations of these Terms or if continued use may
          harm users, providers, or the integrity of the platform.
        </p>
        <p>
          On termination, your right to use the Service ceases. Sections 4 (Medical Disclaimer),
          5 (Payments), 7 (Limitation of Liability), 9 (Governing Law), and this Section 8 survive
          termination.
        </p>
      </>
    ),
  },
  {
    id: "law",
    title: "9. Governing Law and Dispute Resolution",
    icon: <Scale className="w-4 h-4" />,
    content: (
      <>
        <p>
          These Terms are governed by and construed in accordance with the laws of the Federal Republic
          of Nigeria, without regard to conflict-of-law principles. Any dispute arising out of or
          relating to these Terms or the Service shall first be submitted to good-faith negotiation
          between the parties for a period of thirty (30) days.
        </p>
        <p>
          If unresolved, disputes shall be submitted to binding arbitration before a single arbitrator
          in Lagos, Nigeria, in accordance with the Lagos Court of Arbitration (LCA) Rules.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "10. Contact Information",
    icon: <MessageSquare className="w-4 h-4" />,
    content: (
      <>
        <p>Questions, feedback, or notices regarding these Terms should be directed to:</p>
        <ul className="space-y-1 mt-2">
          <li>📧 Legal Email: <a href="mailto:legal@medconnect.app" className="text-sky-600 hover:underline">legal@medconnect.app</a></li>
          <li>📧 Support Email: <a href="mailto:support@medconnect.app" className="text-sky-600 hover:underline">support@medconnect.app</a></li>
          <li>🏢 Address: MedConnect HQ, 12 Healthcare Way, Victoria Island, Lagos, Nigeria</li>
        </ul>
        <p className="mt-3 text-xs text-slate-500">Last updated: August 8, 2026</p>
      </>
    ),
  },
];

export default function TermsPage() {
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
        <div className="absolute inset-0 bg-gradient-to-br from-slate-500/5 via-sky-500/10 to-transparent" />
        <div className="absolute -top-24 right-0 w-96 h-96 rounded-full bg-sky-400/10 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4 py-14 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 text-slate-700 px-4 py-1.5 text-xs font-semibold shadow-sm">
            <Scale className="w-3.5 h-3.5" /> Legal
          </span>
          <h1 className="mt-5 text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
            Terms and Conditions
          </h1>
          <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
            The rules that govern use of the MedConnect platform. Please read these terms carefully before using our services.
          </p>
          <p className="mt-3 text-sm text-slate-400">Effective date: August 8, 2026</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20">
        {/* Quick nav */}
        <div className="mb-10 rounded-2xl border border-slate-100 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Jump to section</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="flex items-center gap-2 text-sm text-slate-700 hover:text-sky-600 rounded-lg px-2.5 py-1.5 hover:bg-sky-50 transition-colors"
                >
                  <span className="text-sky-500">{s.icon}</span>
                  <span>{s.title.replace(/^\d+\.\s*/, "")}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          {SECTIONS.map((s) => (
            <section
              key={s.id}
              id={s.id}
              className="scroll-mt-20 rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm"
            >
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                  {s.icon}
                </div>
                <h2 className="text-lg md:text-xl font-bold text-slate-900">{s.title}</h2>
              </div>
              <div className="prose prose-slate prose-sm md:prose-base max-w-none text-slate-600 leading-relaxed space-y-3">
                {s.content}
              </div>
            </section>
          ))}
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
