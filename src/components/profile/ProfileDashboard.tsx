'use client';

import { PersonalityProfile, TRAIT_LABELS } from '@/lib/types';
import { getPersonalitySummary } from '@/lib/personality';
import TraitBar from './TraitBar';
import PersonalityRadar from './PersonalityRadar';

const TRAIT_COLORS: Record<string, string> = {
  openness: '#7CB8E8',
  conscientiousness: '#7BC47F',
  extraversion: '#E8C87C',
  agreeableness: '#C8A8E8',
  neuroticism: '#E87C7C',
};

interface ProfileDashboardProps {
  profile: PersonalityProfile;
}

export default function ProfileDashboard({ profile }: ProfileDashboardProps) {
  const summary = getPersonalitySummary(profile);
  const traits = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'neuroticism'] as const;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Summary Card */}
      <div className="p-6 bg-[var(--surface)] border border-[var(--border)] rounded-xl">
        <h2 className="font-serif text-xl text-[var(--text-primary)] mb-3">Your Personality</h2>
        <p className="text-[var(--text-secondary)] leading-relaxed">{summary}</p>
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-[var(--border)]">
          <div>
            <p className="text-2xl font-serif text-[var(--accent)] tabular-nums">{profile.entryCount}</p>
            <p className="text-xs text-[var(--text-muted)]">entries analyzed</p>
          </div>
          {profile.lastUpdated && profile.entryCount > 0 && (
            <div>
              <p className="text-sm text-[var(--text-secondary)]">
                Last updated {new Date(profile.lastUpdated).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Radar Visualization */}
      {profile.entryCount > 0 && (
        <div className="p-6 bg-[var(--surface)] border border-[var(--border)] rounded-xl">
          <h3 className="font-serif text-lg text-[var(--text-primary)] mb-4">Personality Map</h3>
          <PersonalityRadar profile={profile} />
        </div>
      )}

      {/* Big Five Traits */}
      <div className="p-6 bg-[var(--surface)] border border-[var(--border)] rounded-xl">
        <h3 className="font-serif text-lg text-[var(--text-primary)] mb-6">Big Five Personality Traits</h3>
        <div className="space-y-6 animate-stagger">
          {traits.map((trait) => (
            <TraitBar
              key={trait}
              trait={trait}
              label={TRAIT_LABELS[trait]}
              value={profile[trait]}
              color={TRAIT_COLORS[trait]}
            />
          ))}
        </div>
      </div>

      {/* Topics & Style */}
      {(profile.dominantTopics.length > 0 || profile.writingStyle !== 'neutral') && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {profile.dominantTopics.length > 0 && (
            <div className="p-6 bg-[var(--surface)] border border-[var(--border)] rounded-xl">
              <h3 className="font-serif text-lg text-[var(--text-primary)] mb-3">What You Write About</h3>
              <div className="flex flex-wrap gap-2">
                {profile.dominantTopics.map((topic) => (
                  <span
                    key={topic}
                    className="px-3 py-1 text-sm bg-[var(--accent-glow)] text-[var(--accent)] rounded-full border border-[var(--accent)]/20"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          )}

          {profile.writingStyle && profile.writingStyle !== 'neutral' && (
            <div className="p-6 bg-[var(--surface)] border border-[var(--border)] rounded-xl">
              <h3 className="font-serif text-lg text-[var(--text-primary)] mb-3">Your Writing Style</h3>
              <p className="text-[var(--text-secondary)] italic">{profile.writingStyle}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
