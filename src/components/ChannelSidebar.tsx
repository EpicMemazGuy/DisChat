import React, { useState } from 'react';
import {
  Hash,
  Volume2,
  ChevronDown,
  ChevronRight,
  Plus,
  Mic,
  MicOff,
  Headphones,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ChannelItem, ServerItem } from '../firebase';

interface ChannelSidebarProps {
  server?: ServerItem | null;
  channels: ChannelItem[];
  activeChannelId: string;
  onSelectChannel: (channelId: string) => void;
  onOpenCreateChannel: () => void;
  onDeleteServer?: (serverId: string) => void;
  currentUser: {
    id: string;
    name: string;
    avatar: string;
  };
  onOpenSettings: () => void;
}

export const ChannelSidebar: React.FC<ChannelSidebarProps> = ({
  server,
  channels,
  activeChannelId,
  onSelectChannel,
  onOpenCreateChannel,
  onDeleteServer,
  currentUser,
  onOpenSettings,
}) => {
  const [textCollapsed, setTextCollapsed] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [showServerMenu, setShowServerMenu] = useState(false);

  const isOwner = server?.ownerId === currentUser.id;

  return (
    <aside
      aria-label="Channels"
      className="w-60 bg-[#2b2d31] flex flex-col select-none shrink-0 border-r border-[#1f2023] z-10"
    >
      {/* Server Header Dropdown */}
      <div className="relative">
        <button
          onClick={() => setShowServerMenu(!showServerMenu)}
          aria-label="Server options"
          className="w-full h-12 border-b border-[#1f2023] px-4 flex items-center justify-between font-bold text-white hover:bg-[#35373c] transition-colors shadow-sm"
        >
          <span className="truncate flex items-center gap-1.5 text-sm font-semibold tracking-wide">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: server?.icon || '#5865F2' }}
            />
            <span className="truncate">{server?.name || 'No Server Selected'}</span>
          </span>
          <ChevronDown className="w-4 h-4 text-[#949ba4] shrink-0" />
        </button>

        {/* Server Dropdown Menu */}
        {showServerMenu && (
          <div className="absolute top-12 left-2 right-2 bg-[#111214] border border-[#232428] rounded-md shadow-2xl p-1.5 z-50 text-xs">
            <button
              onClick={() => {
                setShowServerMenu(false);
                onOpenCreateChannel();
              }}
              className="w-full text-left px-2 py-1.5 rounded hover:bg-[#5865F2] hover:text-white text-[#dbdee1] flex items-center justify-between"
            >
              <span>Create Channel</span>
              <Plus className="w-3.5 h-3.5" />
            </button>
            {isOwner && server && onDeleteServer && (
              <button
                onClick={() => {
                  setShowServerMenu(false);
                  if (confirm(`Are you sure you want to delete server "${server.name}"?`)) {
                    onDeleteServer(server.id);
                  }
                }}
                className="w-full text-left px-2 py-1.5 rounded hover:bg-[#f23f43] hover:text-white text-[#f23f43] flex items-center justify-between mt-1"
              >
                <span>Delete Server</span>
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Channels Scroll Area */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
        {/* TEXT CHANNELS CATEGORY */}
        <div>
          <div className="flex items-center justify-between px-2 text-[#949ba4] hover:text-[#dbdee1] transition-colors mb-1">
            <button
              onClick={() => setTextCollapsed(!textCollapsed)}
              aria-label="Toggle text channels"
              className="flex items-center gap-1 text-[11px] font-bold tracking-wider uppercase"
            >
              {textCollapsed ? (
                <ChevronRight className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
              <span>Text Channels</span>
            </button>
            <button
              onClick={onOpenCreateChannel}
              aria-label="Create Channel"
              className="p-1 hover:text-white transition-colors"
              title="Create Channel"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {!textCollapsed && (
            <div className="space-y-0.5">
              {channels.length === 0 ? (
                <div className="px-2 py-2 text-xs text-[#949ba4]">
                  No channels yet.{' '}
                  <button
                    onClick={onOpenCreateChannel}
                    className="text-[#5865F2] hover:underline font-medium"
                  >
                    Create one
                  </button>
                </div>
              ) : (
                channels.map((ch) => {
                  const isActive = ch.id === activeChannelId;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => onSelectChannel(ch.id)}
                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors group ${
                        isActive
                          ? 'bg-[#35373c] text-white font-medium'
                          : 'text-[#949ba4] hover:bg-[#35373c]/50 hover:text-[#dbdee1]'
                      }`}
                    >
                      <Hash
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-white' : 'text-[#80848e] group-hover:text-[#dbdee1]'
                        }`}
                      />
                      <span className="truncate">{ch.name}</span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom User Bar */}
      <div className="h-14 bg-[#232428] px-2 flex items-center justify-between border-t border-[#1f2023]">
        <button
          onClick={onOpenSettings}
          aria-label="User settings"
          className="flex items-center gap-2 p-1 rounded hover:bg-[#35373c] transition-colors flex-1 min-w-0 mr-1 text-left"
        >
          {/* Avatar with online dot */}
          <div className="relative shrink-0">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shadow"
              style={{ backgroundColor: currentUser.avatar || '#5865F2' }}
            >
              {currentUser.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#23a55a] border-2 border-[#232428]" />
          </div>

          <div className="truncate min-w-0">
            <p className="text-xs font-semibold text-white truncate leading-tight">
              {currentUser.name}
            </p>
            <p className="text-[10px] text-[#949ba4] leading-tight">Online</p>
          </div>
        </button>

        {/* Quick User Controls */}
        <div className="flex items-center text-[#b5bac1]">
          <button
            onClick={() => setIsMuted(!isMuted)}
            aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
            className={`p-1.5 rounded hover:bg-[#35373c] hover:text-white transition-colors ${
              isMuted ? 'text-[#f23f43]' : ''
            }`}
          >
            {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setIsDeafened(!isDeafened)}
            aria-label={isDeafened ? 'Undeafen audio' : 'Deafen audio'}
            className={`p-1.5 rounded hover:bg-[#35373c] hover:text-white transition-colors ${
              isDeafened ? 'text-[#f23f43]' : ''
            }`}
          >
            <Headphones className="w-4 h-4" />
          </button>
          <button
            onClick={onOpenSettings}
            aria-label="Edit Profile & Settings"
            className="p-1.5 rounded hover:bg-[#35373c] hover:text-white transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
