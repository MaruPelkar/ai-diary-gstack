'use client';

import { JournalEntry } from '@/lib/types';

interface EntryListProps {
  entries: JournalEntry[];
  onDelete: (id: string) => void;
}

export default function EntryList({ entries, onDelete }: EntryListProps) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-[var(--text-muted)] text-lg font-serif italic">
          Your journal awaits its first entry
        </p>
        <p className="text-[var(--text-muted)] text-sm mt-2">
          Start writing to build your personality profile
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-serif text-[var(--text-primary)]">Past Entries</h2>
      {entries.map((entry) => (
        <EntryCard key={entry.id} entry={entry} onDelete={onDelete} />
      ))}
    </div>
  );
}

function EntryCard({ entry, onDelete }: { entry: JournalEntry; onDelete: (id: string) => void }) {
  const date = new Date(entry.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const moodEmoji = entry.mood !== undefined
    ? entry.mood > 0.3 ? '\u2600\uFE0F' : entry.mood < -0.3 ? '\uD83C\uDF27\uFE0F' : '\u2601\uFE0F'
    : '';

  const preview = entry.content.length > 200
    ? entry.content.slice(0, 200) + '...'
    : entry.content;

  return (
    <div className="group p-4 bg-[var(--surface)] border border-[var(--border)] rounded-xl transition-all duration-200 hover:border-[var(--border-strong)] hover:translate-y-[-1px] hover:shadow-[0_4px_20px_-4px_rgba(232,168,124,0.06)] animate-fade-in">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-[var(--text-muted)]">{date}</span>
            {moodEmoji && <span className="text-sm" role="img" aria-label="mood">{moodEmoji}</span>}
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{preview}</p>
          {entry.aiReflection && (
            <div className="mt-3 pt-3 border-t border-[var(--border)]">
              <p className="text-xs text-[var(--accent)] mb-1 font-medium">AI Reflection</p>
              <p className="text-xs text-[var(--text-muted)] italic leading-relaxed">{entry.aiReflection}</p>
            </div>
          )}
        </div>
        <button
          onClick={() => onDelete(entry.id)}
          className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-[var(--text-muted)] hover:text-[var(--error)] p-1"
          aria-label="Delete entry"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
          </svg>
        </button>
      </div>
    </div>
  );
}
