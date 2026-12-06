import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '@/lib/auth';
import { useApi } from '@/hooks/useApi';
import {
  getPlanDisplayPrice,
  SUBSCRIPTION_PLANS,
  type SubscriptionPlan,
} from '@/lib/feeArrangement';
import type { Booking } from '@/types';
import Skeleton, {
  SkeletonBookingList,
  SkeletonQuickActions,
  SkeletonSubscriptionCard,
} from '@/components/Skeleton';

const ROLE_COLORS: Record<string, string> = {
  PATIENT: 'bg-blue-100 text-blue-700',
  DOCTOR: 'bg-green-100 text-green-700',
  PHARMACIST: 'bg-purple-100 text-purple-700',
  NURSE: 'bg-pink-100 text-pink-700',
  LAB_SCIENTIST: 'bg-amber-100 text-amber-700',
  ADMIN: 'bg-gray-100 text-gray-700',
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { get } = useApi();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [subscriptionMessage, setSubscriptionMessage] = useState('');
  const [greeting, setGreeting] = useState('Good day');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) setGreeting('Good morning');
    else if (hour >= 12 && hour < 17) setGreeting('Good afternoon');
    else if (hour >= 17 && hour < 21) setGreeting('Good evening');
    else setGreeting('Good night');
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('medcon-subscription');
    if (stored) setActivePlanId(stored);
  }, []);

  useEffect(() => {
    get<Booking[]>('/api/booking')
      .then((data) => {
        setBookings(Array.isArray(data) ? data : []);
        setLoadingBookings(false);
      })
      .catch(() => setLoadingBookings(false));
  }, [get]);

  const handleSubscribe = (plan: SubscriptionPlan) => {
    localStorage.setItem('medcon-subscription', plan.id);
    setActivePlanId(plan.id);
    setSubscriptionMessage(
      `You are now subscribed to ${plan.name} for ${getPlanDisplayPrice(plan)}.`,
    );
    toast.success(`Subscribed to ${plan.name}.`);
  };

  const handleLogout = async () => {
    await logout();
    toast.success('You have been signed out.');
    navigate('/auth/login');
  };

  if (!user) return null;
  const isPatient = user.role === 'PATIENT';
  const isPro = !isPatient;
  const pendingBookings = bookings.filter((b) => b.status === 'PENDING');
  const activeBookings = bookings.filter((b) => b.status === 'ACCEPTED');

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-sky-500 flex items-center justify-center">
              <svg
                className="w-4 h-4 text-white"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
              </svg>
            </div>
            <span className="font-bold text-gray-900">MedConnect</span>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-medium px-2.5 py-1 rounded-full ${ROLE_COLORS[user.role] || 'bg-gray-100 text-gray-700'}`}
            >
              {user.role.replace('_', ' ')}
            </span>
            <span className="text-sm text-gray-600">{user.name}</span>
            <button
              onClick={handleLogout}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            {greeting}, {user.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {isPatient
              ? 'How can we help you today?'
              : 'You have patients waiting for your expertise.'}
          </p>
        </div>

        {/* Subscription Skeleton or Real */}
        {loadingBookings ? (
          <div className="mb-8">
            <SkeletonSubscriptionCard />
          </div>
        ) : (
          <div className="mb-8 rounded-3xl border border-sky-100 bg-gradient-to-br from-sky-600 to-cyan-500 p-6 text-white shadow-sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-sm font-medium text-sky-100">
                  Subscribe to use the platform
                </p>
                <h2 className="text-xl font-semibold">
                  Choose a monthly or yearly plan
                </h2>
                <p className="text-sm text-sky-100 mt-1">
                  Unlock full access for consultations, chats, and emergency
                  support.
                </p>
              </div>
              <div className="rounded-full bg-white/15 px-3 py-1 text-sm font-medium">
                {activePlanId ? 'Active subscription' : 'No active plan yet'}
              </div>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {SUBSCRIPTION_PLANS.map((plan) => {
                const isActive = activePlanId === plan.id;
                return (
                  <div
                    key={plan.id}
                    className={`rounded-2xl border p-4 ${isActive ? 'border-white bg-white/20' : 'border-white/20 bg-white/10'}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{plan.name}</h3>
                        <p className="text-sm text-sky-100 mt-1">
                          {plan.description}
                        </p>
                      </div>
                      {plan.highlight && (
                        <span className="rounded-full bg-amber-400 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-sky-950">
                          Best value
                        </span>
                      )}
                    </div>
                    <div className="mt-4 flex items-end gap-1">
                      <span className="text-3xl font-semibold">
                        {getPlanDisplayPrice(plan)}
                      </span>
                    </div>
                    <ul className="mt-4 space-y-2 text-sm text-sky-50">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <span>✓</span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      onClick={() => handleSubscribe(plan)}
                      className={`mt-5 w-full rounded-xl px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-white text-sky-700' : 'bg-sky-950/20 text-white hover:bg-sky-950/30'}`}
                    >
                      {isActive ? 'Selected' : 'Subscribe'}
                    </button>
                  </div>
                );
              })}
            </div>
            {subscriptionMessage && (
              <p className="mt-4 text-sm text-sky-50">{subscriptionMessage}</p>
            )}
          </div>
        )}

        {/* Quick Actions */}
        {loadingBookings ? (
          <div className="mb-8">
            <SkeletonQuickActions count={isPatient ? 4 : 2} />
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {isPatient && (
              <>
                <Link
                  to="/booking"
                  className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-sm transition-shadow flex flex-col gap-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center text-xl">
                    🔍
                  </div>
                  <span className="text-sm font-semibold text-gray-800">
                    Find a Doctor
                  </span>
                  <span className="text-xs text-gray-400">Consultation</span>
                </Link>
                <Link
                  to="/booking?type=HOME_VISIT"
                  className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-sm transition-shadow flex flex-col gap-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center text-xl">
                    🏠
                  </div>
                  <span className="text-sm font-semibold text-gray-800">
                    Home Visit
                  </span>
                  <span className="text-xs text-gray-400">Nurse / Doctor</span>
                </Link>
                <Link
                  to="/booking?type=SAMPLE_COLLECTION"
                  className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-sm transition-shadow flex flex-col gap-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-xl">
                    🔬
                  </div>
                  <span className="text-sm font-semibold text-gray-800">
                    Lab Sample
                  </span>
                  <span className="text-xs text-gray-400">Lab Scientist</span>
                </Link>
                <Link
                  to="/ambulance"
                  className="bg-white border border-red-100 rounded-2xl p-4 hover:shadow-sm transition-shadow flex flex-col gap-2 pulse-btn"
                >
                  <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-xl">
                    🚑
                  </div>
                  <span className="text-sm font-semibold text-red-600">
                    Emergency
                  </span>
                  <span className="text-xs text-red-400">Ambulance</span>
                </Link>
                <Link
                  to="/vitals"
                  className="bg-white border border-emerald-100 rounded-2xl p-4 hover:shadow-sm transition-shadow flex flex-col gap-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-xl">
                    ❤️
                  </div>
                  <span className="text-sm font-semibold text-emerald-600">
                    My Vitals
                  </span>
                  <span className="text-xs text-emerald-400">
                    Record & track
                  </span>
                </Link>
                <Link
                  to="/medical-records"
                  className="bg-white border border-indigo-100 rounded-2xl p-4 hover:shadow-sm transition-shadow flex flex-col gap-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-xl">
                    📋
                  </div>
                  <span className="text-sm font-semibold text-indigo-600">
                    My Records
                  </span>
                  <span className="text-xs text-indigo-400">
                    Notes & reports
                  </span>
                </Link>
                <Link
                  to="/lab-orders"
                  className="bg-white border border-amber-100 rounded-2xl p-4 hover:shadow-sm transition-shadow flex flex-col gap-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-xl">
                    🧪
                  </div>
                  <span className="text-sm font-semibold text-amber-600">
                    Lab Results
                  </span>
                  <span className="text-xs text-amber-400">
                    View test results
                  </span>
                </Link>
                <Link
                  to="/prescriptions"
                  className="bg-white border border-purple-100 rounded-2xl p-4 hover:shadow-sm transition-shadow flex flex-col gap-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-xl">
                    💊
                  </div>
                  <span className="text-sm font-semibold text-purple-600">
                    Prescriptions
                  </span>
                  <span className="text-xs text-purple-400">
                    Track medications
                  </span>
                </Link>
              </>
            )}
            {isPro && (
              <>
                <div className="bg-white border border-gray-100 rounded-2xl p-4 flex flex-col gap-2">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-2xl font-bold text-amber-600">
                    {pendingBookings.length}
                  </div>
                  <span className="text-sm font-semibold text-gray-800">
                    New Requests
                  </span>
                  <span className="text-xs text-gray-400">
                    Awaiting response
                  </span>
                </div>
                <div className="bg-white border border-gray-100 rounded-2xl p-4 flex flex-col gap-2">
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center text-2xl font-bold text-green-600">
                    {activeBookings.length}
                  </div>
                  <span className="text-sm font-semibold text-gray-800">
                    Active Chats
                  </span>
                  <span className="text-xs text-gray-400">
                    Ongoing sessions
                  </span>
                </div>
                <Link
                  to="/vitals"
                  className="bg-white border border-emerald-100 rounded-2xl p-4 hover:shadow-sm transition-shadow flex flex-col gap-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-xl">
                    ❤️
                  </div>
                  <span className="text-sm font-semibold text-emerald-600">
                    Patient Vitals
                  </span>
                  <span className="text-xs text-emerald-400">
                    Record & monitor
                  </span>
                </Link>
                <Link
                  to="/medical-records"
                  className="bg-white border border-indigo-100 rounded-2xl p-4 hover:shadow-sm transition-shadow flex flex-col gap-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-xl">
                    📋
                  </div>
                  <span className="text-sm font-semibold text-indigo-600">
                    Medical Records
                  </span>
                  <span className="text-xs text-indigo-400">
                    Notes & reports
                  </span>
                </Link>
                {(user.role === 'DOCTOR' ||
                  user.role === 'LAB_SCIENTIST' ||
                  user.role === 'ADMIN') && (
                  <Link
                    to="/lab-orders"
                    className="bg-white border border-amber-100 rounded-2xl p-4 hover:shadow-sm transition-shadow flex flex-col gap-2"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-xl">
                      🧪
                    </div>
                    <span className="text-sm font-semibold text-amber-600">
                      Lab Orders
                    </span>
                    <span className="text-xs text-amber-400">
                      {user.role === 'LAB_SCIENTIST'
                        ? 'Process test requests'
                        : 'Order & track tests'}
                    </span>
                  </Link>
                )}
                {(user.role === 'DOCTOR' ||
                  user.role === 'PHARMACIST' ||
                  user.role === 'ADMIN') && (
                  <Link
                    to="/prescriptions"
                    className="bg-white border border-purple-100 rounded-2xl p-4 hover:shadow-sm transition-shadow flex flex-col gap-2"
                  >
                    <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-xl">
                      💊
                    </div>
                    <span className="text-sm font-semibold text-purple-600">
                      Prescriptions
                    </span>
                    <span className="text-xs text-purple-400">
                      {user.role === 'PHARMACIST'
                        ? 'Fill & dispense'
                        : 'Issue & track'}
                    </span>
                  </Link>
                )}
              </>
            )}
          </div>
        )}

        {/* Bookings list */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {isPatient ? 'My appointments' : 'Patient requests'}
          </h2>
          {loadingBookings ? (
            <SkeletonBookingList count={3} />
          ) : bookings.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-gray-500 text-sm">
                {isPatient
                  ? 'No appointments yet. Start by finding a professional.'
                  : 'No patient requests yet.'}
              </p>
              {isPatient && (
                <Link
                  to="/booking"
                  className="mt-4 inline-block text-sm text-sky-600 font-medium hover:underline"
                >
                  Find a professional →
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 font-semibold text-sm">
                      {isPatient
                        ? b.professional?.name?.[0]
                        : b.patient?.name?.[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {isPatient ? b.professional?.name : b.patient?.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {b.type.replace('_', ' ')} · {b.status}
                      </p>
                    </div>
                  </div>
                  {b.room && (
                    <Link
                      to={`/chat/${b.room.id}`}
                      className="text-xs bg-sky-500 text-white px-3 py-1.5 rounded-lg hover:bg-sky-600 transition-colors font-medium"
                    >
                      Open chat
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
