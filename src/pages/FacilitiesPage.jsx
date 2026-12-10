import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2, Wrench, X } from 'lucide-react';
import ArcList from '../components/ArcList';
import { EmptyState, LoadingState } from '../components/StateFeedback';
import { useForgeData } from '../context/ForgeContext';
import { FLOOR_GALLERY_ZONES } from '../data';
import { ROUTES } from '../utils/routes';

gsap.registerPlugin(ScrollTrigger);

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

export default function FacilitiesPage() {
  const { equipment, apiLoading, refreshClubData } = useForgeData();
  const [activeZoneIdx, setActiveZoneIdx] = useState(0);
  const [scrollDirection, setScrollDirection] = useState(1);
  const [typeFilter, setTypeFilter] = useState('All');
  const [lightboxItem, setLightboxItem] = useState(null);

  const arcSectionRef = useRef(null);
  const arcRef = useRef(null);
  const stRef = useRef(null);
  const scrollTweenRef = useRef(null);
  const activeIdxRef = useRef(0);

  const types = ['All', ...Array.from(new Set(equipment.map((e) => e.type)))];

  const zoneItems = useMemo(() => {
    const workingTotal = equipment.filter((e) => e.status === 'working').length;
    return FLOOR_GALLERY_ZONES.map((zone) => {
      const keywords = zone.name
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 3);
      const matched = equipment.filter((item) => {
        const hay = `${item.floor_area || ''} ${item.type || ''}`.toLowerCase();
        return keywords.some((kw) => hay.includes(kw));
      });
      const workingMatched = matched.filter((e) => e.status === 'working').length;
      const stationSummary = matched.length
        ? `${workingMatched}/${matched.length} Zone Stations Online`
        : equipment.length
          ? `${workingTotal}/${equipment.length} Club Stations Online`
          : '';
      return { ...zone, stationSummary };
    });
  }, [equipment]);

  const zoneCount = zoneItems.length;

  useEffect(() => {
    const section = arcSectionRef.current;
    if (!section || zoneCount < 2 || typeof window === 'undefined') return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const syncFromTrigger = (self) => {
        const p = clamp(self.progress, 0, 1);
        const floatPos = p * (zoneCount - 1);
        arcRef.current?.setPosition(floatPos);

        const nextIdx = clamp(Math.round(floatPos), 0, zoneCount - 1);
        if (nextIdx !== activeIdxRef.current) {
          setScrollDirection(nextIdx > activeIdxRef.current ? 1 : -1);
          activeIdxRef.current = nextIdx;
          setActiveZoneIdx(nextIdx);
        }
      };

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top 76px',
        end: 'bottom bottom',
        scrub: 0.2,
        invalidateOnRefresh: true,
        snap: {
          snapTo: 1 / (zoneCount - 1),
          duration: { min: 0.18, max: 0.42 },
          delay: 0.06,
          ease: 'power3.out',
        },
        onUpdate: syncFromTrigger,
        onRefresh: syncFromTrigger,
      });

      stRef.current = st;

      return () => {
        stRef.current = null;
        st.kill();
      };
    });

    const handleRefresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', handleRefresh);

    return () => {
      scrollTweenRef.current?.kill();
      window.removeEventListener('load', handleRefresh);
      mm.revert();
    };
  }, [zoneCount]);

  const handleSelectZone = useCallback(
    (index) => {
      const targetIdx = clamp(index, 0, Math.max(0, zoneCount - 1));
      const st = stRef.current;

      // On mobile/reduced-motion or when ScrollTrigger isn't active, update directly
      if (!st || window.innerWidth < 1024) {
        if (targetIdx !== activeIdxRef.current) {
          setScrollDirection(targetIdx > activeIdxRef.current ? 1 : -1);
          activeIdxRef.current = targetIdx;
          setActiveZoneIdx(targetIdx);
        }
        arcRef.current?.setPosition(targetIdx);
        return;
      }

      const fraction = zoneCount > 1 ? targetIdx / (zoneCount - 1) : 0;
      const targetY = st.start + fraction * (st.end - st.start);
      scrollTweenRef.current?.kill();
      const proxy = { y: window.scrollY };
      scrollTweenRef.current = gsap.to(proxy, {
        y: targetY,
        duration: 0.55,
        ease: 'power3.out',
        onUpdate: () => window.scrollTo(0, proxy.y),
      });
    },
    [zoneCount]
  );

  const filteredEquipment = useMemo(() => {
    return equipment.filter((e) => typeFilter === 'All' || e.type === typeFilter);
  }, [equipment, typeFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="border-b border-[var(--border)] pb-6">
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
          EQUIPMENT &amp; FLOOR ZONES // EQUIPMENT TABLE
        </span>
        <h1 className="mt-1.5 font-display text-4xl uppercase tracking-wide sm:text-6xl">
          FACILITIES &amp; IRON GALLERY
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--ink-muted)] sm:text-base">
          Scroll through all six Forge House training zones, inspect full-resolution photos,
          and check live readiness across every station.
        </p>
      </div>

      {/* 6 Floor Zones Scroll-Pinned Interactive Arc Showcase */}
      <section ref={arcSectionRef} className="relative mt-6 lg:h-[340vh]">
        <div className="lg:sticky lg:top-[76px] lg:flex lg:min-h-[calc(100dvh-96px)] lg:items-center">
          <div className="w-full">
            <ArcList
              ref={arcRef}
              items={zoneItems}
              activeIndex={activeZoneIdx}
              direction={scrollDirection}
              onSelect={handleSelectZone}
              onInspect={(zone) =>
                setLightboxItem({
                  title: zone.name,
                  subtitle: `${zone.tag} • ${zone.capacity}`,
                  photo: zone.photo,
                  description: zone.description,
                })
              }
            />
          </div>
        </div>
      </section>

      {/* Equipment Inventory */}
      <section className="mt-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
              Live Gear Status
            </span>
            <h2 className="mt-1 font-display text-4xl uppercase">EQUIPMENT INVENTORY</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {types.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider ${
                  typeFilter === t
                    ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {apiLoading && equipment.length === 0 ? (
          <div className="mt-6">
            <LoadingState label="Loading equipment readiness..." />
          </div>
        ) : filteredEquipment.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title="No Equipment Records"
              description="No equipment stations were returned for the selected filter."
              actionLabel={equipment.length === 0 ? 'Retry Sync' : 'Show All Stations'}
              onAction={() => {
                if (equipment.length === 0) refreshClubData();
                else setTypeFilter('All');
              }}
            />
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredEquipment.map((item) => {
            const isWorking = item.status === 'working';
            return (
              <article
                key={item.equip_id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] transition-colors hover:border-[var(--accent)]"
              >
                <button
                  type="button"
                  onClick={() =>
                    setLightboxItem({
                      title: item.equip_name,
                      subtitle: `${item.type} // ${item.floor_area} • Status: ${item.status}`,
                      photo: item.photo,
                      description: item.condition_note,
                    })
                  }
                  className="relative block h-44 w-full overflow-hidden text-left"
                >
                  <img
                    src={item.photo}
                    alt={item.equip_name}
                    className="h-full w-full object-cover"
                  />
                  <span
                    className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase ${
                      isWorking
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'bg-amber-400 text-[#0E0F0D]'
                    }`}
                  >
                    {isWorking ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Wrench className="h-3 w-3" />
                    )}
                    {item.status}
                  </span>
                </button>
                <div className="flex flex-1 flex-col p-5">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
                    {item.type} // {item.floor_area}
                  </p>
                  <h3 className="mt-1 font-display text-2xl uppercase tracking-wide">
                    {item.equip_name}
                  </h3>
                  <p className="mt-2 text-xs text-[var(--ink-muted)]">{item.condition_note}</p>
                </div>
              </article>
            );
          })}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <img
                src={lightboxItem.photo}
                alt={lightboxItem.title}
                className="max-h-[65vh] w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close lightbox"
                className="absolute right-4 top-4 rounded-full bg-[#0E0F0D]/80 p-2 text-[#F4F1E8] hover:text-[var(--accent)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                  {lightboxItem.subtitle}
                </p>
                <h3 className="mt-1 font-display text-3xl uppercase">{lightboxItem.title}</h3>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">
                  {lightboxItem.description}
                </p>
              </div>
              <Link
                to={ROUTES.SCHEDULE}
                onClick={() => setLightboxItem(null)}
                className="shrink-0 rounded-full bg-[var(--accent)] px-5 py-2.5 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
              >
                See Floor Schedule
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
