import React, { useState } from 'react';
import { Hash, X } from 'lucide-react';
import { cleanChannelName } from '../utils/chatUtils';

interface CreateChannelModalProps {
  onClose: () => void;
  onCreateChannel: (name: string, topic: string) => Promise<void>;
}

export const CreateChannelModal: React.FC<CreateChannelModalProps> = ({
  onClose,
  onCreateChannel,
}) => {
  const [channelName, setChannelName] = useState('');
  const [channelTopic, setChannelTopic] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = cleanChannelName(channelName);
    if (!cleaned) {
      setError('Please provide a valid channel name.');
      return;
    }
    if (cleaned.length < 2) {
      setError('Channel name must be at least 2 characters.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onCreateChannel(cleaned, channelTopic.trim());
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to create channel.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-channel-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md rounded-lg bg-[#313338] shadow-2xl border border-[#3f4147] text-[#dbdee1] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 pb-2">
          <h2 id="create-channel-title" className="text-xl font-bold text-white tracking-tight">
            Create Channel
          </h2>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="text-[#949ba4] hover:text-white p-1 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-4 space-y-4">
            {/* Channel Type */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#b5bac1] mb-2">
                Channel Type
              </label>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-[#2b2d31] border border-[#383a40]">
                <Hash className="w-6 h-6 text-[#949ba4]" />
                <div>
                  <p className="text-sm font-semibold text-white">Text</p>
                  <p className="text-xs text-[#949ba4]">
                    Post images, stickers, opinions, and puns
                  </p>
                </div>
              </div>
            </div>

            {/* Channel Name */}
            <div>
              <label htmlFor="channel-name-input" className="block text-xs font-bold uppercase tracking-wider text-[#b5bac1] mb-2">
                Channel Name <span className="text-[#f23f43]">*</span>
              </label>
              <div className="relative flex items-center">
                <Hash className="w-4 h-4 text-[#80848e] absolute left-3 pointer-events-none" />
                <input
                  id="channel-name-input"
                  type="text"
                  value={channelName}
                  onChange={(e) => {
                    setChannelName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="new-channel"
                  autoFocus
                  maxLength={32}
                  className="w-full rounded bg-[#1e1f22] border border-[#232428] pl-9 pr-3 py-2 text-white placeholder-[#80848e] focus:border-[#5865F2] focus:outline-none transition-colors text-sm font-mono"
                />
              </div>
              {error && <p className="text-xs text-[#f23f43] mt-1.5 font-medium">{error}</p>}
            </div>

            {/* Channel Topic */}
            <div>
              <label htmlFor="channel-topic-input" className="block text-xs font-bold uppercase tracking-wider text-[#b5bac1] mb-2">
                Channel Topic (Optional)
              </label>
              <input
                id="channel-topic-input"
                type="text"
                value={channelTopic}
                onChange={(e) => setChannelTopic(e.target.value)}
                placeholder="What is this channel about?"
                maxLength={120}
                className="w-full rounded bg-[#1e1f22] border border-[#232428] px-3 py-2 text-white placeholder-[#80848e] focus:border-[#5865F2] focus:outline-none transition-colors text-sm"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="bg-[#2b2d31] px-4 py-3 flex items-center justify-end gap-3 border-t border-[#232428]">
            <button
              type="button"
              onClick={onClose}
              className="text-sm font-medium text-white hover:underline px-3 py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#5865F2] hover:bg-[#4752c4] text-white text-sm font-medium px-4 py-2 rounded transition-colors shadow"
            >
              {isSubmitting ? 'Creating...' : 'Create Channel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
