import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Radio, X } from 'lucide-react';
import { FLOOR_GALLERY_ZONES } from '../data';
import { ROUTES } from '../utils/routes';

export default function LiveFloorRadarModal({ open, onClose, equipment = [] }) {
  const [clockStr, setClockStr] = useState(() => new Date().toTimeString().slice(0, 8));

  useEffect(() => {
    if (!open) return undefined;
    setClockStr(new Date().toTimeString().slice(0, 8));
    const id = setInterval(() => {
      setClockStr(new Date().toTimeString().slice(0, 8));
    }, 1000);
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Live 6-Zone Gym Floor Radar"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl overflow-hidden rounded-[2rem] border border-[var(--accent)]/50 bg-[var(--surface)] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
                  <Radio className="h-4 w-4 animate-pulse" aria-hidden="true" />
                  <span>FORGE HOUSE // 6-ZONE FLOOR RADAR ({clockStr})</span>
                </span>
                <h2 className="mt-1 font-display text-4xl uppercase">LIVE CLUB OCCUPANCY</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close floor radar"
                className="rounded-full border border-[var(--border-strong)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 grid max-h-[60vh] gap-4 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {FLOOR_GALLERY_ZONES.map((zone, idx) => {
                const zoneGear = equipment.filter((e) =>
                  e.floor_area.toLowerCase().includes(zone.name.split(' ')[1]?.toLowerCase() || '')
                );
                const workingCount = zoneGear.filter((g) => g.status === 'working').length;
                return (
                  <div
                    key={zone.id}
                    className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)]"
                  >
                    <div className="relative h-32">
                      <img
                        src={zone.photo}
                        alt={zone.name}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F0D] via-transparent to-transparent" />
                      <span className="absolute left-3 top-3 rounded-full bg-[#0E0F0D]/80 px-2.5 py-0.5 font-mono text-[10px] text-[var(--accent)]">
                        {zone.capacity}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-2xl uppercase">{zone.name}</h3>
                      <p className="mt-1 text-xs text-[var(--ink-muted)]">
                        {zoneGear.length > 0
                          ? `${workingCount}/${zoneGear.length} stations ready`
                          : `Zone 0${idx + 1} Active`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[var(--border)] pt-4">
              <Link
                to={ROUTES.SCHEDULE}
                onClick={onClose}
                className="rounded-full border border-[var(--border-strong)] px-5 py-2.5 font-mono text-xs uppercase hover:border-[var(--accent)]"
              >
                Full Floor Schedule
              </Link>
              <Link
                to={ROUTES.FACILITIES}
                onClick={onClose}
                className="rounded-full bg-[var(--accent)] px-6 py-2.5 font-mono text-xs font-bold uppercase text-[var(--accent-ink)]"
              >
                Tour All Facilities
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
