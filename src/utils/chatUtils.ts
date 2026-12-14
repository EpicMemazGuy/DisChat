export interface ParsedSegment {
  type: 'text' | 'mention' | 'code' | 'link';
  value: string;
}

export const DISCORD_AVATAR_COLORS = [
  '#5865F2', // Discord Blurple
  '#57F287', // Green
  '#FEE75C', // Yellow
  '#EB459E', // Fuchsia
  '#ED4245', // Red
  '#9B59B6', // Purple
  '#1ABC9C', // Teal
  '#E67E22', // Orange
];

export function validateUsername(name: string): { valid: boolean; error?: string } {
  const trimmed = name.trim();
  if (trimmed.length < 2) {
    return { valid: false, error: 'Username must be at least 2 characters.' };
  }
  if (trimmed.length > 32) {
    return { valid: false, error: 'Username cannot exceed 32 characters.' };
  }
  if (/[<>{}]/.test(trimmed)) {
    return { valid: false, error: 'Username cannot contain HTML tags or brackets.' };
  }
  return { valid: true };
}

export function cleanChannelName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32);
}

export function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % DISCORD_AVATAR_COLORS.length;
  return DISCORD_AVATAR_COLORS[index];
}

export function formatDiscordTimestamp(timestamp: any): string {
  if (!timestamp) return 'Just now';
  let date: Date;
  if (timestamp.toDate && typeof timestamp.toDate === 'function') {
    date = timestamp.toDate();
  } else if (timestamp instanceof Date) {
    date = timestamp;
  } else if (typeof timestamp === 'number' || typeof timestamp === 'string') {
    date = new Date(timestamp);
  } else {
    return 'Just now';
  }

  if (isNaN(date.getTime())) return 'Just now';

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (isToday) {
    return `Today at ${timeStr}`;
  } else if (isYesterday) {
    return `Yesterday at ${timeStr}`;
  } else {
    return `${date.toLocaleDateString([], { month: '2-digit', day: '2-digit', year: 'numeric' })} ${timeStr}`;
  }
}

export function parseMessageSegments(text: string): ParsedSegment[] {
  if (!text) return [];

  // Match mentions (@someone), code blocks (`code`), or URLs
  const regex = /(@[a-zA-Z0-9_\-\s]{1,32}\b|`[^`]+`|https?:\/\/[^\s]+)/g;
  const segments: ParsedSegment[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      segments.push({
        type: 'text',
        value: text.substring(lastIdx, match.index),
      });
    }

    const matchedStr = match[0];
    if (matchedStr.startsWith('@')) {
      segments.push({ type: 'mention', value: matchedStr });
    } else if (matchedStr.startsWith('`') && matchedStr.endsWith('`')) {
      segments.push({ type: 'code', value: matchedStr.slice(1, -1) });
    } else if (matchedStr.startsWith('http')) {
      segments.push({ type: 'link', value: matchedStr });
    } else {
      segments.push({ type: 'text', value: matchedStr });
    }

    lastIdx = regex.lastIndex;
  }

  if (lastIdx < text.length) {
    segments.push({
      type: 'text',
      value: text.substring(lastIdx),
    });
  }

  return segments;
}
