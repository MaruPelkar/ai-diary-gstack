'use client';

import { useState } from 'react';

interface EntryFormProps {
  onSubmit: (content: string) => Promise<void>;
  isAnalyzing: boolean;
}

export default function EntryForm({ onSubmit, isAnalyzing }: EntryFormProps) {
  const [content, setContent] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isAnalyzing) return;
    await onSubmit(content.trim());
    setContent('');
  };

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--text-muted)]">{today}</p>
        <div className="flex items-center gap-2">
          {isAnalyzing && (
            <span className="text-xs text-[var(--accent)] animate-pulse">
              Analyzing your entry...
            </span>
          )}
        </div>
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What's on your mind today?"
        className="w-full min-h-[200px] md:min-h-[300px] p-4 md:p-6 bg-[var(--surface)] border border-[var(--border)] rounded-xl text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent-glow)] transition-all duration-200 resize-y text-base md:text-lg leading-relaxed font-sans"
        disabled={isAnalyzing}
        aria-label="Journal entry"
      />

      <div className="flex items-center justify-between">
        <span className="text-xs text-[var(--text-muted)]">
          {content.length > 0 ? `${content.split(/\s+/).filter(Boolean).length} words` : ''}
        </span>
        <button
          type="submit"
          disabled={!content.trim() || isAnalyzing}
          className="px-6 py-2.5 bg-[var(--accent)] text-[var(--bg)] rounded-lg font-medium text-sm transition-all duration-200 hover:opacity-90 hover:shadow-[0_2px_16px_-2px_rgba(232,168,124,0.3)] active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isAnalyzing ? 'Analyzing...' : 'Save Entry'}
        </button>
      </div>
    </form>
  );
}
