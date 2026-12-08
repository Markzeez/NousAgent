import { useState, type ReactNode } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";

/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */
type NavLink = { label: string; href: string; accent?: boolean };
type Badge = { label: string; icon: string; tone: string };
type Feature = { title: string; caption: string; image: string; tone: string; to: string };
type Service = { title: string; description: string; icon: string };
type Doctor = { id: string; specialty: string; description: string; icon: string; name?: string; image?: string };

/* -------------------------------------------------------------------------- */
/*  Assets                                                                     */
/* -------------------------------------------------------------------------- */
const CLOUDINARY = "https://res.cloudinary.com/dyjo2mvqb/image/upload";

const IMAGES = {
  doctor: `${CLOUDINARY}/v1796745178/doctor_lck0dp.png`,
  videoCall: `${CLOUDINARY}/v1796745823/Gemini_Generated_Image_x0puxux0puxux0pu_nmhczp.png`,
  findDoctor: `${CLOUDINARY}/v1796745824/Gemini_Generated_Image_x0puxux0puxux0pu_1_ewvali.png`,
  medicine: `${CLOUDINARY}/v1796745823/Gemini_Generated_Image_x0puxux0puxux0pu_2_r0blh3.png`,
  labTests: `${CLOUDINARY}/v1796745823/Gemini_Generated_Image_x0puxux0puxux0pu_3_ckcove.png`,
};

/* -------------------------------------------------------------------------- */
/*  Content                                                                    */
/* -------------------------------------------------------------------------- */
const NAV_LINKS: NavLink[] = [
  { label: "Healthcare Services", href: "#services" },
  { label: "Offers", href: "#offers", accent: true },
  { label: "About", href: "#about" },
];

const HERO_BADGES: Badge[] = [
  { label: "Reduce HbA1c", icon: "📈", tone: "bg-pink-200" },
  { label: "No More Medications", icon: "💊", tone: "bg-emerald-200" },
];

const FEATURE_CARDS: Feature[] = [
  { title: "Instant Video Consultation.", caption: "Connect within 60 seconds.", image: IMAGES.videoCall, tone: "bg-emerald-200", to: "/auth/login" },
  { title: "Find The Doctors Near You.", caption: "Confirmed appointments.", image: IMAGES.findDoctor, tone: "bg-yellow-300", to: "/auth/login" },
  { title: "24/7 Medicine.", caption: "Essentials at your doorstep.", image: IMAGES.medicine, tone: "bg-pink-200", to: "/auth/login" },
  { title: "Lab Tests.", caption: "Simple pickup at your home.", image: IMAGES.labTests, tone: "bg-blue-300", to: "/auth/login" },
];

const DOCTORS: Doctor[] = [
  { id: "general", specialty: "General Practitioner", description: "Check-ups, common illnesses and referrals for the whole family.", icon: "🩺" },
  { id: "pediatrician", specialty: "Pediatrician", description: "Care for babies, children and teens, including growth checks and vaccines.", icon: "🧸" },
  { id: "gynecologist", specialty: "Gynecologist", description: "Women’s reproductive health, screenings and menstrual concerns.", icon: "🌸" },
  { id: "cardiologist", specialty: "Cardiologist", description: "Heart health, blood pressure and circulation problems.", icon: "❤️" },
  { id: "dermatologist", specialty: "Dermatologist", description: "Skin, hair and nail conditions such as acne, rashes and eczema.", icon: "🧴" },
  { id: "dentist", specialty: "Dentist", description: "Cleaning, fillings, toothache and gum care.", icon: "🦷" },
];

const SERVICES: Service[] = [
  { title: "Hospital Treatment at Home", description: "Get professional medical care in the comfort of your home with qualified nurses and doctors.", icon: "🏥" },
  { title: "Sample Collection at Home", description: "Safe and convenient lab sample pickup and testing support without leaving home.", icon: "🧪" },
  { title: "Caretaker Support for Elders", description: "Compassionate care for elderly loved ones, including medication reminders and daily assistance.", icon: "👵" },
  { title: "Emergency Medical Assistance", description: "Fast support for urgent medical needs, ambulance coordination, and expert guidance.", icon: "🚑" },
];

