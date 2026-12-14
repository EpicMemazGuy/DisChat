import React from 'react';
import { MessageSquare, Plus, Compass } from 'lucide-react';
import { ServerItem } from '../firebase';

interface ServerRailProps {
  servers: ServerItem[];
  activeServerId?: string | null;
  onSelectServer: (serverId: string) => void;
  onOpenCreateServer: () => void;
}

export const ServerRail: React.FC<ServerRailProps> = ({
  servers,
  activeServerId,
  onSelectServer,
  onOpenCreateServer,
}) => {
  const getInitials = (text: string) => {
    return text
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 3)
      .toUpperCase() || 'SRV';
  };

  return (
    <aside
      aria-label="Servers"
      className="w-[72px] bg-[#1e1f22] flex flex-col items-center py-3 gap-2 select-none shrink-0 z-20 border-r border-[#1a1b1e]"
    >
      {/* Discord Home Button */}
      <div className="relative group flex items-center justify-center w-full">
        <div
          className={`absolute left-0 w-1 bg-white rounded-r transition-all duration-200 ${
            !activeServerId ? 'h-10' : 'h-0 group-hover:h-5'
          }`}
        />
        <button
          onClick={() => {
            if (servers.length > 0) onSelectServer(servers[0].id);
          }}
          aria-label="Direct Messages"
          title="Direct Messages"
          className="w-12 h-12 rounded-2xl bg-[#5865F2] hover:bg-[#5865F2] text-white flex items-center justify-center transition-all duration-200 shadow-md group-hover:rounded-2xl"
        >
          <MessageSquare className="w-6 h-6 fill-current" />
        </button>
      </div>

      {/* Divider */}
      <div className="w-8 h-[2px] bg-[#35363c] rounded my-0.5" />

      {/* Real User-Created Servers */}
      <div className="flex-1 w-full flex flex-col items-center gap-2 overflow-y-auto overflow-x-hidden">
        {servers.map((server) => {
          const isActive = server.id === activeServerId;
          return (
            <div
              key={server.id}
              className="relative group flex items-center justify-center w-full"
            >
              {/* Active / Hover Indicator Pill */}
              <div
                className={`absolute left-0 w-1 bg-white rounded-r transition-all duration-200 ${
                  isActive ? 'h-10' : 'h-0 group-hover:h-5'
                }`}
              />

              <button
                onClick={() => onSelectServer(server.id)}
                aria-label={server.name}
                title={server.name}
                className={`w-12 h-12 font-bold text-white flex items-center justify-center transition-all duration-200 shadow ${
                  isActive
                    ? 'rounded-2xl ring-2 ring-white/50'
                    : 'rounded-[24px] hover:rounded-2xl'
                }`}
                style={{ backgroundColor: server.icon || '#5865F2' }}
              >
                <span className="text-xs tracking-wider">{getInitials(server.name)}</span>
              </button>
            </div>
          );
        })}

        {/* Add Server Button */}
        <div className="relative group flex items-center justify-center w-full">
          <button
            onClick={onOpenCreateServer}
            aria-label="Add a Server"
            title="Create a Server"
            className="w-12 h-12 rounded-[24px] bg-[#313338] hover:bg-[#23a55a] text-[#23a55a] hover:text-white flex items-center justify-center transition-all duration-200 hover:rounded-2xl shadow"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </aside>
  );
};
