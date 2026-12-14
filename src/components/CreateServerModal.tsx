import React, { useState } from 'react';
import { X, Sparkles, Check } from 'lucide-react';
import { DISCORD_AVATAR_COLORS } from '../utils/chatUtils';

interface CreateServerModalProps {
  onClose: () => void;
  onCreateServer: (name: string, iconColor: string) => Promise<void>;
  userName: string;
}

export const CreateServerModal: React.FC<CreateServerModalProps> = ({
  onClose,
  onCreateServer,
  userName,
}) => {
  const defaultServerName = `${userName}'s server`;
  const [serverName, setServerName] = useState(defaultServerName);
  const [selectedColor, setSelectedColor] = useState('#5865F2');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = serverName.trim();
    if (!trimmed) {
      setError('Server name is required.');
      return;
    }
    if (trimmed.length < 2) {
      setError('Server name must be at least 2 characters.');
      return;
    }
    if (trimmed.length > 50) {
      setError('Server name cannot exceed 50 characters.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onCreateServer(trimmed, selectedColor);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to create server');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInitials = (text: string) => {
    return text
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'DC';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-server-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md rounded-lg bg-[#313338] shadow-2xl border border-[#3f4147] text-[#dbdee1] overflow-hidden">
        {/* Header */}
        <div className="p-6 text-center relative border-b border-[#232428]">
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute right-4 top-4 text-[#949ba4] hover:text-white p-1 rounded"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 id="create-server-title" className="text-2xl font-bold text-white tracking-tight">
            Create Your Server
          </h2>
          <p className="text-xs text-[#949ba4] mt-1.5 px-4">
            Your server is where you and your friends hang out. Make yours and start talking.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">
            {/* Server Icon & Color Preview */}
            <div className="flex flex-col items-center justify-center">
              <div
                className="w-20 h-20 rounded-[28px] flex items-center justify-center text-white text-2xl font-bold shadow-xl transition-all hover:scale-105 mb-3"
                style={{ backgroundColor: selectedColor }}
              >
                {getInitials(serverName)}
              </div>
              <p className="text-[11px] text-[#949ba4] font-medium">Select an icon color</p>
              <div className="flex items-center gap-2 mt-2">
                {DISCORD_AVATAR_COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    aria-label={`Select server color ${col}`}
                    onClick={() => setSelectedColor(col)}
                    className="w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 focus:outline-none"
                    style={{ backgroundColor: col }}
                  >
                    {selectedColor === col && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Server Name Input */}
            <div>
              <label
                htmlFor="server-name-input"
                className="block text-xs font-bold uppercase tracking-wider text-[#b5bac1] mb-2"
              >
                Server Name <span className="text-[#f23f43]">*</span>
              </label>
              <input
                id="server-name-input"
                type="text"
                value={serverName}
                onChange={(e) => {
                  setServerName(e.target.value);
                  if (error) setError(null);
                }}
                maxLength={50}
                autoFocus
                className="w-full rounded bg-[#1e1f22] border border-[#232428] px-3.5 py-2.5 text-white placeholder-[#80848e] focus:border-[#5865F2] focus:outline-none transition-colors text-sm"
              />
              {error && <p className="text-xs text-[#f23f43] mt-1.5 font-medium">{error}</p>}
            </div>
          </div>

          {/* Footer */}
          <div className="bg-[#2b2d31] px-6 py-4 flex items-center justify-between border-t border-[#232428]">
            <button
              type="button"
              onClick={onClose}
              className="text-sm font-medium text-white hover:underline"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#5865F2] hover:bg-[#4752c4] text-white text-sm font-semibold px-6 py-2.5 rounded transition-colors shadow"
            >
              {isSubmitting ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
