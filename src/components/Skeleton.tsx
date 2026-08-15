import React from "react";

interface SkeletonProps {
  className?: string;
  children?: React.ReactNode;
}

function SkeletonBase({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-slate-200/70 rounded-lg ${className}`}
      aria-hidden="true"
    />
  );
}

export function SkeletonText({
  lines = 1,
  className = "",
  lastLineWidth = "w-2/3",
}: {
  lines?: number;
  className?: string;
  lastLineWidth?: string;
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => {
        const isLast = i === lines - 1 && lines > 1;
        return (
          <SkeletonBase
            key={i}
            className={`h-3 rounded ${isLast ? lastLineWidth : "w-full"}`}
          />
        );
      })}
    </div>
  );
}

export function SkeletonCircle({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const sizes: Record<string, string> = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-14 h-14",
    xl: "w-20 h-20",
  };
  return <SkeletonBase className={`rounded-full ${sizes[size]} ${className}`} />;
}

export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={`bg-white border border-slate-100 rounded-2xl p-4 animate-pulse ${className}`}
    >
      <div className="flex items-center gap-3 mb-4">
        <SkeletonCircle size="md" />
        <div className="flex-1 space-y-2">
          <SkeletonBase className="h-3 w-1/2 rounded" />
          <SkeletonBase className="h-2 w-1/3 rounded" />
        </div>
      </div>
      <SkeletonText lines={2} />
    </div>
  );
}

export function SkeletonBookingList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between animate-pulse"
        >
          <div className="flex items-center gap-3">
            <SkeletonCircle size="md" />
            <div className="space-y-2">
              <SkeletonBase className="h-3 w-28 rounded" />
              <SkeletonBase className="h-2 w-20 rounded" />
            </div>
          </div>
          <SkeletonBase className="h-8 w-20 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonSubscriptionCard() {
  return (
    <div className="rounded-3xl border border-sky-100 bg-gradient-to-br from-sky-600 to-cyan-500 p-6 animate-pulse">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between mb-6">
        <div className="space-y-2">
          <SkeletonBase className="h-3 w-48 rounded bg-white/20" />
          <SkeletonBase className="h-5 w-64 rounded bg-white/20" />
          <SkeletonBase className="h-3 w-72 rounded bg-white/20" />
        </div>
        <SkeletonBase className="h-7 w-36 rounded-full bg-white/20" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="rounded-2xl border p-4 border-white/20 bg-white/10 space-y-4"
          >
            <div className="space-y-2">
              <SkeletonBase className="h-4 w-20 rounded bg-white/30" />
              <SkeletonBase className="h-3 w-40 rounded bg-white/20" />
            </div>
            <SkeletonBase className="h-8 w-24 rounded bg-white/30" />
            <div className="space-y-2">
              <SkeletonBase className="h-2 w-full rounded bg-white/20" />
              <SkeletonBase className="h-2 w-5/6 rounded bg-white/20" />
              <SkeletonBase className="h-2 w-4/6 rounded bg-white/20" />
            </div>
            <SkeletonBase className="h-9 w-full rounded-xl bg-white/20" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonQuickActions({ count = 4 }: { count?: number }) {
  const cols = count <= 2 ? "grid-cols-2" : count <= 4 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-3";
  return (
    <div className={`grid gap-4 ${cols}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white border border-gray-100 rounded-2xl p-4 animate-pulse space-y-2"
        >
          <SkeletonBase className="w-10 h-10 rounded-xl" />
          <SkeletonBase className="h-3 w-24 rounded" />
          <SkeletonBase className="h-2 w-20 rounded" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonChatMessages({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}
        >
          {i % 2 === 0 && (
            <SkeletonCircle size="sm" className="mr-2 mt-1 shrink-0" />
          )}
          <div
            className={`max-w-[70%] rounded-2xl px-4 py-3 animate-pulse ${
              i % 2 === 0 ? "bg-white border border-gray-100" : "bg-sky-500/60"
            }`}
          >
            <SkeletonText
              lines={i % 3 === 0 ? 2 : 1}
              className={i % 2 === 0 ? "" : "[&>div]:bg-sky-300/50"}
              lastLineWidth={i % 3 === 0 ? "w-3/5" : "w-full"}
            />
            <SkeletonBase
              className={`h-2 w-12 rounded mt-2 ${
                i % 2 === 0 ? "bg-gray-200" : "bg-sky-300/50"
              }`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonProfessionalCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={`bg-white border border-slate-100 rounded-2xl p-4 animate-pulse ${className}`}
    >
      <div className="flex items-start gap-3">
        <SkeletonCircle size="lg" />
        <div className="flex-1 space-y-2">
          <SkeletonBase className="h-4 w-32 rounded" />
          <SkeletonBase className="h-2 w-24 rounded" />
          <SkeletonBase className="h-2 w-36 rounded" />
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <SkeletonBase className="h-6 w-16 rounded-full" />
        <SkeletonBase className="h-6 w-20 rounded-full" />
      </div>
      <SkeletonBase className="h-9 w-full rounded-xl mt-4" />
    </div>
  );
}

export function SkeletonHero({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse ${className}`}>
      <div className="space-y-4 mb-8">
        <SkeletonBase className="h-10 w-4/5 md:w-2/3 rounded-xl" />
        <SkeletonText lines={2} className="w-full md:w-3/4" />
        <div className="flex flex-wrap gap-3 pt-2">
          <SkeletonBase className="h-12 w-40 rounded-full" />
          <SkeletonBase className="h-12 w-32 rounded-full" />
        </div>
      </div>
    </div>
  );
}

const Skeleton = {
  Base: SkeletonBase,
  Text: SkeletonText,
  Circle: SkeletonCircle,
  Card: SkeletonCard,
  BookingList: SkeletonBookingList,
  Subscription: SkeletonSubscriptionCard,
  QuickActions: SkeletonQuickActions,
  ChatMessages: SkeletonChatMessages,
  Professional: SkeletonProfessionalCard,
  Hero: SkeletonHero,
};

export default Skeleton;
