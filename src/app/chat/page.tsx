'use client';

import { useState, useEffect } from 'react';
import { PersonalityProfile, DEFAULT_PROFILE } from '@/lib/types';
import { getProfile } from '@/lib/storage';
import ChatInterface from '@/components/chat/ChatInterface';

export default function ChatPage() {
  const [profile, setProfile] = useState<PersonalityProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    setProfile(getProfile());
  }, []);

  return <ChatInterface profile={profile} />;
}
