import { useEffect, useMemo, useRef, useState } from 'react';

const TRACK_PATH = 'M 28 92 C 108 42, 188 94, 260 66 C 332 36, 412 84, 492 48';
export const STAGE_TS = [0, 1 / 3, 2 / 3, 1];

const FALLBACK_STATIONS = [
  { x: 28, y: 92 },
  { x: 184, y: 74 },
  { x: 336, y: 55 },
  { x: 492, y: 48 },
];

export default function RunnerTrackCurve({
  progress = 0,
  direction = 1,
  activeStage = 0,
  onSelectStage,
}) {
  const pathRef = useRef(null);
  const [totalLen, setTotalLen] = useState(520);
  const [stations, setStations] = useState(FALLBACK_STATIONS);

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl || typeof pathEl.getTotalLength !== 'function') return;

    const len = pathEl.getTotalLength();
    if (!len) return;
    setTotalLen(len);
    setStations(
      STAGE_TS.map((t) => {
        const pt = pathEl.getPointAtLength(t * len);
        return { x: pt.x, y: pt.y };
      })
    );
  }, []);

  const runnerPose = useMemo(() => {
    const clamped = Math.max(0, Math.min(1, progress));
    const pathEl = pathRef.current;
    if (!pathEl || typeof pathEl.getPointAtLength !== 'function' || !totalLen) {
      const idx = Math.min(2, Math.floor(clamped * 3));
      const localT = clamped * 3 - idx;
      const a = FALLBACK_STATIONS[idx];
      const b = FALLBACK_STATIONS[idx + 1];
      return {
        x: a.x + (b.x - a.x) * localT,
        y: a.y + (b.y - a.y) * localT,
        angle: 0,
      };
    }

    const dist = clamped * totalLen;
    const pt = pathEl.getPointAtLength(dist);
    const ahead = pathEl.getPointAtLength(Math.min(totalLen, dist + 3));
    const behind = pathEl.getPointAtLength(Math.max(0, dist - 3));
    const rawAngle =
      (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;

    return {
      x: pt.x,
      y: pt.y,
      angle: Math.max(-18, Math.min(18, rawAngle * 0.4)),
    };
  }, [progress, totalLen]);

  // Anatomical running stride driven directly by scroll progress
  const phase = progress * Math.PI * 14 + 0.55;
  const sinP = Math.sin(phase);
  const cosP = Math.cos(phase);

  // Legs: negative rotates forward (+X), positive knee bend tucks shin backward
  const frontThighDeg = -sinP * 38;
  const frontKneeDeg = 32 + cosP * 28;
  const backThighDeg = sinP * 38;
  const backKneeDeg = 32 - cosP * 28;

  // Arms: counter-swing to legs, forearm bends forward (negative deg)
  const frontArmDeg = sinP * 34;
  const frontElbowDeg = -76 + sinP * 10;
  const backArmDeg = -sinP * 34;
  const backElbowDeg = -76 - sinP * 10;

  // Subtle vertical stride bounce & forward sprint torso lean
  const bounceY = -Math.abs(sinP) * 1.9;
  const leanDeg = 10 + Math.abs(sinP) * 3;
  const isMoving = progress > 0.01 && progress < 0.99;

  return (
    <div className="mb-3 w-full max-w-[470px] sm:mb-4">
      <svg
        viewBox="0 0 520 124"
        className="block h-[clamp(5.4rem,13.5vh,7.75rem)] w-full overflow-visible"
        fill="none"
        aria-label="Interactive training path with 4 gym facility checkpoints"
      >
        <defs>
          <radialGradient id="runnerFootGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(212, 255, 63, 0.55)" />
            <stop offset="100%" stopColor="rgba(212, 255, 63, 0)" />
          </radialGradient>
          <filter id="trackNeonGlow" x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Base dim track */}
        <path
          ref={pathRef}
          d={TRACK_PATH}
          stroke="rgba(244, 241, 232, 0.22)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Illuminated neon progress trail */}
        <path
          d={TRACK_PATH}
          stroke="#D4FF3F"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={totalLen}
          strokeDashoffset={totalLen * (1 - Math.max(0, Math.min(1, progress)))}
          filter="url(#trackNeonGlow)"
        />

        {/* 4 Milestone Points on the Line */}
        {stations.map((pt, idx) => {
          const isReached = progress >= STAGE_TS[idx] - 0.04;
          const isActive = activeStage === idx;
          return (
            <g
              key={idx}
              transform={`translate(${pt.x}, ${pt.y})`}
              onClick={() => onSelectStage?.(idx)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`Jump to gym checkpoint ${idx + 1}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectStage?.(idx);
                }
              }}
            >
              {/* Transparent hit target */}
              <circle r="17" fill="transparent" />

              {isActive && (
                <circle
                  r="11.5"
                  fill="rgba(212, 255, 63, 0.2)"
                  stroke="rgba(212, 255, 63, 0.75)"
                  strokeWidth="1.2"
                />
              )}

              <circle
                r={isActive ? 5.8 : 4.5}
                fill={isReached ? '#D4FF3F' : '#141612'}
                stroke={isReached ? '#0E0F0D' : 'rgba(244, 241, 232, 0.58)'}
                strokeWidth="1.7"
              />

              <text
                y="19"
                textAnchor="middle"
                fill={isActive ? '#D4FF3F' : 'rgba(244, 241, 232, 0.6)'}
                fontSize="9.5"
                fontFamily="Space Mono, monospace"
                fontWeight={isActive ? '700' : '400'}
                letterSpacing="0.08em"
              >
                0{idx + 1}
              </text>
            </g>
          );
        })}

        {/* Articulated Realistic Small Athlete Runner */}
        <g
          transform={`translate(${runnerPose.x}, ${runnerPose.y}) rotate(${runnerPose.angle}) scale(${direction}, 1)`}
          className="pointer-events-none"
        >
          {/* Ground contact glow */}
          <ellipse cx="0" cy="0.5" rx="11" ry="3.2" fill="url(#runnerFootGlow)" />

          {/* Dynamic speed streaks trailing behind runner */}
          <g opacity={isMoving ? 0.85 : 0.45}>
            <line
              x1="-12"
              y1="-25"
              x2={isMoving ? '-22' : '-17'}
              y2="-25"
              stroke="#D4FF3F"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <line
              x1="-14"
              y1="-19"
              x2={isMoving ? '-27' : '-20'}
              y2="-19"
              stroke="rgba(244, 241, 232, 0.55)"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <line
              x1="-11"
              y1="-13"
              x2={isMoving ? '-19' : '-15'}
              y2="-13"
              stroke="rgba(212, 255, 63, 0.45)"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </g>

          <g transform={`translate(0, ${bounceY})`}>
            {/* BACK ARM (behind torso) */}
            <g transform={`translate(0.5, -24.5) rotate(${backArmDeg})`}>
              <path
                d="M 0 0 L 0 5.6"
                stroke="#9C988C"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <g transform={`translate(0, 5.6) rotate(${backElbowDeg})`}>
                <path
                  d="M 0 0 L 0 5.2"
                  stroke="#9C988C"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                <circle cx="0" cy="5.5" r="1.3" fill="#9C988C" />
              </g>
            </g>

            {/* BACK LEG (behind torso) */}
            <g transform={`translate(-1.5, -14.5) rotate(${backThighDeg})`}>
              <path
                d="M 0 0 L 0.2 7.6"
                stroke="#9C988C"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <g transform={`translate(0.2, 7.6) rotate(${backKneeDeg})`}>
                <path
                  d="M 0 0 L -0.2 7.2"
                  stroke="#9C988C"
                  strokeWidth="2.7"
                  strokeLinecap="round"
                />
                {/* Athletic sneaker */}
                <path
                  d="M -1.4 7.1 L 3.4 7.5 L 3.1 8.9 L -1.8 8.7 Z"
                  fill="#9CB82E"
                />
              </g>
            </g>

            {/* SCULPTED ATHLETIC TORSO + SHORTS + HEAD */}
            <g transform={`translate(-1.5, -14.5) rotate(${leanDeg})`}>
              {/* Athletic shorts */}
              <path
                d="M -2.5 0.5 L 2.8 0.5 L 2.2 -3.4 L -2.3 -3.4 Z"
                fill="#22261E"
                stroke="#D4FF3F"
                strokeWidth="0.6"
              />

              {/* Muscular chest & tapered waist */}
              <path
                d="M -2.2 -3.2 L -3.1 -10.8 C -3.2 -12.3, -1.8 -13.2, 0.2 -13.2 C 2.3 -13.2, 3.4 -12.1, 3.2 -10.4 L 2 -3.2 Z"
                fill="#F4F1E8"
              />
              {/* Singlet / compression accent stripe */}
              <path
                d="M 0.5 -12.6 L 1.4 -4.2"
                stroke="#D4FF3F"
                strokeWidth="1.2"
                strokeLinecap="round"
              />

              {/* Neck */}
              <line
                x1="0.4"
                y1="-13.2"
                x2="0.8"
                y2="-15.3"
                stroke="#F4F1E8"
                strokeWidth="2.3"
                strokeLinecap="round"
              />

              {/* Head + hair silhouette + neon sweatband */}
              <circle cx="1.2" cy="-18.3" r="3.2" fill="#F4F1E8" />
              <path
                d="M -2 -18.9 C -1.8 -21.2, 1.4 -21.8, 3.6 -20.2 C 2.2 -20.2, 0.4 -19.8, -1.6 -18.5 Z"
                fill="#1D201A"
              />
              <path
                d="M -1.8 -18.7 L 4.1 -18.4"
                stroke="#D4FF3F"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
            </g>

            {/* FRONT LEG (foreground) */}
            <g transform={`translate(-1.2, -14.5) rotate(${frontThighDeg})`}>
              <path
                d="M 0 0 L 0.2 7.6"
                stroke="#F4F1E8"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <g transform={`translate(0.2, 7.6) rotate(${frontKneeDeg})`}>
                <path
                  d="M 0 0 L -0.2 7.2"
                  stroke="#F4F1E8"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                {/* Neon Forge House sneaker + sole */}
                <path
                  d="M -1.4 7.0 L 3.8 7.5 L 3.4 9.0 L -1.8 8.7 Z"
                  fill="#D4FF3F"
                />
                <line
                  x1="-1.6"
                  y1="8.9"
                  x2="3.4"
                  y2="9.1"
                  stroke="#0E0F0D"
                  strokeWidth="0.8"
                />
              </g>
            </g>

            {/* FRONT ARM (foreground) */}
            <g transform={`translate(1.4, -24.5) rotate(${frontArmDeg})`}>
              <path
                d="M 0 0 L 0 5.6"
                stroke="#F4F1E8"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <g transform={`translate(0, 5.6) rotate(${frontElbowDeg})`}>
                <path
                  d="M 0 0 L 0 5.2"
                  stroke="#F4F1E8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                {/* Wristband + fist */}
                <line
                  x1="0"
                  y1="3.8"
                  x2="0"
                  y2="4.9"
                  stroke="#D4FF3F"
                  strokeWidth="2.4"
                />
                <circle cx="0" cy="5.6" r="1.4" fill="#F4F1E8" />
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
