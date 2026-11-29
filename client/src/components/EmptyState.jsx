import { Inbox, AlertTriangle } from "lucide-react";

// variant="empty" | "error"
export default function EmptyState({
  variant = "empty",
  title,
  message,
  actionLabel,
  onAction,
}) {
  const isError = variant === "error";

  return (
    <div className="card flex flex-col items-center text-center py-14 px-6">
      <span
        className={`h-12 w-12 rounded-full flex items-center justify-center ${
          isError
            ? "bg-red-50 dark:bg-red-950/30 text-red-500"
            : "bg-primary-50 dark:bg-primary-900/30 text-primary-500"
        }`}
      >
        {isError ? <AlertTriangle size={20} /> : <Inbox size={20} />}
      </span>
      <h3 className="mt-4 font-display font-semibold text-base">
        {title || (isError ? "Something went wrong." : "Nothing here yet.")}
      </h3>
      {message && (
        <p className="mt-1.5 text-sm text-ink-muted dark:text-ink-muted-dark max-w-sm">
          {message}
        </p>
      )}
      {onAction && (
        <button onClick={onAction} className={isError ? "btn-secondary mt-5" : "btn-primary mt-5"}>
          {actionLabel || (isError ? "Try again" : "Explore")}
        </button>
      )}
    </div>
  );
}