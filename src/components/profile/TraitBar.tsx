'use client';

import { useEffect, useState } from 'react';
import { TRAIT_DESCRIPTIONS } from '@/lib/types';

interface TraitBarProps {
  trait: string;
  label: string;
  value: number;
  color: string;
}

export default function TraitBar({ trait, label, value, color }: TraitBarProps) {
  const [animatedWidth, setAnimatedWidth] = useState(0);
  const descriptions = TRAIT_DESCRIPTIONS[trait];

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedWidth(value), 100);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[var(--text-primary)]">{label}</span>
        <span className="text-sm text-[var(--text-muted)] tabular-nums">{value}%</span>
      </div>

      <div className="h-2.5 bg-[var(--surface-elevated)] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${animatedWidth}%`,
            backgroundColor: color,
          }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label}: ${value}%`}
        />
      </div>

      {descriptions && (
        <div className="flex justify-between text-xs text-[var(--text-muted)]">
          <span>{descriptions.low}</span>
          <span>{descriptions.high}</span>
        </div>
      )}
    </div>
  );
}
