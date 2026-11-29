/** Workspace skeleton shown while a route chunk streams in.
 *  Mirrors the overview grid so the layout does not jump when content lands. */
export default function WorkspaceLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading workspace">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-7 w-64" />
          <div className="skeleton h-3 w-44" />
        </div>
        <div className="hidden gap-2 sm:flex">
          <div className="skeleton h-9 w-36" />
          <div className="skeleton h-9 w-28" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="app-card p-5">
            <div className="skeleton h-3 w-20" />
            <div className="skeleton mt-4 h-8 w-32" />
            <div className="skeleton mt-4 h-10 w-full" />
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="app-card p-5 lg:col-span-2">
          <div className="skeleton h-4 w-40" />
          <div className="skeleton mt-2 h-3 w-56" />
          <div className="skeleton mt-6 h-64 w-full" />
        </div>
        <div className="app-card space-y-3 p-5">
          <div className="skeleton h-4 w-32" />
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="skeleton size-6 rounded-full" />
              <div className="skeleton h-3 flex-1" />
              <div className="skeleton h-3 w-10" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