// Add an `image` path to any item to replace its emoji with your own illustration.
const CLINIC_SPECIALTIES: { label: string; icon: string; image?: string }[] = [
  { label: "Orthopedists", icon: "🦵" },
  { label: "Obesity", icon: "⚖️" },
  { label: "Neck pain", icon: "💆" },
  { label: "Neurology", icon: "🧠" },
  { label: "Headache", icon: "🤕" },
  { label: "Shoulder", icon: "💪" },
  { label: "Eye care", icon: "👁️" },
];

// Add a photo path as `image` (e.g. "/images/family.jpg") to any plan.
const PLANS: { title: string; description: string; layout: string; light?: boolean; arrow?: boolean; image?: string }[] = [
  { title: "For Family", description: "Cover check-ups and consultations for everyone at home.", layout: "lg:col-span-3", arrow: true },
  { title: "For Individual", description: "Choose from a network of doctors suited to your needs.", layout: "lg:col-span-2" },
  { title: "For Advisor", description: "Connect easily with leading healthcare professionals.", layout: "lg:col-span-1" },
  { title: "For Employers", description: "Support your team’s health and well-being.", layout: "lg:col-span-3", light: true, arrow: true },
  { title: "For Client", description: "Get care and manage your reimbursements in one place.", layout: "lg:col-span-3", arrow: true },
];

// Sample readings for display only. Replace with real patient data.
const VITALS = [
  { label: "Heart rate", value: "60–100 bpm", icon: "❤️", color: "#f59e0b", path: "M0 22 L15 16 L28 20 L42 8 L55 15 L68 6 L80 10" },
  { label: "Respiratory rate", value: "12–20 /min", icon: "🫁", color: "#065f46", path: "M0 20 L14 12 L26 18 L40 10 L54 16 L66 6 L80 12" },
  { label: "Blood pressure", value: "120/80 mmHg", icon: "🩸", color: "#ef4444", path: "M0 24 L16 18 L30 22 L44 10 L56 18 L70 8 L80 14" },
];

const ABOUT_POINTS = [
  "Easy appointment booking",
  "Professional home healthcare services",
  "Personalized senior support and companionship",
  "Safe, coordinated medical assistance",
];

const ARROW_TONES = {
  dark: "bg-indigo-950 text-white hover:bg-indigo-800",
  pink: "bg-pink-200 text-indigo-950 hover:bg-pink-100",
};

