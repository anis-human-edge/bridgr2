export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg-base px-4">
      <div className="mb-8">
        <h1 className="font-serif text-4xl font-bold text-text-primary">
          Bridgr
        </h1>
      </div>
      <div className="w-full max-w-md rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-card p-8">
        {children}
      </div>
    </div>
  );
}
