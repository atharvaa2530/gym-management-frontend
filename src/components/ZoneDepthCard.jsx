import { memo, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowDown,
  ArrowUpRight,
  Dumbbell,
  Maximize2,
  Radio,
  Sparkles,
  Users,
} from 'lucide-react';
import { HERO_ZONES } from '../data/zones';

function LiveClockText() {
  const [clockStr, setClockStr] = useState(() => new Date().toTimeString().slice(0, 8));

  useEffect(() => {
    const id = setInterval(() => {
      setClockStr(new Date().toTimeString().slice(0, 8));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return <>LIVE FLOOR // {clockStr}</>;
}

const ZoneDepthCard = memo(function ZoneDepthCard({
  zone,
  index,
  isActive,
  totalOnFloor,
  showScrollHint = false,
  onSelectZone,
  onOpenRadar,
}) {
  const focusTabIndex = isActive ? undefined : -1;

  return (
    <div className="flex h-full w-full flex-col justify-between rounded-[2rem] border border-[#D4FF3F]/30 bg-[#141612] p-4 text-[#F4F1E8]">
      {/* Zone Preview Image */}
      <div className="relative h-[220px] shrink-0 overflow-hidden rounded-[1.45rem]">
        <img
          src={zone.image}
          alt={zone.name}
          draggable={false}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F0D] via-[#0E0F0D]/25 to-[#0E0F0D]/60" />

        {/* Top Header Pills */}
        <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            tabIndex={focusTabIndex}
            onClick={(e) => {
              e.stopPropagation();
              onOpenRadar?.();
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[#F4F1E8]/25 bg-[#0E0F0D]/90 px-3.5 py-1.5 transition-colors hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            title="Open 6-Zone Live Floor Radar"
          >
            <Radio className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#F4F1E8]">
              <LiveClockText />
            </span>
            <Maximize2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2">
            {index === 0 && showScrollHint && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#D4FF3F]/50 bg-[#0E0F0D]/90 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                <ArrowDown className="h-3 w-3 animate-bounce" aria-hidden="true" />
                <span>Scroll</span>
              </span>
            )}

            <button
              type="button"
              tabIndex={focusTabIndex}
              onClick={(e) => {
                e.stopPropagation();
                onOpenRadar?.();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase text-[var(--accent-ink)] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-[#F4F1E8]"
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{totalOnFloor} / 42 ON DECK</span>
            </button>
          </div>
        </div>

        {/* Bottom Caption inside Image */}
        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
              {zone.tag}
            </p>
            <p className="font-display text-3xl uppercase tracking-wide text-[#F4F1E8]">
              {zone.name}
            </p>
            <p className="truncate text-sm text-[#F4F1E8]/85">{zone.subtitle}</p>
          </div>
          <Link
            to={zone.route}
            tabIndex={focusTabIndex}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F4F1E8]/30 bg-[#0E0F0D]/90 text-[#F4F1E8] transition-transform hover:scale-110 hover:border-[var(--accent)] hover:text-[var(--accent)]"
            aria-label={zone.ctaLabel}
          >
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 4-Tab Row (PT 01 to PT 04) */}
      <div className="grid grid-cols-4 gap-2" role="tablist" aria-label="Zone selector">
        {HERO_ZONES.map((tabZone, tabIdx) => {
          const selected = index === tabIdx;
          return (
            <button
              key={tabZone.id}
              type="button"
              role="tab"
              tabIndex={focusTabIndex}
              aria-selected={selected}
              onClick={(e) => {
                e.stopPropagation();
                onSelectZone?.(tabIdx);
              }}
              className={`rounded-xl border px-2.5 py-2 text-left font-mono text-[11px] uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                selected
                  ? 'border-[var(--accent)] bg-[var(--accent)]/15 font-bold text-[var(--accent)]'
                  : 'border-[#F4F1E8]/15 bg-[#0E0F0D]/80 text-[#B7B3A6] hover:border-[#F4F1E8]/35 hover:text-[#F4F1E8]'
              }`}
            >
              <span className="block text-[10px] opacity-75">{tabZone.ptLabel}</span>
              <span className="block truncate">{tabZone.shortName}</span>
            </button>
          );
        })}
      </div>

      {/* 3 Progress-Bar Stats */}
      <div className="space-y-1.5 rounded-2xl border border-[#F4F1E8]/12 bg-[#0E0F0D]/90 p-2.5">
        {zone.stats.map((stat) => {
          const pct = Math.min(100, Math.max(0, Math.round((stat.value / stat.max) * 100)));
          return (
            <div key={stat.label} className="rounded-xl bg-[#F4F1E8]/[0.03] px-3 py-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-mono text-[12px] text-[#F4F1E8]">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: stat.colour }}
                  />
                  {stat.label}
                </span>
                <span className="font-mono text-[12px] text-[#B7B3A6]">
                  {stat.displayValue}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F4F1E8]/10">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${pct}%`, backgroundColor: stat.colour }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Zone Lead + Point 0X/04 Footer */}
      <div className="grid grid-cols-2 gap-2.5">
        <Link
          to={`/trainers/${zone.zoneLead.id}`}
          tabIndex={focusTabIndex}
          onClick={(e) => e.stopPropagation()}
          className="flex h-full items-center gap-3 rounded-2xl border border-[#F4F1E8]/15 bg-[#0E0F0D]/90 p-3 transition-colors hover:border-[var(--accent)]"
        >
          <img
            src={zone.zoneLead.avatar}
            alt={zone.zoneLead.name}
            draggable={false}
            className="h-11 w-11 shrink-0 rounded-xl object-cover"
          />
          <div className="min-w-0">
            <p className="flex items-center gap-1 font-mono text-[11px] uppercase text-[var(--accent)]">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Zone Lead</span>
            </p>
            <p className="truncate text-sm font-semibold text-[#F4F1E8]">
              {zone.zoneLead.name}
            </p>
            <p className="truncate text-xs text-[#B7B3A6]">{zone.zoneLead.role}</p>
          </div>
        </Link>

        <Link
          to={zone.route}
          tabIndex={focusTabIndex}
          onClick={(e) => e.stopPropagation()}
          className="flex h-full flex-col justify-between rounded-2xl border border-[var(--accent)]/35 bg-[var(--accent)]/10 p-3 transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)]/20"
        >
          <p className="flex items-center justify-between font-mono text-[11px] uppercase text-[var(--accent)]">
            <span className="inline-flex items-center gap-1">
              {index === 2 ? (
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Point 0{index + 1} / 04
            </span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </p>
          <p className="truncate font-display text-xl uppercase leading-tight text-[#F4F1E8]">
            {zone.ctaLabel}
          </p>
          <p className="truncate text-xs text-[#B7B3A6]">{zone.zoneLine}</p>
        </Link>
      </div>
    </div>
  );
});

export default ZoneDepthCard;
