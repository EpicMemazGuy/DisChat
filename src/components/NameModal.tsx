import React, { useState } from 'react';
import { validateUsername, DISCORD_AVATAR_COLORS } from '../utils/chatUtils';
import { Sparkles, MessageSquare, Check } from 'lucide-react';

interface NameModalProps {
  onJoin: (name: string, avatarColor: string) => void;
  defaultName?: string;
  defaultColor?: string;
  isEditing?: boolean;
  onClose?: () => void;
}

const PRESET_NAMES = ['Wumpus', 'CyberKnight', 'NightOwl', 'PixelCoder', 'CosmicRay', 'Valkyrie'];

export const NameModal: React.FC<NameModalProps> = ({
  onJoin,
  defaultName = '',
  defaultColor = '#5865F2',
  isEditing = false,
  onClose,
}) => {
  const [name, setName] = useState(defaultName);
  const [selectedColor, setSelectedColor] = useState(defaultColor);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateUsername(name);
    if (!validation.valid) {
      setError(validation.error || 'Invalid name');
      return;
    }
    setError(null);
    onJoin(name.trim(), selectedColor);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md rounded-lg bg-[#313338] p-6 shadow-2xl border border-[#3f4147] text-[#dbdee1]">
        {/* Discord Logo & Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg mb-3"
            style={{ backgroundColor: selectedColor }}
          >
            <MessageSquare className="w-9 h-9 fill-current" />
          </div>
          <h2 id="modal-title" className="text-2xl font-bold text-white tracking-tight">
            {isEditing ? 'Edit Your Discord Profile' : 'Welcome to Discord!'}
          </h2>
          <p className="text-sm text-[#949ba4] mt-1">
            {isEditing
              ? 'Update your display name and avatar color.'
              : 'What should everyone call you in the server?'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="display-name" className="block text-xs font-bold uppercase tracking-wider text-[#b5bac1] mb-2">
              Display Name <span className="text-[#f23f43]">*</span>
            </label>
            <input
              id="display-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Wumpus, Alex, NeonRider"
              autoFocus
              maxLength={32}
              className="w-full rounded bg-[#1e1f22] border border-[#232428] px-3.5 py-2.5 text-white placeholder-[#80848e] focus:border-[#5865F2] focus:outline-none transition-colors text-sm"
            />
            {error && <p className="text-xs text-[#f23f43] mt-1.5 font-medium">{error}</p>}
          </div>

          {/* Quick suggestions */}
          {!isEditing && (
            <div>
              <p className="text-xs text-[#949ba4] mb-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#5865F2]" /> Quick suggestions:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_NAMES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setName(preset);
                      setError(null);
                    }}
                    className="text-xs px-2.5 py-1 rounded bg-[#2b2d31] hover:bg-[#35373c] text-[#dbdee1] border border-[#383a40] transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Avatar Color Picker */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#b5bac1] mb-2">
              Avatar Color
            </label>
            <div className="flex items-center gap-2">
              {DISCORD_AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Select avatar color ${color}`}
                  onClick={() => setSelectedColor(color)}
                  className="w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110 focus:outline-none"
                  style={{ backgroundColor: color }}
                >
                  {selectedColor === color && <Check className="w-4 h-4 text-white stroke-[3]" />}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3">
            {isEditing && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-4 rounded text-sm font-medium text-white hover:underline transition-colors"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded text-sm font-medium text-white bg-[#5865F2] hover:bg-[#4752c4] active:bg-[#3c45a5] transition-colors shadow-md"
            >
              {isEditing ? 'Save Changes' : 'Join Server'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
