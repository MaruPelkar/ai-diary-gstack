'use client';

import { useState, useEffect } from 'react';
import { PersonalityProfile, DEFAULT_PROFILE } from '@/lib/types';
import { getProfile } from '@/lib/storage';
import ProfileDashboard from '@/components/profile/ProfileDashboard';

export default function ProfilePage() {
  const [profile, setProfile] = useState<PersonalityProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    setProfile(getProfile());
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-serif text-3xl md:text-4xl text-[var(--text-primary)]">Personality Profile</h1>
        <p className="text-[var(--text-muted)] mt-1">How your AI companion sees you evolve over time.</p>
      </div>

      <ProfileDashboard profile={profile} />
    </div>
  );
}
