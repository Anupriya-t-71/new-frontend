import { onboardingSteps, type OnboardingStepKey } from "@/features/onboarding/onboardingData";

interface Props {
  activeStepIndex: number;
  vehicleCount: number;
  onStepChange: (step: OnboardingStepKey) => void;
  isCompleted?: boolean;
}

export default function OnboardingProgressSidebar({
  activeStepIndex,
  vehicleCount,
  onStepChange,
  isCompleted = false,
}: Props) {
  return (
    <aside className="space-y-6 lg:col-span-4 lg:sticky lg:top-8">
      <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-500">
            Setup progress
          </span>
          <span className="rounded bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-600">
            Step {activeStepIndex + 1} of 3
          </span>
        </div>
        <p className="mb-6 font-mono text-[11px] text-slate-400">
          Step {activeStepIndex + 1} of 3 · {onboardingSteps[activeStepIndex].title}
        </p>
        <div className="relative">
          <div className="absolute bottom-3 left-[11px] top-3 z-0 w-[2px] bg-slate-200" />
          <ul className="relative z-10 space-y-6">
            {onboardingSteps.map((step, index) => {
              const isCurrent = !isCompleted && index === activeStepIndex;
              const isComplete = isCompleted || index < activeStepIndex;
              const description =
                index === 1 && isComplete
                  ? `${vehicleCount} vehicles configured`
                  : isComplete
                    ? step.completedDescription
                    : step.description;
              return (
                <li
                  key={step.key}
                  className="flex cursor-pointer gap-3"
                  onClick={() => onStepChange(step.key)}
                >
                  <div
                    className={`z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-4 ring-white shadow-xs ${isCurrent ? "bg-blue-600 text-white" : isComplete ? "bg-emerald-600 text-white" : "border border-slate-300 bg-slate-100 text-slate-600"}`}
                  >
                    {isComplete ? "✓" : index + 1}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{step.title}</h4>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-400">{description}</p>
                    {isCurrent && (
                      <span className="mt-2 inline-flex items-center gap-1 rounded border border-blue-100 bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-600">
                        ➔ CURRENT STEP
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="mt-8 border-t border-slate-100 pt-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold uppercase text-slate-500">
              Readiness
            </span>
            <span className="font-mono text-xs font-bold text-blue-600">
              {onboardingSteps[activeStepIndex].progress}% complete
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${onboardingSteps[activeStepIndex].progress}%` }}
            />
          </div>
        </div>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <p className="mb-1 text-xs font-bold text-slate-800">Need help? Contact</p>
        <a
          href="mailto:onboard@routeiq.com"
          className="text-[11px] font-medium text-blue-600 underline"
        >
          onboard@routeiq.com
        </a>
      </div>
    </aside>
  );
}
