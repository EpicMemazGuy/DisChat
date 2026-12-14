import React, { useState } from 'react';
import { X, LogOut, Check } from 'lucide-react';
import { DISCORD_AVATAR_COLORS, validateUsername } from '../utils/chatUtils';

interface UserSettingsModalProps {
  currentUser: {
    id: string;
    name: string;
    avatar: string;
    status?: 'online' | 'idle' | 'dnd' | 'offline';
    customStatus?: string;
  };
  onClose: () => void;
  onSaveProfile: (updates: {
    name: string;
    avatar: string;
    status: 'online' | 'idle' | 'dnd' | 'offline';
    customStatus: string;
  }) => Promise<void>;
  onLogOut: () => void;
}

export const UserSettingsModal: React.FC<UserSettingsModalProps> = ({
  currentUser,
  onClose,
  onSaveProfile,
  onLogOut,
}) => {
  const [name, setName] = useState(currentUser.name);
  const [avatar, setAvatar] = useState(currentUser.avatar || '#5865F2');
  const [status, setStatus] = useState<'online' | 'idle' | 'dnd' | 'offline'>(
    currentUser.status || 'online'
  );
  const [customStatus, setCustomStatus] = useState(currentUser.customStatus || '');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = validateUsername(name);
    if (!val.valid) {
      setError(val.error || 'Invalid name');
      return;
    }

    try {
      setIsSaving(true);
      await onSaveProfile({
        name: name.trim(),
        avatar,
        status,
        customStatus: customStatus.trim(),
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-lg rounded-lg bg-[#313338] shadow-2xl border border-[#3f4147] text-[#dbdee1] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#232428]">
          <h2 id="user-settings-title" className="text-xl font-bold text-white tracking-tight">
            User Settings & Profile
          </h2>
          <button
            onClick={onClose}
            aria-label="Close settings"
            className="text-[#949ba4] hover:text-white p-1 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5 overflow-y-auto max-h-[80vh]">
          {/* Profile Preview Card */}
          <div className="bg-[#1e1f22] rounded-lg p-4 border border-[#232428] flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-bold shadow-md shrink-0"
              style={{ backgroundColor: avatar }}
            >
              {name.slice(0, 2).toUpperCase() || 'DC'}
            </div>
            <div>
              <p className="text-base font-bold text-white leading-tight">{name || 'Your Name'}</p>
              <p className="text-xs text-[#949ba4] mt-0.5">
                {customStatus ? `"${customStatus}"` : 'Discord Citizen'}
              </p>
            </div>
          </div>

          {/* Display Name */}
          <div>
            <label htmlFor="settings-name-input" className="block text-xs font-bold uppercase tracking-wider text-[#b5bac1] mb-2">
              Display Name
            </label>
            <input
              id="settings-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              maxLength={32}
              className="w-full rounded bg-[#1e1f22] border border-[#232428] px-3.5 py-2 text-white placeholder-[#80848e] focus:border-[#5865F2] focus:outline-none transition-colors text-sm"
            />
            {error && <p className="text-xs text-[#f23f43] mt-1.5 font-medium">{error}</p>}
          </div>

          {/* Custom Status */}
          <div>
            <label htmlFor="settings-status-input" className="block text-xs font-bold uppercase tracking-wider text-[#b5bac1] mb-2">
              Custom Status
            </label>
            <input
              id="settings-status-input"
              type="text"
              value={customStatus}
              onChange={(e) => setCustomStatus(e.target.value)}
              placeholder="e.g. Vibing to lofi beats"
              maxLength={100}
              className="w-full rounded bg-[#1e1f22] border border-[#232428] px-3.5 py-2 text-white placeholder-[#80848e] focus:border-[#5865F2] focus:outline-none transition-colors text-sm"
            />
          </div>

          {/* Presence Status */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#b5bac1] mb-2">
              Presence Status
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'online', label: 'Online', color: 'bg-[#23a55a]' },
                { id: 'idle', label: 'Idle', color: 'bg-[#f0b232]' },
                { id: 'dnd', label: 'Do Not Disturb', color: 'bg-[#f23f43]' },
                { id: 'offline', label: 'Invisible', color: 'bg-[#80848e]' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStatus(s.id as any)}
                  className={`flex items-center gap-2 p-2.5 rounded border text-xs font-medium transition-colors ${
                    status === s.id
                      ? 'bg-[#35373c] border-[#5865F2] text-white'
                      : 'bg-[#2b2d31] border-[#383a40] text-[#949ba4] hover:text-white'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${s.color}`} />
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Avatar Color */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#b5bac1] mb-2">
              Avatar Color
            </label>
            <div className="flex items-center gap-2">
              {DISCORD_AVATAR_COLORS.map((col) => (
                <button
                  key={col}
                  type="button"
                  aria-label={`Select avatar color ${col}`}
                  onClick={() => setAvatar(col)}
                  className="w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110 focus:outline-none"
                  style={{ backgroundColor: col }}
                >
                  {avatar === col && <Check className="w-4 h-4 text-white stroke-[3]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Account Actions */}
          <div className="pt-2 border-t border-[#232428] flex items-center justify-between">
            <button
              type="button"
              onClick={onLogOut}
              className="flex items-center gap-1.5 text-xs text-[#f23f43] hover:underline p-1"
            >
              <LogOut className="w-3.5 h-3.5" /> Switch / Log Out
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-medium text-white hover:underline px-3 py-1.5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="bg-[#5865F2] hover:bg-[#4752c4] text-white text-xs font-semibold px-4 py-2 rounded transition-colors shadow"
              >
                {isSaving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
