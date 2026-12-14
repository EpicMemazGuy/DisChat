import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  setDoc,
  serverTimestamp,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connection verification
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration: client is offline.');
      return false;
    }
    return true;
  }
}
testConnection();

export interface ServerItem {
  id: string;
  name: string;
  icon?: string;
  ownerId: string;
  ownerName: string;
  createdAt: string;
  description?: string;
}

export interface ChannelItem {
  id: string;
  serverId: string;
  name: string;
  topic?: string;
  category?: string;
  createdAt?: string;
}

export interface MessageItem {
  id: string;
  serverId: string;
  channelId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt?: any;
  reactions?: Record<string, string[]>;
}

export interface PresenceUser {
  userId: string;
  userName: string;
  userAvatar?: string;
  status: 'online' | 'idle' | 'dnd' | 'offline';
  customStatus?: string;
  updatedAt?: any;
}

// 1. SERVERS
export function subscribeToServers(
  callback: (servers: ServerItem[]) => void,
  onError?: (err: any) => void
) {
  const path = 'servers';
  try {
    const q = query(collection(db, path), limit(50));
    return onSnapshot(
      q,
      (snapshot) => {
        const servers: ServerItem[] = [];
        snapshot.forEach((d) => {
          servers.push(d.data() as ServerItem);
        });
        callback(servers);
      },
      (error) => {
        if (onError) onError(error);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createManualServer(
  name: string,
  iconColor: string,
  user: { id: string; name: string }
): Promise<ServerItem> {
  const serverId = `srv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const serverPath = `servers/${serverId}`;

  try {
    const newServer: ServerItem = {
      id: serverId,
      name: name.trim(),
      icon: iconColor || '#5865F2',
      ownerId: user.id,
      ownerName: user.name,
      createdAt: new Date().toISOString(),
      description: `${name.trim()} community`,
    };

    // Save server
    await setDoc(doc(db, 'servers', serverId), newServer);

    // Create default #general channel for this new server
    const channelId = 'general';
    await setDoc(doc(db, 'servers', serverId, 'channels', channelId), {
      id: channelId,
      serverId,
      name: 'general',
      topic: 'General hangout and discussion',
      category: 'TEXT CHANNELS',
      createdAt: new Date().toISOString(),
    });

    return newServer;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, serverPath);
  }
}

export async function deleteManualServer(serverId: string): Promise<void> {
  const serverPath = `servers/${serverId}`;
  try {
    await deleteDoc(doc(db, 'servers', serverId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, serverPath);
  }
}

// 2. CHANNELS
export function subscribeToChannels(
  serverId: string,
  callback: (channels: ChannelItem[]) => void,
  onError?: (err: any) => void
) {
  if (!serverId) return () => {};
  const path = `servers/${serverId}/channels`;
  try {
    const q = query(collection(db, 'servers', serverId, 'channels'), limit(50));
    return onSnapshot(
      q,
      (snapshot) => {
        const channels: ChannelItem[] = [];
        snapshot.forEach((d) => {
          channels.push(d.data() as ChannelItem);
        });
        callback(channels);
      },
      (error) => {
        if (onError) onError(error);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createManualChannel(
  serverId: string,
  name: string,
  topic?: string
): Promise<void> {
  const channelId = name.toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const path = `servers/${serverId}/channels/${channelId}`;
  try {
    await setDoc(doc(db, 'servers', serverId, 'channels', channelId), {
      id: channelId,
      serverId,
      name: channelId,
      topic: topic || `Discussion in #${channelId}`,
      category: 'TEXT CHANNELS',
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// 3. MESSAGES
export function subscribeToMessages(
  serverId: string,
  channelId: string,
  callback: (messages: MessageItem[]) => void,
  onError?: (err: any) => void
) {
  if (!serverId || !channelId) return () => {};
  const path = `servers/${serverId}/channels/${channelId}/messages`;
  try {
    const q = query(
      collection(db, 'servers', serverId, 'channels', channelId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
    return onSnapshot(
      q,
      (snapshot) => {
        const messages: MessageItem[] = [];
        snapshot.forEach((d) => {
          messages.push({
            id: d.id,
            ...(d.data() as Omit<MessageItem, 'id'>),
          });
        });
        callback(messages);
      },
      (error) => {
        if (onError) onError(error);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function sendChatMessage(
  serverId: string,
  channelId: string,
  user: { id: string; name: string; avatar: string },
  content: string
): Promise<void> {
  const trimmed = content.trim();
  if (!trimmed || !serverId || !channelId) return;
  const messageId = `msg_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  const path = `servers/${serverId}/channels/${channelId}/messages/${messageId}`;

  try {
    const docRef = doc(db, 'servers', serverId, 'channels', channelId, 'messages', messageId);
    await setDoc(docRef, {
      serverId,
      channelId,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar || '#5865F2',
      content: trimmed,
      createdAt: serverTimestamp(),
      reactions: {},
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function toggleMessageReaction(
  serverId: string,
  channelId: string,
  messageId: string,
  emoji: string,
  userId: string,
  currentReactions?: Record<string, string[]>
): Promise<void> {
  const path = `servers/${serverId}/channels/${channelId}/messages/${messageId}`;
  try {
    const docRef = doc(db, 'servers', serverId, 'channels', channelId, 'messages', messageId);
    const existingMap = currentReactions ? { ...currentReactions } : {};
    const users = Array.isArray(existingMap[emoji]) ? [...existingMap[emoji]] : [];

    const existingIndex = users.indexOf(userId);
    if (existingIndex >= 0) {
      users.splice(existingIndex, 1);
    } else {
      users.push(userId);
    }

    if (users.length === 0) {
      delete existingMap[emoji];
    } else {
      existingMap[emoji] = users;
    }

    await updateDoc(docRef, {
      reactions: existingMap,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// 4. PRESENCE
export async function setPresenceStatus(
  user: { id: string; name: string; avatar: string },
  status: 'online' | 'idle' | 'dnd' | 'offline',
  customStatus?: string
): Promise<void> {
  const path = `presence/${user.id}`;
  try {
    const docRef = doc(db, 'presence', user.id);
    await setDoc(docRef, {
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar || '#5865F2',
      status,
      customStatus: customStatus || '',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeToPresence(
  callback: (users: PresenceUser[]) => void,
  onError?: (err: any) => void
) {
  const path = 'presence';
  try {
    const q = query(collection(db, path), limit(50));
    return onSnapshot(
      q,
      (snapshot) => {
        const users: PresenceUser[] = [];
        snapshot.forEach((d) => {
          users.push(d.data() as PresenceUser);
        });
        callback(users);
      },
      (error) => {
        if (onError) onError(error);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}
