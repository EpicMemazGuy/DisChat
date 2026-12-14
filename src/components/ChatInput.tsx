import React, { useState, useRef, useEffect } from 'react';
import { PlusCircle, Smile, Send, Image, Sparkles } from 'lucide-react';

interface ChatInputProps {
  channelName: string;
  onSendMessage: (content: string) => Promise<void>;
  disabled?: boolean;
}

const EMOJI_LIST = [
  '😀', '😂', '🔥', '🚀', '🎉', '👍', '❤️', '💯',
  '💀', '🤖', '🎮', '🍕', '⚡', '💎', '✨', '👋',
  '😎', '🥳', '🙌', '👀', '🤯', '🍿', '💡', '🏆',
];

export const ChatInput: React.FC<ChatInputProps> = ({
  channelName,
  onSendMessage,
  disabled = false,
}) => {
  const [content, setContent] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  // Close emoji picker on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    }
    if (showEmojiPicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEmojiPicker]);

  const handleSend = async () => {
    const trimmed = content.trim();
    if (!trimmed || isSending || disabled) return;

    try {
      setIsSending(true);
      await onSendMessage(trimmed);
      setContent('');
      if (inputRef.current) {
        inputRef.current.style.height = 'auto';
      }
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const addEmoji = (emoji: string) => {
    setContent((prev) => prev + emoji);
    setShowEmojiPicker(false);
    inputRef.current?.focus();
  };

  return (
    <div className="px-4 pb-6 pt-1 select-none relative">
      {/* Emoji Picker Popover */}
      {showEmojiPicker && (
        <div
          ref={pickerRef}
          className="absolute bottom-20 right-8 z-30 w-72 rounded-lg bg-[#2b2d31] border border-[#383a40] p-3 shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-150"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#383a40] text-xs font-semibold text-[#b5bac1]">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#5865F2]" /> Quick Emojis
            </span>
            <button
              onClick={() => setShowEmojiPicker(false)}
              className="hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-6 gap-1 max-h-48 overflow-y-auto">
            {EMOJI_LIST.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => addEmoji(emoji)}
                className="w-9 h-9 flex items-center justify-center rounded hover:bg-[#35373c] text-xl transition-transform hover:scale-125 focus:outline-none"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Input Box */}
      <div className="bg-[#383a40] rounded-lg px-4 py-2.5 flex items-center gap-3 focus-within:ring-1 focus-within:ring-[#5865F2] transition-all">
        {/* Attachment button */}
        <button
          type="button"
          aria-label="Upload files"
          onClick={() => {
            setContent((prev) => (prev ? `${prev} 📎 [attachment.png]` : '📎 [attachment.png] '));
            inputRef.current?.focus();
          }}
          className="p-1 rounded-full text-[#b5bac1] hover:text-white transition-colors shrink-0"
          title="Attach image or file"
        >
          <PlusCircle className="w-5 h-5 fill-[#4e5058] text-[#383a40] hover:fill-[#dbdee1]" />
        </button>

        {/* Text Area */}
        <textarea
          ref={inputRef}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            // auto adjust height up to 120px
            e.target.style.height = 'auto';
            e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
          }}
          onKeyDown={handleKeyDown}
          placeholder={`Message #${channelName}`}
          rows={1}
          maxLength={2000}
          disabled={disabled || isSending}
          className="w-full bg-transparent text-[#dbdee1] placeholder-[#80848e] text-sm focus:outline-none resize-none max-h-32 leading-5"
        />

        {/* Right tools (Emoji picker & Send) */}
        <div className="flex items-center gap-1 shrink-0 text-[#b5bac1]">
          {content.length > 1800 && (
            <span className="text-[10px] text-[#f23f43] font-mono mr-1">
              {2000 - content.length}
            </span>
          )}

          <button
            type="button"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            aria-label="Toggle emoji picker"
            className="p-1.5 rounded hover:bg-[#35373c] hover:text-white transition-colors"
          >
            <Smile className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleSend}
            disabled={!content.trim() || isSending || disabled}
            aria-label="Send message"
            className={`p-1.5 rounded transition-colors ${
              content.trim() && !isSending
                ? 'bg-[#5865F2] text-white hover:bg-[#4752c4] shadow'
                : 'text-[#4e5058] cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
