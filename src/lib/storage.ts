import { JournalEntry, PersonalityProfile, ChatMessage, DEFAULT_PROFILE } from './types';

const KEYS = {
  ENTRIES: 'ai-diary-entries',
  PROFILE: 'ai-diary-profile',
  CHAT_HISTORY: 'ai-diary-chat',
} as const;

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage full or unavailable
  }
}

// --- Journal Entries ---

export function getEntries(): JournalEntry[] {
  return getItem<JournalEntry[]>(KEYS.ENTRIES, []);
}

export function saveEntry(entry: JournalEntry): void {
  const entries = getEntries();
  const existingIndex = entries.findIndex((e) => e.id === entry.id);
  if (existingIndex >= 0) {
    entries[existingIndex] = entry;
  } else {
    entries.unshift(entry);
  }
  setItem(KEYS.ENTRIES, entries);
}

export function deleteEntry(id: string): void {
  const entries = getEntries().filter((e) => e.id !== id);
  setItem(KEYS.ENTRIES, entries);
}

export function getEntryById(id: string): JournalEntry | undefined {
  return getEntries().find((e) => e.id === id);
}

// --- Personality Profile ---

export function getProfile(): PersonalityProfile {
  return getItem<PersonalityProfile>(KEYS.PROFILE, { ...DEFAULT_PROFILE });
}

export function saveProfile(profile: PersonalityProfile): void {
  setItem(KEYS.PROFILE, profile);
}

// --- Chat History ---

export function getChatHistory(): ChatMessage[] {
  return getItem<ChatMessage[]>(KEYS.CHAT_HISTORY, []);
}

export function saveChatMessage(message: ChatMessage): void {
  const history = getChatHistory();
  history.push(message);
  // Keep last 100 messages
  if (history.length > 100) {
    history.splice(0, history.length - 100);
  }
  setItem(KEYS.CHAT_HISTORY, history);
}

export function clearChatHistory(): void {
  setItem(KEYS.CHAT_HISTORY, []);
}

// --- Utility ---

export function clearAllData(): void {
  if (typeof window === 'undefined') return;
  Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
}
