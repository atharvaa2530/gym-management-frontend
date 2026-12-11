import { memo } from 'react';
import { ArrowDown } from 'lucide-react';
import { HERO_ZONES } from '../data/zones';

const ZoneDepthCard = memo(function ZoneDepthCard({
  zone,
  index,
  isActive,
  showScrollHint = false,
  onSelectZone,
}) {
  const focusTabIndex = isActive ? undefined : -1;

  return (
    <div className="flex h-full w-full flex-col gap-3 rounded-[2rem] border border-[#D4FF3F]/30 bg-[#141612] p-4 text-[#F4F1E8]">
      {/* Zone Preview Image */}
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[1.45rem]">
        <img
          src={zone.image}
          alt={zone.name}
          draggable={false}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F0D] via-[#0E0F0D]/25 to-[#0E0F0D]/55" />

        {index === 0 && showScrollHint && (
          <div className="absolute right-3.5 top-3.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D4FF3F]/50 bg-[#0E0F0D]/90 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
              <ArrowDown className="h-3 w-3 animate-bounce" aria-hidden="true" />
              <span>Scroll</span>
            </span>
          </div>
        )}

        {/* Bottom Caption inside Image */}
        <div className="absolute bottom-4 left-4 right-4">
          <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
            {zone.tag}
          </p>
          <p className="mt-0.5 font-display text-4xl uppercase tracking-wide text-[#F4F1E8]">
            {zone.name}
          </p>
          <p className="mt-1 text-sm text-[#F4F1E8]/85">{zone.subtitle}</p>
        </div>
      </div>

      {/* 4-Tab Row (PT 01 to PT 04) */}
      <div className="grid shrink-0 grid-cols-4 gap-2" role="tablist" aria-label="Zone selector">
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
              className={`rounded-xl border px-2.5 py-2.5 text-left font-mono text-[11px] uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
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
    </div>
  );
});

export default ZoneDepthCard;
