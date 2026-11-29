export default function LoadingSkeleton({ count = 6 }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card overflow-hidden animate-pulse">
          <div className="h-40 bg-black/5 dark:bg-white/5" />
          <div className="p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-black/5 dark:bg-white/5" />
              <div className="h-3 w-24 rounded bg-black/5 dark:bg-white/5" />
            </div>
            <div className="h-4 w-4/5 rounded bg-black/5 dark:bg-white/5" />
            <div className="h-3 w-full rounded bg-black/5 dark:bg-white/5" />
            <div className="h-3 w-2/3 rounded bg-black/5 dark:bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  );
}