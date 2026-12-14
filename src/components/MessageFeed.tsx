import React, { useEffect, useRef } from 'react';
import { Hash, Smile } from 'lucide-react';
import { MessageItem } from '../firebase';
import { formatDiscordTimestamp, parseMessageSegments } from '../utils/chatUtils';

interface MessageFeedProps {
  messages: MessageItem[];
  channelName: string;
  channelTopic?: string;
  currentUserId: string;
  onReact: (messageId: string, emoji: string, currentReactions?: Record<string, string[]>) => void;
  searchQuery: string;
}

const QUICK_EMOJIS = ['👍', '❤️', '😂', '🔥', '🚀', '🎉'];

export const MessageFeed: React.FC<MessageFeedProps> = ({
  messages,
  channelName,
  channelTopic,
  currentUserId,
  onReact,
  searchQuery,
}) => {
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on initial load or new message
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, channelName]);

  const filteredMessages = searchQuery
    ? messages.filter(
        (m) =>
          m.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.userName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : messages;

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto px-4 py-4 space-y-4 text-[#dbdee1] flex flex-col"
    >
      {/* Channel Welcome Banner */}
      {!searchQuery && (
        <div className="pt-8 pb-4 border-b border-[#35373c]/50 mb-2 select-none">
          <div className="w-16 h-16 rounded-full bg-[#35373c] flex items-center justify-center text-white mb-3 shadow-inner">
            <Hash className="w-10 h-10 text-[#dbdee1]" />
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">
            Welcome to #{channelName}!
          </h2>
          <p className="text-sm text-[#949ba4] mt-1">
            This is the start of the #{channelName} channel.{' '}
            {channelTopic ? channelTopic : 'Send the first message to get the party started!'}
          </p>
        </div>
      )}

      {/* Search status if active */}
      {searchQuery && (
        <div className="bg-[#2b2d31] p-3 rounded text-xs text-[#949ba4] flex items-center justify-between">
          <span>
            Showing results for <strong className="text-white">"{searchQuery}"</strong> (
            {filteredMessages.length} found)
          </span>
        </div>
      )}

      {/* Messages Stream */}
      {filteredMessages.length === 0 && searchQuery ? (
        <div className="text-center py-12 text-[#949ba4] text-sm">
          No messages found matching your search.
        </div>
      ) : (
        filteredMessages.map((msg, index) => {
          const isCurrentUser = msg.userId === currentUserId;
          const reactions = msg.reactions || {};
          const reactionKeys = Object.keys(reactions);

          return (
            <div
              key={msg.id || index}
              className="relative group flex items-start gap-4 -mx-4 px-4 py-1.5 hover:bg-[#2e3035]/60 rounded transition-colors"
            >
              {/* Avatar */}
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 shadow mt-0.5 select-none"
                style={{ backgroundColor: msg.userAvatar || '#5865F2' }}
              >
                {msg.userName.slice(0, 2).toUpperCase()}
              </div>

              {/* Message Body */}
              <div className="flex-1 min-w-0">
                {/* Header (Username & Time) */}
                <div className="flex items-baseline gap-2 mb-1">
                  <span
                    className={`font-medium text-sm hover:underline cursor-pointer select-none ${
                      isCurrentUser ? 'text-[#5865F2]' : 'text-white'
                    }`}
                  >
                    {msg.userName}
                  </span>
                  <span className="text-[11px] text-[#949ba4] select-none">
                    {formatDiscordTimestamp(msg.createdAt)}
                  </span>
                </div>

                {/* Text Content */}
                <div className="text-sm leading-relaxed text-[#dbdee1] break-words whitespace-pre-wrap">
                  {parseMessageSegments(msg.content).map((segment, sIdx) => {
                    if (segment.type === 'mention') {
                      return (
                        <span
                          key={sIdx}
                          className="bg-[#5865F2]/20 text-[#c9cdfb] font-medium px-1 py-0.5 rounded hover:bg-[#5865F2]/40 transition-colors"
                        >
                          {segment.value}
                        </span>
                      );
                    }
                    if (segment.type === 'code') {
                      return (
                        <code
                          key={sIdx}
                          className="bg-[#1e1f22] text-[#f2f3f5] font-mono text-xs px-1.5 py-0.5 rounded border border-[#2b2d31]"
                        >
                          {segment.value}
                        </code>
                      );
                    }
                    if (segment.type === 'link') {
                      return (
                        <a
                          key={sIdx}
                          href={segment.value}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#00a8fc] hover:underline"
                        >
                          {segment.value}
                        </a>
                      );
                    }
                    return <span key={sIdx}>{segment.value}</span>;
                  })}
                </div>

                {/* Reactions list */}
                {reactionKeys.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {reactionKeys.map((emoji) => {
                      const userList = reactions[emoji] || [];
                      const count = userList.length;
                      if (count === 0) return null;
                      const hasReacted = userList.includes(currentUserId);

                      return (
                        <button
                          key={emoji}
                          onClick={() => onReact(msg.id, emoji, reactions)}
                          aria-label={`React with ${emoji}, currently ${count}`}
                          className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-xs transition-colors border select-none ${
                            hasReacted
                              ? 'bg-[#5865F2]/20 border-[#5865F2] text-[#c9cdfb]'
                              : 'bg-[#2b2d31] border-[#383a40] text-[#b5bac1] hover:bg-[#35373c]'
                          }`}
                        >
                          <span>{emoji}</span>
                          <span className="font-semibold text-[11px]">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Hover Quick Actions Bar */}
              <div className="absolute right-4 -top-3 hidden group-hover:flex items-center bg-[#313338] border border-[#232428] rounded shadow-lg px-1 py-0.5 gap-0.5 z-10">
                {QUICK_EMOJIS.slice(0, 4).map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => onReact(msg.id, emoji, reactions)}
                    aria-label={`React with ${emoji}`}
                    className="p-1 hover:bg-[#35373c] rounded text-sm transition-transform hover:scale-125"
                  >
                    {emoji}
                  </button>
                ))}
                <button
                  onClick={() => onReact(msg.id, '🎉', reactions)}
                  aria-label="Add reaction"
                  className="p-1 hover:bg-[#35373c] rounded text-[#949ba4] hover:text-white transition-colors"
                >
                  <Smile className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })
      )}

      <div ref={scrollEndRef} />
    </div>
  );
};
