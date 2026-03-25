'use client';

import { useState, useEffect, useCallback } from 'react';
import { JournalEntry, TraitDelta } from '@/lib/types';
import { getEntries, saveEntry, deleteEntry, getProfile, saveProfile } from '@/lib/storage';
import { mergeTraits, parseTraitDelta } from '@/lib/personality';
import EntryForm from '@/components/journal/EntryForm';
import EntryList from '@/components/journal/EntryList';

export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    setEntries(getEntries());
  }, []);

  const handleSubmit = useCallback(async (content: string) => {
    setIsAnalyzing(true);

    try {
      // Analyze entry via API
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      const data = await response.json();

      // Parse the trait delta from the analysis
      const traitDelta = parseTraitDelta(data.analysis);

      // Create the journal entry
      const entry: JournalEntry = {
        id: Date.now().toString(),
        content,
        date: new Date().toISOString(),
        mood: traitDelta.mood,
        aiReflection: generateReflection(traitDelta),
      };

      // Save entry
      saveEntry(entry);
      setEntries(getEntries());

      // Update personality profile
      const currentProfile = getProfile();
      const updatedProfile = mergeTraits(currentProfile, traitDelta);
      saveProfile(updatedProfile);
    } catch (error) {
      console.error('Failed to analyze entry:', error);

      // Save entry even if analysis fails
      const entry: JournalEntry = {
        id: Date.now().toString(),
        content,
        date: new Date().toISOString(),
      };
      saveEntry(entry);
      setEntries(getEntries());
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const handleDelete = useCallback((id: string) => {
    deleteEntry(id);
    setEntries(getEntries());
  }, []);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-serif text-3xl md:text-4xl text-[var(--text-primary)]">{getGreeting()}</h1>
        <p className="text-[var(--text-muted)] mt-1">{getSubgreeting()}</p>
      </div>

      <EntryForm onSubmit={handleSubmit} isAnalyzing={isAnalyzing} />

      <EntryList entries={entries} onDelete={handleDelete} />
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return 'Late night thoughts';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Evening reflections';
}

function getSubgreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return 'The quiet hours are perfect for writing.';
  if (hour < 12) return 'Start your day with a few words.';
  if (hour < 17) return 'Take a moment to reflect.';
  if (hour < 21) return 'How did your day unfold?';
  return 'Wind down with your thoughts.';
}

function generateReflection(delta: TraitDelta): string {
  const parts: string[] = [];

  if (delta.mood > 0.3) parts.push('This entry radiates positive energy.');
  else if (delta.mood < -0.3) parts.push('There\'s some weight in this entry.');
  else parts.push('This entry has a reflective quality.');

  if (delta.topics.length > 0) {
    parts.push(`You were thinking about ${delta.topics.join(' and ')}.`);
  }

  if (delta.openness > 65) parts.push('Your curiosity shines through here.');
  if (delta.neuroticism > 70) parts.push('Remember to be gentle with yourself.');
  if (delta.extraversion > 65) parts.push('Your social energy is strong today.');

  return parts.join(' ');
}
