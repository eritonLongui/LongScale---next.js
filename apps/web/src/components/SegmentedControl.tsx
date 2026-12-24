"use client";

export interface SegmentOption<T extends string> {
  id: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-1 rounded-full bg-white p-1 shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
    >
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 ${
              selected
                ? "bg-[#5B21B6] text-white shadow-sm"
                : "text-[#6B7280] hover:bg-[#F4F4F0] hover:text-[#111111]"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
