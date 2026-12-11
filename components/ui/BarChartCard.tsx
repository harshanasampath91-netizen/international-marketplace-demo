import React from "react";

interface BarPoint {
  label: string;
  value: number;
}

export function BarChartCard({
  title,
  subtitle,
  data,
  valuePrefix = "$",
  barColor = "#0f172a",
}: {
  title: string;
  subtitle?: string;
  data: BarPoint[];
  valuePrefix?: string;
  barColor?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex items-baseline justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
      </div>

      <div className="mt-6 flex h-44 items-end gap-3">
        {data.map((point) => {
          const pct = Math.max(6, Math.round((point.value / max) * 100));
          return (
            <div key={point.label} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-[10px] font-semibold text-slate-600">
                {valuePrefix}
                {point.value.toLocaleString()}
              </span>
              <div className="flex h-32 w-full items-end rounded-t-lg bg-slate-100 p-1">
                <div
                  className="w-full rounded-md transition-all duration-500"
                  style={{ height: `${pct}%`, backgroundColor: barColor }}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500">{point.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