/* -------------------------------------------------------------------------- */
/*  Reusable components                                                        */
/* -------------------------------------------------------------------------- */
// Fades and slides content in on scroll. `lift` also raises it on hover.
function Reveal({ children, className = "", delay = 0, lift = false }: { children: ReactNode; className?: string; delay?: number; lift?: boolean }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
    >
      {lift ? (
        <motion.div className="h-full" whileHover={{ y: -8 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
          {children}
        </motion.div>
      ) : (
        children
      )}
    </motion.div>
  );
}

function ArrowButton({ to, tone = "dark" }: { to: string; tone?: keyof typeof ARROW_TONES }) {
  return (
    <Link
      to={to}
      aria-label="Continue"
      className={`flex h-9 w-9 items-center justify-center rounded-full transition ${ARROW_TONES[tone]}`}
    >
      →
    </Link>
  );
}

function FeatureCard({ title, caption, image, tone, to }: Feature) {
  return (
    <article className={`flex h-full min-h-[18rem] flex-col justify-between rounded-3xl p-5 text-indigo-950 ${tone}`}>
      <div>
        <h3 className="text-lg font-bold leading-6">{title}</h3>
        <p className="mt-1 text-[10px]">{caption}</p>
      </div>
      <img src={image} alt="" className="mx-auto my-3 h-36 w-full object-contain" loading="lazy" />
      <ArrowButton to={to} />
    </article>
  );
}

// Add `name` and `image` (a transparent PNG) to a doctor in DOCTORS to show their profile.
function DoctorCard({ specialty, description, icon, name, image }: Omit<Doctor, "id">) {
  return (
    <article className="flex h-96 flex-col overflow-hidden rounded-2xl bg-gradient-to-b from-emerald-900 to-emerald-50 text-center text-white shadow-md">
      <div className="px-5 pt-6">
        <h3 className="text-xl font-semibold">{name ?? specialty}</h3>
        <p className="mt-2 text-sm text-emerald-100">{name ? specialty : description}</p>
      </div>
      {image ? (
        <img src={image} alt={name ?? specialty} className="mt-4 min-h-0 flex-1 object-contain object-bottom" loading="lazy" />
      ) : (
        <div className="flex flex-1 items-center justify-center text-8xl" aria-hidden="true">{icon}</div>
      )}
    </article>
  );
}

function SectionHeading({ title, highlight, subtitle }: { title: string; highlight: string; subtitle: string }) {
  return (
    <Reveal className="text-center">
      <h2 className="text-3xl font-medium text-neutral-900 sm:text-4xl">
        {title} <span className="text-emerald-800">{highlight}</span>
      </h2>
      <p className="mt-3 text-sm text-slate-500">{subtitle}</p>
    </Reveal>
  );
}

function ServiceCard({ title, description, icon }: Service) {
  return (
    <article className="group h-full rounded-2xl p-6 transition-colors hover:bg-emerald-900 focus-within:bg-emerald-900">
      <div className="text-4xl" aria-hidden="true">{icon}</div>
      <h3 className="mt-5 text-xl font-semibold group-hover:text-white group-focus-within:text-white">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-500 group-hover:text-emerald-50 group-focus-within:text-emerald-50">
        {description}
      </p>
      <Link to="/auth/login" className="mt-5 inline-block text-sm font-medium group-hover:text-white group-focus-within:text-white">
        Explore Now
      </Link>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page sections                                                              */
/* -------------------------------------------------------------------------- */
function Navbar() {
  return (
    <nav className="flex items-center gap-4 rounded-2xl bg-neutral-200 px-5 py-3 text-indigo-950">
      <Link to="/" className="text-lg font-bold">
        🩺 NousAgent
      </Link>

      <label className="mx-4 hidden max-w-sm flex-1 items-center gap-2 rounded-full bg-white px-2 py-1.5 md:flex">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-yellow-300 text-xs">🔍</span>
        <input
          type="search"
          aria-label="Search"
          placeholder="Search here"
          className="w-full bg-transparent text-xs outline-none placeholder:text-neutral-400"
        />
      </label>

      <div className="ml-auto flex items-center gap-5 text-xs font-medium">
        {NAV_LINKS.map(({ label, href, accent }) => (
          <a key={label} href={href} className={`hidden sm:inline ${accent ? "text-orange-500" : ""}`}>
            {label}
          </a>
        ))}
        <Link to="/auth/login">Login</Link>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section className="relative mt-4 overflow-hidden rounded-3xl bg-indigo-950 px-6 pt-6 sm:px-10">
      {/* Headline (behind the doctor) */}
      <motion.h1
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-0 text-center text-[17vw] font-extrabold leading-none tracking-tight text-blue-200 lg:text-[10rem]">
        Healthcare
      </motion.h1>

      {/* Badges */}
      <div className="relative z-10 -mt-2 flex justify-center gap-12 text-xs text-white sm:gap-24">
        {HERO_BADGES.map(({ label, icon, tone }, i) => (
          <motion.div
            key={label}
            className="flex items-center gap-2"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, delay: i * 0.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className={`flex h-7 w-7 items-center justify-center rounded-full ${tone}`}>{icon}</span>
            {label}
          </motion.div>
        ))}
      </div>

      {/* Doctor cut-out (in front of the headline) */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 -top-2 z-[5] hidden h-[115%] justify-center sm:flex"
        initial={{ opacity: 0, y: 80 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.3 }}
      >
        <img src={IMAGES.doctor} alt="Smiling doctor holding a clipboard" className="h-full object-contain object-top" />
      </motion.div>

      {/* Call to action */}
      <div className="relative z-10 mt-16 flex items-end justify-between gap-6 pb-8 sm:mt-40">
        <p className="max-w-[16rem] text-[11px] font-medium uppercase leading-4 text-blue-100">
          Book a doctor, order medicine or schedule a lab test — all without leaving home.
        </p>
        <div className="flex items-center gap-2">
          <Link
            to="/auth/register"
            className="rounded-full bg-pink-200 px-5 py-2.5 text-xs font-semibold text-indigo-950 transition hover:bg-pink-100"
          >
            Book Consultation
          </Link>
          <ArrowButton to="/auth/register" tone="pink" />
        </div>
      </div>
    </section>
  );
}

function Offers() {
  return (
    <section id="offers" className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {FEATURE_CARDS.map((card, i) => (
        <Reveal key={card.title} delay={i * 0.1} lift>
          <FeatureCard {...card} />
        </Reveal>
      ))}
    </section>
  );
}

function ClinicBooking() {
  const [selected, setSelected] = useState(CLINIC_SPECIALTIES[0].label);

  return (
    <Reveal>
    <section className="mt-4 rounded-3xl bg-white px-6 py-10 sm:px-10">
      <h2 className="max-w-md text-3xl font-bold leading-tight">
        Book an appointment for an in-clinic consultation
      </h2>
      <div className="mt-8 flex gap-3 overflow-x-auto pb-2">
        {CLINIC_SPECIALTIES.map(({ label, icon, image }) => (
          <motion.button
            key={label}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            aria-pressed={selected === label}
            onClick={() => setSelected(label)}
            className={`flex h-12 shrink-0 items-center gap-3 rounded-full pl-5 pr-3 text-sm font-medium transition ${
              selected === label ? "bg-indigo-900 text-white" : "bg-blue-50 text-indigo-950 hover:bg-blue-100"
            }`}
          >
            {label}
            {image ? (
              <img src={image} alt="" className="h-10 w-10 object-contain" />
            ) : (
              <span className="text-2xl" aria-hidden="true">{icon}</span>
            )}
          </motion.button>
        ))}
      </div>
    </section>
    </Reveal>
  );
}

function Reimbursement() {
  return (
    <section className="pt-20">
      <SectionHeading
        title="Choose Your Doctor"
        highlight="Reimbursement"
        subtitle="Your health, your doctor, your way. We’ll take care of the rest."
      />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {PLANS.map(({ title, description, layout, light, arrow, image }, i) => (
          <Reveal key={title} className={layout} delay={i * 0.1} lift>
          <article
            className={`relative flex h-full min-h-[13rem] flex-col justify-between overflow-hidden rounded-2xl p-5 shadow-sm ${
              light ? "bg-white text-neutral-900" : "bg-gradient-to-br from-emerald-900 to-emerald-600 text-white"
            }`}
          >
            {image && (
              <>
                <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 to-transparent" />
              </>
            )}
            <h3 className="relative text-xl font-semibold">{title}</h3>
            <div className="relative flex items-end justify-between gap-4">
              <p className="max-w-[16rem] text-xs leading-5">{description}</p>
              {arrow && (
                <Link
                  to="/auth/register"
                  aria-label={`Get started: ${title}`}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    light ? "bg-emerald-900 text-white" : "bg-white text-emerald-900"
                  }`}
                >
                  ↗
                </Link>
              )}
            </div>
          </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function DoctorList() {
  return (
    <section className="pb-20">
      <SectionHeading
        title="Meet Our Expert"
        highlight="Doctors"
        subtitle="Your health is in the hands of trusted professionals."
      />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DOCTORS.map(({ id, ...doctor }, i) => (
          <Reveal key={id} delay={(i % 3) * 0.1} lift>
            <DoctorCard {...doctor} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className="py-20">
      <SectionHeading
        title="Services For Your"
        highlight="Health"
        subtitle="Your health, our priority. Access trusted services anytime."
      />
      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {SERVICES.map((service, i) => (
          <Reveal key={service.title} delay={i * 0.1} lift>
            <ServiceCard {...service} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function OverviewCard({ tag, icon, title, text, children }: { tag: string; icon: string; title: string; text: string; children: ReactNode }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-emerald-900 text-white">
      <div className="p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl" aria-hidden="true">{icon}</span>
          <span className="font-medium">{tag}</span>
        </div>
        <h3 className="mt-6 text-2xl font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-emerald-100">{text}</p>
      </div>
      <div className="mx-2 mb-2 flex flex-1 flex-col justify-center rounded-xl bg-neutral-100 p-4 text-neutral-900">{children}</div>
    </article>
  );
}

function HealthOverview() {
  return (
    <section className="grid gap-6 pb-20 md:grid-cols-2">
      <Reveal lift>
        <OverviewCard tag="Physical" icon="💓" title="Overview" text="Keep track of your key vital signs in one place.">
          <p className="mb-3 text-xs font-semibold">Physical overview (sample)</p>
          <ul className="space-y-2">
            {VITALS.map(({ label, value, icon, color, path }) => (
              <li key={label} className="flex items-center gap-3 rounded-lg bg-white p-3">
                <span aria-hidden="true">{icon}</span>
                <div className="flex-1">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="text-sm font-semibold">{value}</p>
                </div>
                <svg viewBox="0 0 80 30" className="h-8 w-20" aria-hidden="true">
                  <motion.path d={path} fill="none" stroke={color} strokeWidth="2" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.5 }} />
                </svg>
              </li>
            ))}
          </ul>
        </OverviewCard>
      </Reveal>

      <Reveal delay={0.15} lift>
        <OverviewCard tag="Wellness" icon="🧠" title="Health Test" text="Short check-ins that help you follow your well-being.">
          <div className="flex items-center justify-center gap-6">
            <div className="relative h-36 w-36 shrink-0">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#f59e0b" strokeWidth="12" />
                <motion.circle cx="60" cy="60" r="50" fill="none" stroke="#065f46" strokeWidth="12" initial={{ pathLength: 0 }} whileInView={{ pathLength: 0.8 }} viewport={{ once: true }} transition={{ duration: 1.5 }} />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold">80%</span>
            </div>
            <div>
              <h4 className="text-lg font-semibold">Mental Wellness Test</h4>
              <p className="mt-1 text-xs text-slate-500">Example score</p>
            </div>
          </div>
        </OverviewCard>
      </Reveal>
    </section>
  );
}

function About() {
  return (
    <Reveal>
    <section id="about" className="mb-20 rounded-3xl bg-indigo-950 p-8 text-white lg:p-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
        <div>
          <h2 className="text-3xl font-bold">A trusted platform for modern, home-based healthcare.</h2>
          <p className="mt-4 max-w-2xl text-blue-100">
            We connect patients and families with reliable support for treatment, diagnostics, elder care, and
            emergency needs—all from home.
          </p>
        </div>
        <ul className="space-y-3 rounded-2xl bg-white/10 p-6 text-sm text-blue-100">
          {ABOUT_POINTS.map((point) => (
            <li key={point}>• {point}</li>
          ))}
        </ul>
      </div>
    </section>
    </Reveal>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */
export default function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
    <main className="min-h-screen overflow-x-clip bg-blue-50 text-indigo-950">
      <div className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6">
        <Navbar />
        <Hero />
        <Offers />
        <ClinicBooking />
        <Reimbursement />
        <Services />
        <DoctorList />
        <HealthOverview />
        <About />
      </div>
      <Footer />
    </main>
    </MotionConfig>
  );
}