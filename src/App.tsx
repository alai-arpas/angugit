export default function App() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-xl border border-zinc-800 bg-zinc-900/60 p-8 sm:p-10">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-400">
          Workspace Ready
        </p>
        <h1 className="mt-3 text-4xl sm:text-5xl font-semibold tracking-tight text-white">
          angugit
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-400">
          This repository originally contained only a README file. A Vite, React, TypeScript, and
          Tailwind CSS development server has been configured on port 3000 so you can start
          building right away.
        </p>
        <div className="mt-8 border-t border-zinc-800 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="font-mono text-xs text-zinc-500">ENTRY POINT</div>
            <div className="mt-1 font-mono text-zinc-200">src/App.tsx</div>
          </div>
          <div>
            <div className="font-mono text-xs text-zinc-500">DEV SERVER</div>
            <div className="mt-1 font-mono text-zinc-200">0.0.0.0:3000</div>
          </div>
        </div>
      </div>
    </main>
  );
}
