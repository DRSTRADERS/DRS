export default function SareesLoading() {
  return (
    <div className="min-h-screen">
      <div className="h-20 bg-[#12021c] border-b border-amber-400/25" />
      <div className="relative w-full h-[220px] sm:h-[320px] bg-gradient-to-r from-[#1a0526] via-[#2d0940] to-[#1a0526] animate-pulse" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-2 mb-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-9 w-28 rounded-full bg-white/70 border border-amber-200/50 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="rounded-2xl bg-white/75 backdrop-blur-md border border-amber-200/50 overflow-hidden shadow-sm"
            >
              <div className="aspect-[9/16] bg-purple-100/40 animate-pulse" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-stone-200/70 rounded w-3/4 animate-pulse" />
                <div className="h-3 bg-stone-200/50 rounded w-1/2 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
