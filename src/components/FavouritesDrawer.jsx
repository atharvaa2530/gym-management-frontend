import { Link } from 'react-router-dom';
import { ArrowRight, Dumbbell, Heart, Trash2, User, X } from 'lucide-react';
import { useForgeData } from '../context/ForgeContext';
import { ROUTES } from '../utils/routes';

export default function FavouritesDrawer({ open, onClose }) {
  const {
    favourites,
    trainers,
    workoutPlans,
    toggleFavouriteTrainer,
    toggleFavouriteProgram,
  } = useForgeData();

  if (!open) return null;

  const savedTrainers = trainers.filter((t) =>
    favourites.trainers.includes(t.trainer_id)
  );
  const savedPrograms = workoutPlans.filter((w) =>
    favourites.programs.includes(w.wplan_id)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Saved coaches and programs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[var(--border-strong)] bg-[var(--surface)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-[var(--accent)]" fill="currentColor" />
            <h2 className="font-display text-3xl uppercase tracking-wide">SAVED LIST</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved list"
            className="rounded-full border border-[var(--border)] p-2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex-1 space-y-6 overflow-y-auto pr-1">
          <div>
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              <User className="h-3.5 w-3.5" />
              <span>Favourite Coaches ({savedTrainers.length})</span>
            </p>
            <div className="mt-3 space-y-2.5">
              {savedTrainers.length > 0 ? (
                savedTrainers.map((coach) => (
                  <div
                    key={coach.trainer_id}
                    className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3"
                  >
                    <Link
                      to={`/trainers/${coach.trainer_id}`}
                      onClick={onClose}
                      className="flex items-center gap-3 hover:text-[var(--accent)]"
                    >
                      <img
                        src={coach.photo}
                        alt={coach.trainer_name}
                        className="h-11 w-11 rounded-xl object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold">{coach.trainer_name}</p>
                        <p className="font-mono text-[10px] text-[var(--ink-muted)]">
                          {coach.specialization}
                        </p>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFavouriteTrainer(coach.trainer_id)}
                      aria-label={`Remove ${coach.trainer_name}`}
                      className="rounded-lg p-2 text-[var(--ink-muted)] hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-xs text-[var(--ink-muted)]">
                  No favourite coaches saved yet. Tap the heart icon on any coach card.
                </p>
              )}
            </div>
          </div>

          <div>
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              <Dumbbell className="h-3.5 w-3.5" />
              <span>Favourite Programs ({savedPrograms.length})</span>
            </p>
            <div className="mt-3 space-y-2.5">
              {savedPrograms.length > 0 ? (
                savedPrograms.map((prog) => (
                  <div
                    key={prog.wplan_id}
                    className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3"
                  >
                    <Link
                      to={ROUTES.PROGRAMS}
                      onClick={onClose}
                      className="flex items-center gap-3 hover:text-[var(--accent)]"
                    >
                      <img
                        src={prog.photo}
                        alt={prog.title}
                        className="h-11 w-11 rounded-xl object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold">{prog.title}</p>
                        <p className="font-mono text-[10px] text-[var(--ink-muted)]">
                          {prog.goal} • {prog.Level}
                        </p>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFavouriteProgram(prog.wplan_id)}
                      aria-label={`Remove ${prog.title}`}
                      className="rounded-lg p-2 text-[var(--ink-muted)] hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 text-xs text-[var(--ink-muted)]">
                  No favourite programs saved yet. Tap the heart icon on any workout plan.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-4">
          <Link
            to={ROUTES.JOIN}
            onClick={onClose}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)]"
          >
            <span>Enroll With Saved Picks</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
