"use client"

export default function Error({ reset }) {
  return (
    <main className="wrap flex min-h-dvh flex-col items-start justify-center py-20">
      <h1 className="sign text-6xl md:text-8xl">This page did not load</h1>
      <p className="mt-4 text-lg">The problem is on our side. Your bag is safe.</p>
      <div className="mt-7 flex gap-3">
        <button type="button" onClick={reset} className="btn-ink">Try again</button>
        <a href="/" className="btn-line">Go home</a>
      </div>
    </main>
  )
}
