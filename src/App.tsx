import React, { useState, useEffect } from 'react';
import {
  ServerItem,
  ChannelItem,
  MessageItem,
  PresenceUser,
  subscribeToServers,
  createManualServer,
  deleteManualServer,
  subscribeToChannels,
  createManualChannel,
  subscribeToMessages,
  subscribeToPresence,
  sendChatMessage,
  toggleMessageReaction,
  setPresenceStatus,
} from './firebase';
import { ServerRail } from './components/ServerRail';
import { ChannelSidebar } from './components/ChannelSidebar';
import { ChatHeader } from './components/ChatHeader';
import { MessageFeed } from './components/MessageFeed';
import { ChatInput } from './components/ChatInput';
import { MemberList } from './components/MemberList';
import { NameModal } from './components/NameModal';
import { CreateServerModal } from './components/CreateServerModal';
import { CreateChannelModal } from './components/CreateChannelModal';
import { UserSettingsModal } from './components/UserSettingsModal';
import { getAvatarColor } from './utils/chatUtils';
import { Plus, MessageSquare } from 'lucide-react';

interface UserState {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'idle' | 'dnd' | 'offline';
  customStatus?: string;
}

export default function App() {
  // Current user state
  const [currentUser, setCurrentUser] = useState<UserState | null>(() => {
    try {
      const saved = localStorage.getItem('dischat_user');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return null;
  });

  // Servers & channels state (NO hardcoded default server!)
  const [servers, setServers] = useState<ServerItem[]>([]);
  const [activeServerId, setActiveServerId] = useState<string | null>(null);

  const [channels, setChannels] = useState<ChannelItem[]>([]);
  const [activeChannelId, setActiveChannelId] = useState<string>('');

  // Messages state
  const [messages, setMessages] = useState<MessageItem[]>([]);

  // Real presence state (Real people only)
  const [presenceUsers, setPresenceUsers] = useState<PresenceUser[]>([]);

  // UI modals
  const [showMemberList, setShowMemberList] = useState(true);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [showCreateServerModal, setShowCreateServerModal] = useState(false);
  const [showCreateChannelModal, setShowCreateChannelModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Subscribe to Real User-Created Servers
  useEffect(() => {
    const unsub = subscribeToServers((liveServers) => {
      setServers(liveServers);
      if (liveServers.length > 0) {
        setActiveServerId((prev) => {
          if (prev && liveServers.some((s) => s.id === prev)) return prev;
          return liveServers[0].id;
        });
      } else {
        setActiveServerId(null);
      }
    });
    return () => {
      if (unsub) unsub();
    };
  }, []);

  // 2. Subscribe to Channels of the active server
  useEffect(() => {
    if (!activeServerId) {
      setChannels([]);
      setActiveChannelId('');
      return;
    }
    const unsub = subscribeToChannels(activeServerId, (liveChannels) => {
      setChannels(liveChannels);
      if (liveChannels.length > 0) {
        setActiveChannelId((prev) => {
          if (prev && liveChannels.some((c) => c.id === prev)) return prev;
          return liveChannels[0].id;
        });
      } else {
        setActiveChannelId('');
      }
    });
    return () => {
      if (unsub) unsub();
    };
  }, [activeServerId]);

  // 3. Subscribe to Messages for the active channel in the active server
  useEffect(() => {
    if (!activeServerId || !activeChannelId) {
      setMessages([]);
      return;
    }
    const unsub = subscribeToMessages(activeServerId, activeChannelId, (liveMessages) => {
      setMessages(liveMessages);
    });
    return () => {
      if (unsub) unsub();
    };
  }, [activeServerId, activeChannelId]);

  // 4. Subscribe to Real Presence
  useEffect(() => {
    const unsub = subscribeToPresence((livePresence) => {
      setPresenceUsers(livePresence);
    });
    return () => {
      if (unsub) unsub();
    };
  }, []);

  // 5. User heartbeat presence
  useEffect(() => {
    if (!currentUser) return;
    setPresenceStatus(currentUser, currentUser.status, currentUser.customStatus).catch(() => {});
    const interval = setInterval(() => {
      setPresenceStatus(currentUser, currentUser.status, currentUser.customStatus).catch(() => {});
    }, 45000);

    return () => {
      clearInterval(interval);
    };
  }, [currentUser]);

  // User Join
  const handleJoin = (name: string, avatarColor: string) => {
    const generatedId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newUser: UserState = {
      id: generatedId,
      name,
      avatar: avatarColor || getAvatarColor(name),
      status: 'online',
    };
    localStorage.setItem('dischat_user', JSON.stringify(newUser));
    setCurrentUser(newUser);
    setPresenceStatus(newUser, 'online').catch(() => {});
  };

  // User Profile Save
  const handleSaveProfile = async (updates: {
    name: string;
    avatar: string;
    status: 'online' | 'idle' | 'dnd' | 'offline';
    customStatus: string;
  }) => {
    if (!currentUser) return;
    const updatedUser: UserState = {
      ...currentUser,
      ...updates,
    };
    localStorage.setItem('dischat_user', JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
    await setPresenceStatus(updatedUser, updates.status, updates.customStatus);
  };

  // Logout / Switch
  const handleLogOut = () => {
    if (currentUser) {
      setPresenceStatus(currentUser, 'offline').catch(() => {});
    }
    localStorage.removeItem('dischat_user');
    setCurrentUser(null);
    setShowSettingsModal(false);
  };

  // Create Server Manually
  const handleCreateServer = async (name: string, iconColor: string) => {
    if (!currentUser) return;
    const newServer = await createManualServer(name, iconColor, currentUser);
    setActiveServerId(newServer.id);
  };

  // Delete Server
  const handleDeleteServer = async (serverId: string) => {
    await deleteManualServer(serverId);
    if (activeServerId === serverId) {
      const remaining = servers.filter((s) => s.id !== serverId);
      setActiveServerId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  // Create Channel Manually
  const handleCreateChannel = async (name: string, topic: string) => {
    if (!activeServerId) return;
    await createManualChannel(activeServerId, name, topic);
    setActiveChannelId(name);
  };

  // Send Message
  const handleSendMessage = async (content: string) => {
    if (!currentUser || !activeServerId || !activeChannelId) return;
    await sendChatMessage(activeServerId, activeChannelId, currentUser, content);
  };

  // React to Message
  const handleReact = async (
    messageId: string,
    emoji: string,
    currentReactions?: Record<string, string[]>
  ) => {
    if (!currentUser || !activeServerId || !activeChannelId) return;
    await toggleMessageReaction(
      activeServerId,
      activeChannelId,
      messageId,
      emoji,
      currentUser.id,
      currentReactions
    );
  };

  const activeServer = servers.find((s) => s.id === activeServerId) || null;
  const activeChannel = channels.find((c) => c.id === activeChannelId) || null;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#313338] text-[#dbdee1] font-sans antialiased">
      {/* 1. Name Modal if user not set */}
      {!currentUser && <NameModal onJoin={handleJoin} />}

      {/* 2. Create Server Modal */}
      {showCreateServerModal && currentUser && (
        <CreateServerModal
          onClose={() => setShowCreateServerModal(false)}
          onCreateServer={handleCreateServer}
          userName={currentUser.name}
        />
      )}

      {/* 3. Create Channel Modal */}
      {showCreateChannelModal && (
        <CreateChannelModal
          onClose={() => setShowCreateChannelModal(false)}
          onCreateChannel={handleCreateChannel}
        />
      )}

      {/* 4. User Settings Modal */}
      {showSettingsModal && currentUser && (
        <UserSettingsModal
          currentUser={currentUser}
          onClose={() => setShowSettingsModal(false)}
          onSaveProfile={handleSaveProfile}
          onLogOut={handleLogOut}
        />
      )}

      {/* Mobile Drawer Backdrop */}
      {showMobileSidebar && (
        <div
          onClick={() => setShowMobileSidebar(false)}
          className="md:hidden fixed inset-0 z-30 bg-black/70 backdrop-blur-xs"
        />
      )}

      {/* Left Server Rail & Channel Sidebar (Responsive Drawer on mobile) */}
      <div
        className={`fixed inset-y-0 left-0 z-40 flex transition-transform duration-200 ease-in-out md:static md:translate-x-0 ${
          showMobileSidebar ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <ServerRail
          servers={servers}
          activeServerId={activeServerId}
          onSelectServer={(srvId) => {
            setActiveServerId(srvId);
            setShowMobileSidebar(false);
          }}
          onOpenCreateServer={() => setShowCreateServerModal(true)}
        />
        <ChannelSidebar
          server={activeServer}
          channels={channels}
          activeChannelId={activeChannelId}
          onSelectChannel={(chId) => {
            setActiveChannelId(chId);
            setShowMobileSidebar(false);
          }}
          onOpenCreateChannel={() => setShowCreateChannelModal(true)}
          onDeleteServer={handleDeleteServer}
          currentUser={
            currentUser || {
              id: 'guest',
              name: 'Connecting...',
              avatar: '#5865F2',
            }
          }
          onOpenSettings={() => setShowSettingsModal(true)}
        />
      </div>

      {/* Main Chat View Container */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#313338] relative">
        {/* Header */}
        <ChatHeader
          channel={activeChannel || undefined}
          showMemberList={showMemberList}
          onToggleMemberList={() => setShowMemberList(!showMemberList)}
          onOpenMobileSidebar={() => setShowMobileSidebar(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Message Feed & Input Area OR Empty Server State */}
        <div className="flex-1 flex min-h-0">
          <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {!activeServer ? (
              // Empty Server State: prompts user to create a server manually
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none">
                <div className="w-20 h-20 rounded-3xl bg-[#5865F2]/20 border border-[#5865F2]/40 flex items-center justify-center text-[#5865F2] mb-4 shadow-lg">
                  <MessageSquare className="w-10 h-10 fill-current" />
                </div>
                <h2 className="text-2xl font-bold text-white tracking-tight mb-2">
                  No Servers Yet
                </h2>
                <p className="text-sm text-[#949ba4] max-w-sm mb-6 leading-relaxed">
                  Discord is best with servers. Create your own custom server to make channels and chat with real friends in real time!
                </p>
                <button
                  onClick={() => setShowCreateServerModal(true)}
                  className="bg-[#5865F2] hover:bg-[#4752c4] text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2 transition-all shadow-lg hover:scale-105 active:scale-95"
                >
                  <Plus className="w-5 h-5" />
                  <span>Create a Server</span>
                </button>
              </div>
            ) : !activeChannel ? (
              // Empty Channel State: prompts user to create a channel manually
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none">
                <h2 className="text-2xl font-bold text-white tracking-tight mb-2">
                  No Channels in #{activeServer.name}
                </h2>
                <p className="text-sm text-[#949ba4] max-w-sm mb-6">
                  Every server needs text channels. Create your first channel to start talking!
                </p>
                <button
                  onClick={() => setShowCreateChannelModal(true)}
                  className="bg-[#5865F2] hover:bg-[#4752c4] text-white font-semibold px-5 py-2.5 rounded-lg flex items-center gap-2 transition-all shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Channel</span>
                </button>
              </div>
            ) : (
              <>
                <MessageFeed
                  messages={messages}
                  channelName={activeChannel?.name || 'general'}
                  channelTopic={activeChannel?.topic}
                  currentUserId={currentUser?.id || ''}
                  onReact={handleReact}
                  searchQuery={searchQuery}
                />

                <ChatInput
                  channelName={activeChannel?.name || 'general'}
                  onSendMessage={handleSendMessage}
                  disabled={!currentUser}
                />
              </>
            )}
          </main>

          {/* Right Member Sidebar (Real Users Only) */}
          {showMemberList && (
            <div className="hidden lg:block">
              <MemberList
                presenceUsers={
                  currentUser && !presenceUsers.some((u) => u.userId === currentUser.id)
                    ? [
                        ...presenceUsers,
                        {
                          userId: currentUser.id,
                          userName: currentUser.name,
                          userAvatar: currentUser.avatar,
                          status: currentUser.status,
                          customStatus: currentUser.customStatus,
                        },
                      ]
                    : presenceUsers
                }
                currentUserId={currentUser?.id || ''}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
