"use client";

interface Step {
  number: number;
  label: string;
}

const STEPS: Step[] = [
  { number: 1, label: "Berber" },
  { number: 2, label: "Hizmet" },
  { number: 3, label: "Tarih & Saat" },
  { number: 4, label: "Bilgiler" },
];

interface StepIndicatorProps {
  currentStep: number;
}

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between relative">
        {/* Background track */}
        <div className="absolute top-4 left-0 right-0 h-px bg-stone-200 z-0">
          <div
            className="h-full transition-all duration-500 ease-out"
            style={{
              width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%`,
              background: "linear-gradient(90deg, #c2b093, #a8956d)",
            }}
          />
        </div>

        {STEPS.map((step) => {
          const isCompleted = step.number < currentStep;
          const isActive = step.number === currentStep;

          return (
            <div key={step.number} className="relative z-10 flex flex-col items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold border-2 transition-all duration-300 ${
                  isCompleted
                    ? "border-[#c2b093] bg-[#c2b093] text-white shadow-sm"
                    : isActive
                    ? "border-[#c2b093] bg-white text-[#a8956d] shadow-[0_0_0_3px_rgba(194,176,147,0.2)]"
                    : "border-stone-200 bg-white text-stone-300"
                }`}
              >
                {isCompleted ? (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  step.number
                )}
              </div>
              <span
                className={`text-[10px] font-medium uppercase tracking-widest hidden sm:block transition-colors duration-300 ${
                  isActive
                    ? "text-[#a8956d]"
                    : isCompleted
                    ? "text-stone-400"
                    : "text-stone-300"
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
