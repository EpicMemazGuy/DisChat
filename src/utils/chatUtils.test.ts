import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateUsername,
  cleanChannelName,
  getAvatarColor,
  formatDiscordTimestamp,
  parseMessageSegments,
  DISCORD_AVATAR_COLORS,
} from './chatUtils';

test('validateUsername validates valid and invalid names', () => {
  assert.equal(validateUsername('Bob').valid, true);
  assert.equal(validateUsername('a').valid, false);
  assert.equal(validateUsername('').valid, false);
  assert.equal(validateUsername('   ').valid, false);
  assert.equal(validateUsername('<script>').valid, false);
  assert.equal(validateUsername('CoolGamer123').valid, true);
  assert.equal(validateUsername('a'.repeat(33)).valid, false);
});

test('cleanChannelName formats channels properly', () => {
  assert.equal(cleanChannelName('General Chat'), 'general-chat');
  assert.equal(cleanChannelName('Dev & Code!'), 'dev--code');
  assert.equal(cleanChannelName('Music_Lounge'), 'music_lounge');
});

test('getAvatarColor returns a consistent Discord color', () => {
  const color1 = getAvatarColor('Alice');
  const color2 = getAvatarColor('Alice');
  assert.equal(color1, color2);
  assert.ok(DISCORD_AVATAR_COLORS.includes(color1));
});

test('formatDiscordTimestamp handles valid dates', () => {
  const now = new Date();
  const res = formatDiscordTimestamp(now);
  assert.ok(res.startsWith('Today at'));

  assert.equal(formatDiscordTimestamp(null), 'Just now');
  assert.equal(formatDiscordTimestamp(undefined), 'Just now');
});

test('parseMessageSegments correctly parses text, mentions, code and links', () => {
  const text = 'Hey @Jakub, check `console.log()` at https://discord.com';
  const segments = parseMessageSegments(text);

  assert.ok(segments.length > 0);
  assert.equal(segments[0].type, 'text');
  assert.equal(segments[1].type, 'mention');
  assert.equal(segments[1].value, '@Jakub');
  assert.equal(segments[3].type, 'code');
  assert.equal(segments[3].value, 'console.log()');
  assert.equal(segments[5].type, 'link');
  assert.equal(segments[5].value, 'https://discord.com');
});
