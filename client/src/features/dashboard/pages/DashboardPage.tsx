

export default function DashboardPage() {
  return (
    <section className="space-y-8 bg-background p-6 text-foreground sm:p-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Operations overview
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Here’s what’s happening across your network today.
          </p>
        </div>
        <span className="w-fit rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
          Sample dashboard data
        </span>
      </header>
    </section>
  );
}
