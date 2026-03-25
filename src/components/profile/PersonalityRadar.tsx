'use client';

import { useEffect, useState } from 'react';
import { PersonalityProfile, TRAIT_LABELS } from '@/lib/types';

const TRAIT_COLORS: Record<string, string> = {
  openness: '#7CB8E8',
  conscientiousness: '#7BC47F',
  extraversion: '#E8C87C',
  agreeableness: '#C8A8E8',
  neuroticism: '#E87C7C',
};

const TRAITS = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'neuroticism'] as const;
const ANGLE_OFFSET = -Math.PI / 2; // Start from top
const SIZE = 200;
const CENTER = SIZE / 2;
const RADIUS = 75;

interface PersonalityRadarProps {
  profile: PersonalityProfile;
}

export default function PersonalityRadar({ profile }: PersonalityRadarProps) {
  const [animProgress, setAnimProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimProgress(1), 200);
    return () => clearTimeout(timer);
  }, []);

  const getPoint = (index: number, value: number): [number, number] => {
    const angle = (2 * Math.PI * index) / TRAITS.length + ANGLE_OFFSET;
    const r = (value / 100) * RADIUS * animProgress;
    return [CENTER + r * Math.cos(angle), CENTER + r * Math.sin(angle)];
  };

  const getLabelPoint = (index: number): [number, number] => {
    const angle = (2 * Math.PI * index) / TRAITS.length + ANGLE_OFFSET;
    const r = RADIUS + 22;
    return [CENTER + r * Math.cos(angle), CENTER + r * Math.sin(angle)];
  };

  // Build the radar polygon path
  const polygonPoints = TRAITS.map((trait, i) => {
    const value = profile[trait];
    const [x, y] = getPoint(i, value);
    return `${x},${y}`;
  }).join(' ');

  // Grid rings at 25%, 50%, 75%, 100%
  const rings = [25, 50, 75, 100];

  return (
    <div className="flex justify-center">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="w-full max-w-[280px] h-auto"
        role="img"
        aria-label="Personality radar chart"
      >
        {/* Grid rings */}
        {rings.map((pct) => {
          const ringPoints = TRAITS.map((_, i) => {
            const angle = (2 * Math.PI * i) / TRAITS.length + ANGLE_OFFSET;
            const r = (pct / 100) * RADIUS;
            return `${CENTER + r * Math.cos(angle)},${CENTER + r * Math.sin(angle)}`;
          }).join(' ');
          return (
            <polygon
              key={pct}
              points={ringPoints}
              fill="none"
              stroke="var(--border)"
              strokeWidth="0.5"
              opacity={pct === 100 ? 0.6 : 0.3}
            />
          );
        })}

        {/* Axis lines */}
        {TRAITS.map((_, i) => {
          const angle = (2 * Math.PI * i) / TRAITS.length + ANGLE_OFFSET;
          return (
            <line
              key={i}
              x1={CENTER}
              y1={CENTER}
              x2={CENTER + RADIUS * Math.cos(angle)}
              y2={CENTER + RADIUS * Math.sin(angle)}
              stroke="var(--border)"
              strokeWidth="0.5"
              opacity="0.3"
            />
          );
        })}

        {/* Data polygon - filled area */}
        <polygon
          points={polygonPoints}
          fill="var(--accent)"
          fillOpacity="0.12"
          stroke="var(--accent)"
          strokeWidth="1.5"
          strokeLinejoin="round"
          style={{
            transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />

        {/* Data points */}
        {TRAITS.map((trait, i) => {
          const value = profile[trait];
          const [x, y] = getPoint(i, value);
          return (
            <circle
              key={trait}
              cx={x}
              cy={y}
              r="3.5"
              fill={TRAIT_COLORS[trait]}
              stroke="var(--bg)"
              strokeWidth="1.5"
              style={{
                transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
          );
        })}

        {/* Labels */}
        {TRAITS.map((trait, i) => {
          const [x, y] = getLabelPoint(i);
          return (
            <text
              key={trait}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={TRAIT_COLORS[trait]}
              fontSize="7"
              fontWeight="500"
              fontFamily="'Instrument Sans', system-ui, sans-serif"
            >
              {TRAIT_LABELS[trait].slice(0, 3).toUpperCase()}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
