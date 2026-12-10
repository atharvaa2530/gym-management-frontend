import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Expand, Wrench, X } from 'lucide-react';
import { EmptyState, LoadingState } from '../components/StateFeedback';
import { useForgeData } from '../context/ForgeContext';
import { FLOOR_GALLERY_ZONES } from '../data';
import { ROUTES } from '../utils/routes';

export default function FacilitiesPage() {
  const { equipment, apiLoading, refreshClubData } = useForgeData();
  const [typeFilter, setTypeFilter] = useState('All');
  const [lightboxItem, setLightboxItem] = useState(null);

  const types = ['All', ...Array.from(new Set(equipment.map((e) => e.type)))];

  const filteredEquipment = useMemo(() => {
    return equipment.filter((e) => typeFilter === 'All' || e.type === typeFilter);
  }, [equipment, typeFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="border-b border-[var(--border)] pb-8">
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent)]">
          EQUIPMENT &amp; FLOOR ZONES // EQUIPMENT TABLE
        </span>
        <h1 className="mt-2 font-display text-5xl uppercase tracking-wide sm:text-7xl">
          FACILITIES &amp; IRON GALLERY
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--ink-muted)] sm:text-base">
          Explore all six Forge House training zones, inspect full-resolution photos in the
          gallery viewer, and check live readiness across every station.
        </p>
      </div>

      {/* 6 Floor Zones Editorial Gallery */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {FLOOR_GALLERY_ZONES.map((zone) => (
          <article
            key={zone.id}
            className="group overflow-hidden rounded-[2rem] border border-[var(--border-strong)] bg-[var(--surface)] transition-colors hover:border-[var(--accent)]"
          >
            <button
              type="button"
              onClick={() =>
                setLightboxItem({
                  title: zone.name,
                  subtitle: `${zone.tag} • ${zone.capacity}`,
                  photo: zone.photo,
                  description: zone.description,
                })
              }
              className="relative block h-64 w-full overflow-hidden text-left"
              aria-label={`Inspect ${zone.name} photo`}
            >
              <img
                src={zone.photo}
                alt={zone.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F0D] via-transparent to-transparent" />
              <div className="absolute left-4 top-4 rounded-full bg-[#0E0F0D]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
                {zone.tag}
              </div>
              <div className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0E0F0D]/80 px-3 py-1 font-mono text-[10px] text-[#F4F1E8]">
                <Expand className="h-3 w-3 text-[var(--accent)]" />
                <span>{zone.capacity}</span>
              </div>
            </button>
            <div className="p-6">
              <h2 className="font-display text-3xl uppercase tracking-wide">{zone.name}</h2>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">{zone.description}</p>
            </div>
          </article>
        ))}
      </div>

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
