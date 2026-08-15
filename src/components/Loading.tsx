interface LoadingProps {
  size?: "sm" | "md" | "lg";
  label?: string;
  fullScreen?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<string, string> = {
  sm: "w-5 h-5 border-2",
  md: "w-8 h-8 border-2",
  lg: "w-12 h-12 border-3",
};

export default function Loading({
  size = "md",
  label,
  fullScreen = false,
  className = "",
}: LoadingProps) {
  const content = (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? "min-h-screen" : "py-12"
      } ${className}`}
    >
      <div
        className={`${SIZE_CLASSES[size]} animate-spin rounded-full border-sky-500 border-t-transparent`}
      />
      {label && (
        <p className="text-sm text-slate-500 animate-pulse">{label}</p>
      )}
    </div>
  );
  return content;
}
