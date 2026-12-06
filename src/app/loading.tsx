export default function GlobalLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="flex flex-col items-center gap-3 p-6 rounded-3xl bg-white/75 backdrop-blur-xl border border-amber-200/60 shadow-lg">
        <div className="w-10 h-10 rounded-full border-4 border-fuchsia-200 border-t-fuchsia-700 animate-spin" />
        <p className="font-serif text-sm font-semibold text-stone-800 tracking-wide">
          DRS TRADERS · Preparing Saree Boutique...
        </p>
      </div>
    </div>
  )
}
