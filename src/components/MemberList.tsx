import React from 'react';
import { PresenceUser } from '../firebase';
import { Users } from 'lucide-react';

interface MemberListProps {
  presenceUsers: PresenceUser[];
  currentUserId: string;
}

export const MemberList: React.FC<MemberListProps> = ({
  presenceUsers,
  currentUserId,
}) => {
  // Deduplicate and map real presence users
  const userMap = new Map<string, PresenceUser>();
  presenceUsers.forEach((u) => {
    userMap.set(u.userId, u);
  });

  const allMembers = Array.from(userMap.values());
  const onlineMembers = allMembers.filter((m) => m.status !== 'offline');
  const offlineMembers = allMembers.filter((m) => m.status === 'offline');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-[#23a55a]';
      case 'idle':
        return 'bg-[#f0b232]';
      case 'dnd':
        return 'bg-[#f23f43]';
      default:
        return 'bg-[#80848e]';
    }
  };

  return (
    <aside
      aria-label="Server Members"
      className="w-60 bg-[#2b2d31] flex flex-col select-none shrink-0 border-l border-[#1f2023] py-4 px-3 overflow-y-auto z-10"
    >
      {/* ONLINE SECTION - REAL PEOPLE ONLY */}
      <div className="mb-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#949ba4] px-2 mb-2 flex items-center justify-between">
          <span>Online — {onlineMembers.length}</span>
        </h3>

        {onlineMembers.length === 0 ? (
          <div className="px-2 py-3 text-xs text-[#949ba4] bg-[#232428] rounded border border-[#2b2d31]">
            <p className="font-semibold text-white mb-1 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#5865F2]" /> Real people only
            </p>
            <p>Waiting for users to connect...</p>
          </div>
        ) : (
          <div className="space-y-0.5">
            {onlineMembers.map((member) => {
              const isSelf = member.userId === currentUserId;
              return (
                <div
                  key={member.userId}
                  className="flex items-center gap-2.5 px-2 py-1.5 rounded hover:bg-[#35373c] transition-colors group cursor-pointer"
                >
                  {/* Avatar with live status indicator */}
                  <div className="relative shrink-0">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shadow"
                      style={{ backgroundColor: member.userAvatar || '#5865F2' }}
                    >
                      {member.userName.slice(0, 2).toUpperCase()}
                    </div>
                    <div
                      className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#2b2d31] ${getStatusColor(
                        member.status
                      )}`}
                    />
                  </div>

                  {/* Real Username & Badges */}
                  <div className="truncate min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-sm truncate font-medium ${
                          isSelf
                            ? 'text-[#5865F2] font-semibold'
                            : 'text-[#dbdee1] group-hover:text-white'
                        }`}
                      >
                        {member.userName}
                      </span>

                      {isSelf && (
                        <span className="bg-[#35373c] text-[#949ba4] text-[10px] font-bold px-1 rounded uppercase tracking-wider">
                          You
                        </span>
                      )}
                    </div>

                    {member.customStatus ? (
                      <p className="text-[11px] text-[#949ba4] truncate leading-tight">
                        {member.customStatus}
                      </p>
                    ) : (
                      <p className="text-[10px] text-[#949ba4] capitalize leading-tight">
                        {member.status}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* OFFLINE SECTION - ONLY REAL PEOPLE WHO WENT OFFLINE */}
      {offlineMembers.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#949ba4] px-2 mb-2">
            Offline — {offlineMembers.length}
          </h3>
          <div className="space-y-0.5 opacity-60">
            {offlineMembers.map((member) => (
              <div
                key={member.userId}
                className="flex items-center gap-2.5 px-2 py-1.5 rounded hover:bg-[#35373c] transition-colors cursor-pointer"
              >
                <div className="relative shrink-0">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shadow"
                    style={{ backgroundColor: member.userAvatar || '#5865F2' }}
                  >
                    {member.userName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#2b2d31] bg-[#80848e]" />
                </div>
                <div className="truncate min-w-0">
                  <span className="text-sm truncate font-medium text-[#949ba4]">
                    {member.userName}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
};
