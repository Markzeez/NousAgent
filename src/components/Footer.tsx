import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
        <p>© 2026 MedConnect. Built for quick healthcare support.</p>
        <div className="flex items-center gap-4">
          <Link to="/faq" className="hover:text-sky-600 transition-colors">FAQ</Link>
          <Link to="/privacy" className="hover:text-sky-600 transition-colors">Privacy</Link>
          <Link to="/terms" className="hover:text-sky-600 transition-colors">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
