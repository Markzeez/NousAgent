import { Link } from "react-router-dom";
import Footer from "../components/Footer";

/* -------------------------------------------------------------------------- */
/*  Assets – drop your files in /public/images (or import them from src/assets) */
/* -------------------------------------------------------------------------- */
const IMAGES = {
  doctor: "/images/doctor.png", // transparent PNG, doctor cut-out, ~900px tall
  videoCall: "/images/card-video-consultation.svg",
  findDoctor: "/images/card-find-doctor.svg",
  medicine: "/images/card-medicine.svg",
  labTests: "/images/card-lab-tests.svg",
};

/* -------------------------------------------------------------------------- */
/*  Content                                                                    */
/* -------------------------------------------------------------------------- */
const NAV_LINKS = [
  { label: "Healthcare Services", href: "#services" },
  { label: "Offers", href: "#offers", accent: true },
  { label: "About", href: "#about" },
];

const HERO_BADGES = [
  { label: "Reduce HbA1c", icon: "📈", tone: "bg-pink-200" },
  { label: "No More Medications", icon: "💊", tone: "bg-emerald-200" },
];

const FEATURE_CARDS = [
  { title: "Instant Video Consultation.", caption: "Connect within 60 seconds.", image: IMAGES.videoCall, tone: "bg-emerald-200", to: "/auth/login" },
  { title: "Find The Doctors Near You.", caption: "Confirmed appointments.", image: IMAGES.findDoctor, tone: "bg-yellow-300", to: "/auth/login" },
  { title: "24/7 Medicine.", caption: "Essentials at your doorstep.", image: IMAGES.medicine, tone: "bg-pink-200", to: "/auth/login" },
  { title: "Lab Tests.", caption: "Simple pickup at your home.", image: IMAGES.labTests, tone: "bg-blue-300", to: "/auth/login" },
];

const SERVICES = [
  { title: "Hospital Treatment at Home", description: "Get professional medical care in the comfort of your home with qualified nurses and doctors.", icon: "🏥" },
  { title: "Sample Collection at Home", description: "Safe and convenient lab sample pickup and testing support without leaving home.", icon: "🧪" },
  { title: "Caretaker Support for Elders", description: "Compassionate care for elderly loved ones, including medication reminders and daily assistance.", icon: "👵" },
  { title: "Emergency Medical Assistance", description: "Fast support for urgent medical needs, ambulance coordination, and expert guidance.", icon: "🚑" },
];

const ABOUT_POINTS = [
  "Easy appointment booking",
  "Professional home healthcare services",
  "Personalized senior support and companionship",
  "Safe, coordinated medical assistance",
];

/* -------------------------------------------------------------------------- */
/*  Small building blocks                                                      */
/* -------------------------------------------------------------------------- */
const ARROW_TONES = {
  dark: "bg-indigo-950 text-white hover:bg-indigo-800",
  pink: "bg-pink-200 text-indigo-950 hover:bg-pink-100",
};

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

function Navbar() {
  return (
    <nav className="flex items-center gap-4 rounded-2xl bg-neutral-200 px-5 py-3 text-indigo-950">
      <Link to="/" className="text-lg font-bold">
        🩺 medcare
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

/* Big "Healthcare" image-text with the doctor cut-out layered over it */
function Hero() {
  return (
    <section className="relative mt-4 overflow-hidden rounded-3xl bg-indigo-950 px-6 pt-6 sm:px-10">
      {/* 1. Image-text (sits behind the doctor) */}
      <h1 className="relative z-0 text-center text-[17vw] font-extrabold leading-none tracking-tight text-blue-200 lg:text-[10rem]">
        Healthcare
      </h1>

      {/* 2. Badges */}
      <div className="relative z-10 -mt-2 flex justify-center gap-12 text-xs text-white sm:gap-24">
        {HERO_BADGES.map(({ label, icon, tone }) => (
          <span key={label} className="flex items-center gap-2">
            <span className={`flex h-7 w-7 items-center justify-center rounded-full ${tone}`}>{icon}</span>
            {label}
          </span>
        ))}
      </div>

      {/* 3. Doctor image (in front of the text) */}
      <img
        src={IMAGES.doctor}
        alt="Smiling doctor holding a clipboard"
        className="pointer-events-none absolute -top-2 left-1/2 z-[5] hidden h-[115%] -translate-x-1/2 object-contain object-top sm:block"
      />

      {/* 4. Footer row */}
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

function FeatureCard({
  title,
  caption,
  image,
  tone,
  to,
}: {
  title: string;
  caption: string;
  image: string;
  tone: string;
  to: string;
}) {
  return (
    <article className={`flex min-h-[18rem] flex-col justify-between rounded-3xl p-5 text-indigo-950 ${tone}`}>
      <div>
        <h3 className="text-lg font-bold leading-6">{title}</h3>
        <p className="mt-1 text-[10px]">{caption}</p>
      </div>
      <img src={image} alt="" className="mx-auto my-3 h-28 w-full object-contain" loading="lazy" />
      <ArrowButton to={to} />
    </article>
  );
}

function ServiceCard({ title, description, icon }: { title: string; description: string; icon: string }) {
  return (
    <div className="rounded-3xl border border-indigo-950/10 bg-white p-6">
      <div className="text-4xl">{icon}</div>
      <h3 className="mt-4 text-xl font-semibold text-indigo-950">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */
export default function LandingPage() {
  return (
    <main className="min-h-screen bg-blue-50 text-indigo-950">
      <div className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6">
        <Navbar />
        <Hero />

        <section id="offers" className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_CARDS.map((card) => (
            <FeatureCard key={card.title} {...card} />
          ))}
        </section>

        <section id="services" className="py-20">
          <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">
            Everything you need for comfortable home-based care.
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {SERVICES.map((s) => (
              <ServiceCard key={s.title} {...s} />
            ))}
          </div>
        </section>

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
      </div>
      <Footer />
    </main>
  );
}