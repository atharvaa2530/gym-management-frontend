import { useMemo, useState } from 'react';
import { Dumbbell } from 'lucide-react';

const PLATES = [
  { weight: 25, color: '#EF4444', height: 'h-28', label: '25' },
  { weight: 20, color: '#3B82F6', height: 'h-26', label: '20' },
  { weight: 15, color: '#EAB308', height: 'h-22', label: '15' },
  { weight: 10, color: '#22C55E', height: 'h-18', label: '10' },
  { weight: 5, color: '#F4F1E8', height: 'h-14', label: '5' },
  { weight: 2.5, color: '#A6A296', height: 'h-11', label: '2.5' },
  { weight: 1.25, color: '#52525B', height: 'h-9', label: '1.25' },
];

export default function BarbellPlateLoader() {
  const [targetKg, setTargetKg] = useState(140);
  const barWeight = 20;

  const perSidePlates = useMemo(() => {
    let remaining = Math.max(0, (Number(targetKg) - barWeight) / 2);
    const result = [];
    for (const plate of PLATES) {
      while (remaining >= plate.weight - 0.001) {
        result.push(plate);
        remaining -= plate.weight;
      }
    }
    return result;
  }, [targetKg]);

  const actualLoaded =
    barWeight + perSidePlates.reduce((sum, p) => sum + p.weight, 0) * 2;

  return (
    <section className="mt-10 rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] p-6 sm:p-10">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
            <Dumbbell className="h-4 w-4" aria-hidden="true" />
            <span>Barbell Lab // Calibrated Kilogram Loader</span>
          </span>
          <h2 className="mt-2 font-display text-4xl uppercase tracking-wide">
            PLATE LOADER &amp; % CALCULATOR
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Dial in your target barbell weight (20kg Olympic bar) to preview the exact plates
            per sleeve and working set percentages.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="number"
            min="20"
            max="350"
            step="2.5"
            value={targetKg}
            onChange={(e) => setTargetKg(Number(e.target.value))}
            aria-label="Target barbell weight in kilograms"
            className="w-28 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 font-display text-3xl text-[var(--accent)]"
          />
          <span className="font-mono text-xs uppercase text-[var(--ink-muted)]">KG</span>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="mt-5 flex flex-wrap gap-2">
        {[60, 100, 120, 140, 180, 220].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setTargetKg(preset)}
            className={`rounded-full border px-3.5 py-1.5 font-mono text-xs ${
              targetKg === preset
                ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]'
            }`}
          >
            {preset} kg
          </button>
        ))}
      </div>

      {/* Visual Barbell Sleeve */}
      <div className="mt-8 flex flex-col items-center justify-center overflow-x-auto rounded-3xl border border-[var(--border)] bg-[var(--bg)] px-6 py-10">
        <div className="flex items-center justify-center">
          {/* Left sleeve plates (mirrored) */}
          <div className="flex flex-row-reverse items-center gap-1">
            {perSidePlates.map((p, idx) => (
              <div
                key={`l-${idx}`}
                className={`flex w-5 items-center justify-center rounded-sm border border-black/40 font-mono text-[9px] font-bold text-[#0E0F0D] ${p.height}`}
                style={{ backgroundColor: p.color }}
                title={`${p.weight} kg`}
              >
                <span className="-rotate-90">{p.label}</span>
              </div>
            ))}
          </div>

          {/* Collar & Shaft */}
          <div className="mx-1 h-8 w-3 rounded-sm bg-zinc-400" />
          <div className="h-3 w-36 bg-gradient-to-b from-zinc-300 to-zinc-500 sm:w-56" />
          <div className="mx-1 h-8 w-3 rounded-sm bg-zinc-400" />

          {/* Right sleeve plates */}
          <div className="flex items-center gap-1">
            {perSidePlates.map((p, idx) => (
              <div
                key={`r-${idx}`}
                className={`flex w-5 items-center justify-center rounded-sm border border-black/40 font-mono text-[9px] font-bold text-[#0E0F0D] ${p.height}`}
                style={{ backgroundColor: p.color }}
                title={`${p.weight} kg`}
              >
                <span className="-rotate-90">{p.label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-6 font-mono text-xs uppercase text-[var(--ink-muted)]">
          Loaded Total: <strong className="text-[var(--accent)]">{actualLoaded} kg</strong> •
          Per Side:{' '}
          <strong className="text-[var(--ink)]">
            {perSidePlates.length > 0
              ? perSidePlates.map((p) => `${p.weight}kg`).join(' + ')
              : 'Empty 20kg Bar'}
          </strong>
        </p>
      </div>

      {/* Working Set Percentages */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { pct: 70, label: '70% // Volume (8–10 reps)' },
          { pct: 80, label: '80% // Strength (5 reps)' },
          { pct: 85, label: '85% // Heavy (3 reps)' },
          { pct: 92.5, label: '92.5% // Peaking (1–2 reps)' },
        ].map((zone) => (
          <div
            key={zone.pct}
            className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4"
          >
            <p className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
              {zone.label}
            </p>
            <p className="mt-1 font-display text-3xl text-[var(--ink)]">
              {Math.round((actualLoaded * (zone.pct / 100)) / 2.5) * 2.5} kg
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
