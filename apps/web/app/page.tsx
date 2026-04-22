export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-6">
      <h1 className="font-serif text-5xl font-bold tracking-tight text-text-primary">
        Bridgr
      </h1>
      <p className="max-w-md text-center text-lg text-text-secondary">
        The product launch trustpad. AI-native market intelligence meets
        real-time creator feedback.
      </p>
      <div className="flex gap-4">
        <button className="rounded-[var(--form-radius)] bg-brand-red px-6 py-3 text-sm font-semibold text-text-primary transition-opacity hover:opacity-90">
          Launch my product
        </button>
        <button className="rounded-[var(--form-radius)] bg-creator-green px-6 py-3 text-sm font-semibold text-text-primary transition-opacity hover:opacity-90">
          Find products to promote
        </button>
      </div>
      <div className="mt-8 flex gap-6 text-xs text-text-muted">
        <span className="font-mono">Brand red</span>
        <span className="font-mono text-amber-gold">Amber gold</span>
        <span className="font-mono text-ai-purple">AI purple</span>
        <span className="font-mono text-success-green">Success green</span>
        <span className="font-mono text-manager-amber">Manager amber</span>
      </div>
    </div>
  );
}
