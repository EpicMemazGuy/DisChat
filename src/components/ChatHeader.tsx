import React from 'react';
import { Hash, Bell, Pin, Users, Search, Menu } from 'lucide-react';
import { ChannelItem } from '../firebase';

interface ChatHeaderProps {
  channel?: ChannelItem;
  showMemberList: boolean;
  onToggleMemberList: () => void;
  onOpenMobileSidebar?: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  channel,
  showMemberList,
  onToggleMemberList,
  onOpenMobileSidebar,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <header className="h-12 border-b border-[#1f2023] px-4 flex items-center justify-between bg-[#313338] text-[#dbdee1] select-none shrink-0 shadow-sm z-10">
      {/* Left: Mobile hamburger & Channel details */}
      <div className="flex items-center gap-2 min-w-0">
        {onOpenMobileSidebar && (
          <button
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation sidebar"
            className="md:hidden p-1.5 rounded hover:bg-[#35373c] text-[#949ba4] hover:text-white transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <Hash className="w-6 h-6 text-[#80848e] shrink-0" />
        <h1 className="font-semibold text-white text-base truncate">
          {channel?.name || 'general'}
        </h1>

        {channel?.topic && (
          <>
            <div className="hidden sm:block w-[1px] h-4 bg-[#4e5058] mx-2" />
            <p className="hidden sm:block text-xs text-[#949ba4] truncate max-w-xs md:max-w-md lg:max-w-lg">
              {channel.topic}
            </p>
          </>
        )}
      </div>

      {/* Right: Actions and search */}
      <div className="flex items-center gap-3">
        {/* Search Input */}
        <div className="relative hidden sm:block">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search"
            aria-label="Search messages"
            className="w-36 md:w-48 bg-[#1e1f22] text-xs text-white placeholder-[#80848e] px-2.5 py-1.5 pr-7 rounded transition-all focus:w-56 focus:outline-none focus:bg-[#111214]"
          />
          <Search className="w-3.5 h-3.5 text-[#80848e] absolute right-2 top-2 pointer-events-none" />
        </div>

        {/* Action Buttons */}
        <button
          aria-label="Notification Settings"
          title="Notification Settings"
          className="p-1.5 rounded hover:bg-[#35373c] text-[#b5bac1] hover:text-white transition-colors"
        >
          <Bell className="w-5 h-5" />
        </button>

        <button
          aria-label="Pinned Messages"
          title="Pinned Messages"
          className="p-1.5 rounded hover:bg-[#35373c] text-[#b5bac1] hover:text-white transition-colors"
        >
          <Pin className="w-5 h-5" />
        </button>

        <button
          onClick={onToggleMemberList}
          aria-label="Toggle Member List"
          title="Toggle Member List"
          className={`p-1.5 rounded hover:bg-[#35373c] transition-colors ${
            showMemberList ? 'text-white bg-[#35373c]' : 'text-[#b5bac1] hover:text-white'
          }`}
        >
          <Users className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
