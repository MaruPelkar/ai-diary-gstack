import {
  getEntries,
  saveEntry,
  deleteEntry,
  getEntryById,
  getProfile,
  saveProfile,
  getChatHistory,
  saveChatMessage,
  clearChatHistory,
  clearAllData,
} from '@/lib/storage';
import { JournalEntry, ChatMessage, DEFAULT_PROFILE } from '@/lib/types';

describe('Storage - Journal Entries', () => {
  test('getEntries returns empty array when no entries exist', () => {
    expect(getEntries()).toEqual([]);
  });

  test('saveEntry adds a new entry', () => {
    const entry: JournalEntry = {
      id: '1',
      content: 'Test entry',
      date: new Date().toISOString(),
    };
    saveEntry(entry);
    const entries = getEntries();
    expect(entries).toHaveLength(1);
    expect(entries[0].content).toBe('Test entry');
  });

  test('saveEntry updates an existing entry', () => {
    const entry: JournalEntry = {
      id: '1',
      content: 'Original',
      date: new Date().toISOString(),
    };
    saveEntry(entry);

    const updated = { ...entry, content: 'Updated' };
    saveEntry(updated);

    const entries = getEntries();
    expect(entries).toHaveLength(1);
    expect(entries[0].content).toBe('Updated');
  });

  test('saveEntry prepends new entries (most recent first)', () => {
    saveEntry({ id: '1', content: 'First', date: new Date().toISOString() });
    saveEntry({ id: '2', content: 'Second', date: new Date().toISOString() });

    const entries = getEntries();
    expect(entries[0].id).toBe('2');
    expect(entries[1].id).toBe('1');
  });

  test('deleteEntry removes an entry by ID', () => {
    saveEntry({ id: '1', content: 'Keep', date: new Date().toISOString() });
    saveEntry({ id: '2', content: 'Delete', date: new Date().toISOString() });

    deleteEntry('2');
    const entries = getEntries();
    expect(entries).toHaveLength(1);
    expect(entries[0].id).toBe('1');
  });

  test('getEntryById returns the correct entry', () => {
    saveEntry({ id: '1', content: 'First', date: new Date().toISOString() });
    saveEntry({ id: '2', content: 'Second', date: new Date().toISOString() });

    const entry = getEntryById('1');
    expect(entry?.content).toBe('First');
  });

  test('getEntryById returns undefined for non-existent ID', () => {
    expect(getEntryById('nonexistent')).toBeUndefined();
  });
});

describe('Storage - Personality Profile', () => {
  test('getProfile returns default profile when none exists', () => {
    const profile = getProfile();
    expect(profile.openness).toBe(50);
    expect(profile.entryCount).toBe(0);
  });

  test('saveProfile persists profile', () => {
    const profile = { ...DEFAULT_PROFILE, openness: 75, entryCount: 5 };
    saveProfile(profile);
    const loaded = getProfile();
    expect(loaded.openness).toBe(75);
    expect(loaded.entryCount).toBe(5);
  });
});

describe('Storage - Chat History', () => {
  test('getChatHistory returns empty array when none exists', () => {
    expect(getChatHistory()).toEqual([]);
  });

  test('saveChatMessage appends messages', () => {
    const msg: ChatMessage = {
      id: '1',
      role: 'user',
      content: 'Hello',
      timestamp: new Date().toISOString(),
    };
    saveChatMessage(msg);
    expect(getChatHistory()).toHaveLength(1);
  });

  test('clearChatHistory removes all messages', () => {
    saveChatMessage({ id: '1', role: 'user', content: 'Hi', timestamp: new Date().toISOString() });
    saveChatMessage({ id: '2', role: 'assistant', content: 'Hello', timestamp: new Date().toISOString() });
    clearChatHistory();
    expect(getChatHistory()).toEqual([]);
  });

  test('chat history is limited to 100 messages', () => {
    for (let i = 0; i < 110; i++) {
      saveChatMessage({
        id: String(i),
        role: 'user',
        content: `Message ${i}`,
        timestamp: new Date().toISOString(),
      });
    }
    expect(getChatHistory()).toHaveLength(100);
  });
});

describe('Storage - clearAllData', () => {
  test('removes all stored data', () => {
    saveEntry({ id: '1', content: 'Entry', date: new Date().toISOString() });
    saveProfile({ ...DEFAULT_PROFILE, openness: 80 });
    saveChatMessage({ id: '1', role: 'user', content: 'Hi', timestamp: new Date().toISOString() });

    clearAllData();

    expect(getEntries()).toEqual([]);
    expect(getProfile().openness).toBe(50);
    expect(getChatHistory()).toEqual([]);
  });
});
