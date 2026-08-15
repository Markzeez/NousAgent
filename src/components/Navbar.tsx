import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Plus, MessageSquare, Users, Shield } from "lucide-react";
import { useAuth } from "@/lib/auth";

interface NavbarProps {
  showAuthActions?: boolean;
}

export default function Navbar({
  showAuthActions = true,
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  const closeMenu = () => setIsOpen(false);

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500 text-white">
            <Plus size={20} />
          </div>

          <span className="text-lg font-bold text-slate-900">
            MedConnect
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link
            to="/dashboard"
            className={`font-medium transition ${isActive("/dashboard") ? "text-sky-600" : "text-slate-600 hover:text-sky-600"}`}
          >
            Dashboard
          </Link>

          <Link
            to="/booking"
            className={`font-medium transition ${isActive("/booking") ? "text-sky-600" : "text-slate-600 hover:text-sky-600"}`}
          >
            Booking
          </Link>

          <Link
            to="/ambulance"
            className={`font-medium transition ${isActive("/ambulance") ? "text-sky-600" : "text-slate-600 hover:text-sky-600"}`}
          >
            Ambulance
          </Link>

          <Link
            to="/forum"
            className={`font-medium transition flex items-center gap-1 ${isActive("/forum") ? "text-sky-600" : "text-slate-600 hover:text-sky-600"}`}
          >
            <MessageSquare size={16} />
            Forum
          </Link>

          {user?.role === "ADMIN" && (
            <Link
              to="/admin"
              className={`font-medium transition flex items-center gap-1 ${isActive("/admin") ? "text-sky-600" : "text-slate-600 hover:text-sky-600"}`}
            >
              <Shield size={16} />
              Admin
            </Link>
          )}

          <Link
            to="/faq"
            className={`font-medium transition ${isActive("/faq") ? "text-sky-600" : "text-slate-600 hover:text-sky-600"}`}
          >
            FAQ
          </Link>
        </nav>

        {/* Desktop Auth Buttons */}
        {showAuthActions && (
          <div className="hidden items-center gap-3 md:flex">
            {!user ? (
              <>
                <Link
                  to="/auth/login"
                  className="rounded-full border border-sky-200 px-5 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
                >
                  Login
                </Link>

                <Link
                  to="/auth/register"
                  className="rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-sky-600"
                >
                  Register
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">{user.name}</span>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.role === "ADMIN" ? "bg-red-100 text-red-700" :
                    user.role === "DOCTOR" ? "bg-green-100 text-green-700" :
                    user.role === "PHARMACIST" ? "bg-purple-100 text-purple-700" :
                    user.role === "NURSE" ? "bg-pink-100 text-pink-700" :
                    user.role === "LAB_SCIENTIST" ? "bg-indigo-100 text-indigo-700" :
                    "bg-blue-100 text-blue-700"
                  }`}
                >
                  {user.role}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={`overflow-hidden border-t border-slate-200 bg-white transition-all duration-300 md:hidden ${
          isOpen ? "max-h-96" : "max-h-0 border-none"
        }`}
      >
        <div className="space-y-1 px-4 py-4">
          <Link
            to="/dashboard"
            onClick={closeMenu}
            className={`block rounded-lg px-3 py-3 font-medium ${isActive("/dashboard") ? "bg-sky-50 text-sky-700" : "text-slate-700 hover:bg-slate-100"}`}
          >
            Dashboard
          </Link>

          <Link
            to="/booking"
            onClick={closeMenu}
            className={`block rounded-lg px-3 py-3 font-medium ${isActive("/booking") ? "bg-sky-50 text-sky-700" : "text-slate-700 hover:bg-slate-100"}`}
          >
            Booking
          </Link>

          <Link
            to="/ambulance"
            onClick={closeMenu}
            className={`block rounded-lg px-3 py-3 font-medium ${isActive("/ambulance") ? "bg-sky-50 text-sky-700" : "text-slate-700 hover:bg-slate-100"}`}
          >
            Ambulance
          </Link>

          <Link
            to="/forum"
            onClick={closeMenu}
            className={`block rounded-lg px-3 py-3 font-medium flex items-center gap-2 ${isActive("/forum") ? "bg-sky-50 text-sky-700" : "text-slate-700 hover:bg-slate-100"}`}
          >
            <MessageSquare size={18} />
            Forum
          </Link>

          {user?.role === "ADMIN" && (
            <Link
              to="/admin"
              onClick={closeMenu}
              className={`block rounded-lg px-3 py-3 font-medium flex items-center gap-2 ${isActive("/admin") ? "bg-sky-50 text-sky-700" : "text-slate-700 hover:bg-slate-100"}`}
            >
              <Shield size={18} />
              Admin
            </Link>
          )}

          <Link
            to="/faq"
            onClick={closeMenu}
            className={`block rounded-lg px-3 py-3 font-medium ${isActive("/faq") ? "bg-sky-50 text-sky-700" : "text-slate-700 hover:bg-slate-100"}`}
          >
            FAQ / Support
          </Link>

          <Link
            to="/terms"
            onClick={closeMenu}
            className="block rounded-lg px-3 py-3 text-sm text-slate-500 hover:bg-slate-100"
          >
            Terms & Conditions
          </Link>

          <Link
            to="/privacy"
            onClick={closeMenu}
            className="block rounded-lg px-3 py-3 text-sm text-slate-500 hover:bg-slate-100"
          >
            Privacy Policy
          </Link>

          {showAuthActions && !user && (
            <div className="mt-5 flex flex-col gap-3">
              <Link
                to="/auth/login"
                onClick={closeMenu}
                className="rounded-full border border-sky-200 py-3 text-center font-semibold text-sky-700 hover:bg-sky-50"
              >
                Login
              </Link>

              <Link
                to="/auth/register"
                onClick={closeMenu}
                className="rounded-full bg-sky-500 py-3 text-center font-semibold text-white hover:bg-sky-600"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}