import { Link } from "react-router-dom";
import { Shield, Eye, Lock, Database, Share2, Trash2, UserCircle, Globe, Phone, FileText, Cookie } from "lucide-react";

interface Section {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

const SECTIONS: Section[] = [
  {
    id: "intro",
    title: "1. Introduction",
    icon: <Shield className="w-4 h-4" />,
    content: (
      <>
        <p>
          Your privacy is important to us at <strong>MedConnect</strong>. This Privacy Policy explains
          what personal data we collect, why we collect it, how we use it, and the rights and choices you
          have over your data when you use the MedConnect platform ("Service").
        </p>
        <p>
          By using the Service, you agree to the collection, use, and disclosure of information in
          accordance with this Privacy Policy. This Policy complements — and should be read together with
          — our Terms and Conditions.
        </p>
      </>
    ),
  },
  {
    id: "collect",
    title: "2. Information We Collect",
    icon: <Database className="w-4 h-4" />,
    content: (
      <>
        <p className="font-medium text-slate-800 mb-1">2.1 Information you provide:</p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li><strong>Account data:</strong> Full name, email, phone number, password, role (patient, doctor, nurse, pharmacist, lab scientist, admin).</li>
          <li><strong>Professional data (providers):</strong> Specialty, license number, practicing jurisdiction, availability.</li>
          <li><strong>Profile data:</strong> Avatar photo, optional biography, preferred language.</li>
          <li><strong>Booking details:</strong> Symptoms, medical descriptions, addresses, GPS coordinates (for home visits or emergencies, with your permission).</li>
          <li><strong>Messages and attachments:</strong> Text messages, lab result images, prescription photos, and any other content you upload to chat rooms.</li>
        </ul>

        <p className="font-medium text-slate-800 mb-1 mt-4">2.2 Information collected automatically:</p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li><strong>Device & usage data:</strong> IP address, browser type, operating system, page views, timestamps, and referral URLs.</li>
          <li><strong>Location data:</strong> Approximate location derived from your IP address; precise GPS coordinates only if you grant permission (for ambulance, home visits, or sample collection).</li>
          <li><strong>Cookies:</strong> Session identifiers, preference cookies, and analytics cookies. See Section 10 below.</li>
        </ul>
      </>
    ),
  },
  {
    id: "use",
    title: "3. How We Use Your Information",
    icon: <Eye className="w-4 h-4" />,
    content: (
      <ul className="list-disc pl-6 space-y-1.5">
        <li>To <strong>create and administer</strong> your account, authenticate you, and maintain session security.</li>
        <li>To <strong>match patients</strong> with appropriate healthcare professionals based on specialty, role, urgency, availability, and location.</li>
        <li>To <strong>deliver services</strong> including chat messaging, voice and video calls, home-visit scheduling, ambulance dispatch, and laboratory-test coordination.</li>
        <li>To <strong>process payments</strong>, issue invoices, and manage subscriptions and refunds through our PCI-DSS-compliant payment processors.</li>
        <li>To <strong>send service communications</strong> — appointment confirmations, reminders, booking updates, emergency status, and responses to support queries.</li>
        <li>To <strong>improve the platform</strong> — analyze usage patterns, diagnose bugs, test new features, and personalize your experience.</li>
        <li>To <strong>comply with legal obligations</strong> — court orders, regulatory reporting, fraud prevention, and public-health reporting where required by law.</li>
      </ul>
    ),
  },
  {
    id: "share",
    title: "4. Sharing and Disclosure of Information",
    icon: <Share2 className="w-4 h-4" />,
    content: (
      <div className="space-y-3">
        <p>We share your data only in the following limited circumstances, never for marketing to third parties without your explicit consent.</p>
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2.5 text-sm">
          <div className="flex gap-2.5">
            <span className="shrink-0 w-5 h-5 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-xs font-bold">1</span>
            <div><strong>Between users of the Service:</strong> Your name, avatar, and chat messages are shared with the healthcare professional you book (or vice versa). Chat room content is visible only to the matched participants in that room.</div>
          </div>
          <div className="flex gap-2.5">
            <span className="shrink-0 w-5 h-5 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-xs font-bold">2</span>
            <div><strong>With trusted service providers:</strong> Payment processors, email/SMS gateways, cloud hosting, push notification, and analytics vendors, each bound by contract to protect your data and use it only to provide services to us.</div>
          </div>
          <div className="flex gap-2.5">
            <span className="shrink-0 w-5 h-5 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-xs font-bold">3</span>
            <div><strong>For emergencies:</strong> Your location and contact details may be shared with ambulance dispatchers, emergency medical services, and first responders when you request emergency services.</div>
          </div>
          <div className="flex gap-2.5">
            <span className="shrink-0 w-5 h-5 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-xs font-bold">4</span>
            <div><strong>Legal and regulatory:</strong> When we are required by subpoena, court order, or applicable law, or to protect the rights, safety, or integrity of MedConnect, its users, or the public.</div>
          </div>
          <div className="flex gap-2.5">
            <span className="shrink-0 w-5 h-5 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-xs font-bold">5</span>
            <div><strong>Business transfers:</strong> In the event of a merger, acquisition, or sale of assets, your data may be transferred as part of that transaction, subject to customary confidentiality protections.</div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "security",
    title: "5. Data Security",
    icon: <Lock className="w-4 h-4" />,
    content: (
      <>
        <p>
          We implement industry-standard administrative, technical, and physical safeguards designed to
          protect the confidentiality, integrity, and availability of your personal data.
        </p>
        <ul className="list-disc pl-6 space-y-1.5 mt-2">
          <li>All data in transit is encrypted via TLS 1.2+ (HTTPS / WSS).</li>
          <li>Passwords are stored salted and hashed using bcrypt-class algorithms.</li>
          <li>Database storage is encrypted at rest on managed cloud infrastructure.</li>
          <li>Voice and video calls are peer-to-peer WebRTC with SRTP encryption; MedConnect servers cannot decode call audio or video.</li>
          <li>Access to production data is role-based, audited, and restricted to personnel who need it.</li>
        </ul>
        <p className="mt-2 text-sm text-slate-500 italic">
          No method of Internet transmission or electronic storage is 100% secure. While we strive to
          protect your personal information, we cannot guarantee its absolute security.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "6. Data Retention",
    icon: <FileText className="w-4 h-4" />,
    content: (
      <ul className="list-disc pl-6 space-y-1.5">
        <li><strong>Account data:</strong> Retained for the lifetime of your account and for 12 months after account closure to comply with legal and audit requirements.</li>
        <li><strong>Consultation records, messages & booking history:</strong> Retained for a minimum of <strong>seven (7) years</strong> from the last interaction to meet medical-records retention requirements and support continuity of care.</li>
        <li><strong>Payment records:</strong> Retained per applicable tax and financial regulations (typically 7 years).</li>
        <li><strong>Usage & analytics logs:</strong> Aggregated data may be kept indefinitely; raw logs are deleted or anonymized within 24 months.</li>
      </ul>
    ),
  },
  {
    id: "rights",
    title: "7. Your Rights as a Data Subject",
    icon: <UserCircle className="w-4 h-4" />,
    content: (
      <div className="space-y-3">
        <p>Depending on your jurisdiction, you may have the following rights with respect to your personal data:</p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {[
            { t: "Right to Access", d: "Request a downloadable copy of all personal data we hold about you." },
            { t: "Right to Rectification", d: "Correct inaccurate or incomplete personal information." },
            { t: "Right to Erasure", d: "Request deletion of your personal data, subject to legal retention obligations." },
            { t: "Right to Restriction", d: "Suspend processing of your personal data under certain conditions." },
            { t: "Right to Data Portability", d: "Receive your data in a machine-readable format." },
            { t: "Right to Object", d: "Object to processing based on legitimate interests or direct marketing." },
          ].map((r) => (
            <div key={r.t} className="rounded-xl border border-slate-100 p-3.5 bg-white">
              <p className="text-sm font-semibold text-slate-800">{r.t}</p>
              <p className="text-xs text-slate-500 mt-1">{r.d}</p>
            </div>
          ))}
        </div>
        <p>
          To exercise any of these rights, email{" "}
          <a href="mailto:privacy@medconnect.app" className="text-sky-600 hover:underline font-medium">privacy@medconnect.app</a>.
          We respond to verifiable requests within 30 calendar days.
        </p>
      </div>
    ),
  },
  {
    id: "sensitive",
    title: "8. Sensitive Personal and Health Data",
    icon: <Shield className="w-4 h-4" />,
    content: (
      <div className="space-y-2.5">
        <p>
          Some of the information you share in consultation rooms (symptoms, test results, medical
          history, diagnoses) may constitute sensitive health data. MedConnect treats all such
          information with heightened safeguards:
        </p>
        <ul className="list-disc pl-6 space-y-1.5">
          <li>Health information in chat rooms is never used by MedConnect for advertising or profiling.</li>
          <li>Access to individual consultation content is restricted to the matched participants; MedConnect support staff do not review chat content unless expressly invited to resolve a specific dispute or abuse report.</li>
          <li>You may request export or permanent deletion of any consultation record under your rights in Section 7, subject to mandatory retention laws.</li>
        </ul>
      </div>
    ),
  },
  {
    id: "children",
    title: "9. Children's Privacy",
    icon: <Globe className="w-4 h-4" />,
    content: (
      <p>
        The Service is not directed to, and is not intended for use by, children under the age of 18
        ("Minors"). We do not knowingly collect personal information directly from Minors. If you are a
        parent or legal guardian and believe that your child has provided personal information on the
        Service without your consent, please contact us at privacy@medconnect.app. We will take steps to
        delete that information and close the account. Minors may use the Service only through a
        registered parent or guardian account.
      </p>
    ),
  },
  {
    id: "cookies",
    title: "10. Cookies and Similar Technologies",
    icon: <Cookie className="w-4 h-4" />,
    content: (
      <div className="overflow-hidden rounded-xl border border-slate-100">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-700">
            <tr>
              <th className="text-left font-semibold px-4 py-2.5 border-b border-slate-100">Type</th>
              <th className="text-left font-semibold px-4 py-2.5 border-b border-slate-100">Purpose</th>
              <th className="text-left font-semibold px-4 py-2.5 border-b border-slate-100">Retention</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-600">
            <tr>
              <td className="px-4 py-2.5 font-medium">Essential session</td>
              <td className="px-4 py-2.5">Keep you logged in; maintain security tokens</td>
              <td className="px-4 py-2.5">Session</td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-medium">Preferences</td>
              <td className="px-4 py-2.5">Remember language, theme, and role preferences</td>
              <td className="px-4 py-2.5">365 days</td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-medium">Analytics</td>
              <td className="px-4 py-2.5">Pseudonymous analytics about page usage and performance</td>
              <td className="px-4 py-2.5">24 months</td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-medium">PWA offline</td>
              <td className="px-4 py-2.5">Service worker cache for offline functionality and PWA installs</td>
              <td className="px-4 py-2.5">Managed by browser</td>
            </tr>
          </tbody>
        </table>
      </div>
    ),
  },
  {
    id: "international",
    title: "11. International Data Transfers",
    icon: <Globe className="w-4 h-4" />,
    content: (
      <p>
        MedConnect operates primarily from Nigeria and uses cloud infrastructure with data centers in
        multiple regions. By using the Service, you consent to the transfer, processing, and storage of
        your data outside your country of residence, including in jurisdictions whose data-protection laws
        may differ from your own. Whenever we transfer your personal data internationally, we ensure
        appropriate safeguards are in place.
      </p>
    ),
  },
  {
    id: "contact",
    title: "12. Contact & Privacy Officer",
    icon: <Phone className="w-4 h-4" />,
    content: (
      <>
        <p>
          Questions, complaints, or rights requests regarding this Privacy Policy and our handling of
          your data should be directed to our Data Protection / Privacy Officer at:
        </p>
        <ul className="space-y-1 mt-2">
          <li>📧 Privacy Email: <a href="mailto:privacy@medconnect.app" className="text-sky-600 hover:underline">privacy@medconnect.app</a></li>
          <li>📧 General Support: <a href="mailto:support@medconnect.app" className="text-sky-600 hover:underline">support@medconnect.app</a></li>
          <li>🏢 Address: MedConnect HQ, 12 Healthcare Way, Victoria Island, Lagos, Nigeria</li>
        </ul>
        <p className="mt-4 text-xs text-slate-500">Last updated: August 8, 2026</p>
      </>
    ),
  },
];

export default function PrivacyPage() {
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
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-sky-500/10 to-transparent" />
        <div className="absolute -top-24 right-0 w-96 h-96 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4 py-14 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 text-emerald-700 px-4 py-1.5 text-xs font-semibold shadow-sm">
            <Shield className="w-3.5 h-3.5" /> Trust & Privacy
          </span>
          <h1 className="mt-5 text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
            Privacy Policy
          </h1>
          <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
            How MedConnect collects, uses, and protects your data. Your medical information stays private
            and is never sold or shared for advertising.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 justify-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 px-3.5 py-1.5 text-xs font-medium">
              <Lock className="w-3.5 h-3.5" /> Encrypted in transit
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-100 text-sky-700 px-3.5 py-1.5 text-xs font-medium">
              <Trash2 className="w-3.5 h-3.5" /> Right to delete
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 border border-violet-100 text-violet-700 px-3.5 py-1.5 text-xs font-medium">
              <FileText className="w-3.5 h-3.5" /> 7-yr retention
            </div>
          </div>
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
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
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
