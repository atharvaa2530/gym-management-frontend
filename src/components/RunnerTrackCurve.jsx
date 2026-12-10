import { useEffect, useMemo, useRef, useState } from 'react';

const TRACK_PATH = 'M 28 84 C 108 32, 188 86, 260 56 C 332 26, 412 74, 492 38';
export const STAGE_TS = [0, 1 / 3, 2 / 3, 1];

const FALLBACK_STATIONS = [
  { x: 28, y: 84 },
  { x: 184, y: 65 },
  { x: 336, y: 46 },
  { x: 492, y: 38 },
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
      angle: Math.max(-20, Math.min(20, rawAngle * 0.45)),
    };
  }, [progress, totalLen]);

  // Stride cycle directly linked to scroll progress so arms & legs pump as user scrolls
  const stride = Math.sin(progress * Math.PI * 16);
  const frontLegDeg = stride * 30;
  const backLegDeg = -stride * 30;
  const frontArmDeg = -stride * 28;
  const backArmDeg = stride * 28;
  const bounceY = -Math.abs(stride) * 1.4;

  return (
    <div className="mb-3 w-full max-w-[440px] sm:mb-4">
      <svg
        viewBox="0 0 520 112"
        className="block h-[clamp(4.6rem,11vh,6.5rem)] w-full overflow-visible"
        fill="none"
        aria-label="Interactive training path with 4 gym facility checkpoints"
      >
        {/* Base dim track */}
        <path
          ref={pathRef}
          d={TRACK_PATH}
          stroke="rgba(244, 241, 232, 0.22)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Illuminated neon progress trail */}
        <path
          d={TRACK_PATH}
          stroke="#D4FF3F"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeDasharray={totalLen}
          strokeDashoffset={totalLen * (1 - Math.max(0, Math.min(1, progress)))}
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
              <circle r="15" fill="transparent" />

              {isActive && (
                <circle
                  r="10"
                  fill="rgba(212, 255, 63, 0.22)"
                  stroke="rgba(212, 255, 63, 0.7)"
                  strokeWidth="1"
                />
              )}

              <circle
                r={isActive ? 5.2 : 4.2}
                fill={isReached ? '#D4FF3F' : '#141612'}
                stroke={isReached ? '#0E0F0D' : 'rgba(244, 241, 232, 0.55)'}
                strokeWidth="1.6"
              />

              <text
                y="17"
                textAnchor="middle"
                fill={isActive ? '#D4FF3F' : 'rgba(244, 241, 232, 0.55)'}
                fontSize="8.5"
                fontFamily="Space Mono, monospace"
                fontWeight={isActive ? '700' : '400'}
                letterSpacing="0.08em"
              >
                0{idx + 1}
              </text>
            </g>
          );
        })}

        {/* Small Running Man Sprite */}
        <g
          transform={`translate(${runnerPose.x}, ${runnerPose.y}) rotate(${runnerPose.angle}) scale(${direction}, 1)`}
          className="pointer-events-none"
        >
          {/* Subtle shadow right on the line */}
          <ellipse cx="0" cy="0.5" rx="4" ry="1.1" fill="rgba(212, 255, 63, 0.35)" />

          <g transform={`translate(0, ${bounceY})`}>
            {/* Back arm */}
            <g transform={`translate(0.5, -13) rotate(${backArmDeg})`}>
              <path
                d="M 0 0 L -2.5 3.5 L -0.5 5.5"
                stroke="rgba(244, 241, 232, 0.65)"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Back leg */}
            <g transform={`translate(-0.5, -7.5) rotate(${backLegDeg})`}>
              <path
                d="M 0 0 L 1.5 3.6 L -0.8 7.2"
                stroke="rgba(244, 241, 232, 0.7)"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="-0.8" cy="7.2" r="1.1" fill="#D4FF3F" />
            </g>

            {/* Torso */}
            <path
              d="M 1.2 -14.2 L -0.6 -7.4"
              stroke="#F4F1E8"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* Head + neon headband */}
            <circle cx="2" cy="-17.5" r="2.3" fill="#F4F1E8" />
            <path d="M 0.2 -18.2 L 4.2 -18" stroke="#D4FF3F" strokeWidth="1.1" strokeLinecap="round" />

            {/* Front leg */}
            <g transform={`translate(-0.5, -7.5) rotate(${frontLegDeg})`}>
              <path
                d="M 0 0 L 2.4 3.4 L 0.5 7.2"
                stroke="#F4F1E8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="0.5" cy="7.2" r="1.15" fill="#D4FF3F" />
            </g>

            {/* Front arm */}
            <g transform={`translate(0.8, -13) rotate(${frontArmDeg})`}>
              <path
                d="M 0 0 L 2.6 3.2 L 4.4 1.6"
                stroke="#D4FF3F"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
