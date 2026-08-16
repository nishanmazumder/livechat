import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../auth/hooks/useAuth';
import ChatPanel from '../components/ChatPanel';
import RoomList from '../components/RoomList';
import UserDetails from '../components/UserDetails';
import UserList from '../components/UserList';
import { useChatSocket } from '../hooks/useChatSocket';
import type {
  ChatMessage,
  ChatUser,
  SendMessagePayload,
  UserId,
} from '../types/chat.types';

function belongsToConversation(
  message: ChatMessage,
  currentUserId: UserId,
  selectedUserId: UserId
): boolean {
  return (
    (message.senderId === currentUserId &&
      message.receiverId === selectedUserId) ||
    (message.senderId === selectedUserId &&
      message.receiverId === currentUserId)
  );
}

function ChatPage() {
  const { user } = useAuth();
  const socket = useChatSocket(user?.id);
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
  const [activeUserIds, setActiveUserIds] = useState<UserId[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const selectedUserId = selectedUser?._id ?? null;
  const isSelectedUserOnline = useMemo(
    () => (selectedUserId ? activeUserIds.includes(selectedUserId) : false),
    [activeUserIds, selectedUserId]
  );

  useEffect(() => {
    if (!socket || !user) {
      return undefined;
    }

    const handleActiveUsers = (userIds: UserId[]) => {
      setActiveUserIds(userIds);
    };

    const handleUserMessages = (history: ChatMessage[]) => {
      setMessages(history.map((message) => ({ ...message, status: 'sent' })));
    };

    const handleReceiveMessage = (message: ChatMessage) => {
      if (
        selectedUserId &&
        belongsToConversation(message, user.id, selectedUserId)
      ) {
        setMessages((current) => [
          ...current,
          { ...message, status: 'sent' },
        ]);
      }
    };

    socket.on('active_users', handleActiveUsers);
    socket.on('user_messages', handleUserMessages);
    socket.on('receive_message', handleReceiveMessage);

    return () => {
      socket.off('active_users', handleActiveUsers);
      socket.off('user_messages', handleUserMessages);
      socket.off('receive_message', handleReceiveMessage);
    };
  }, [selectedUserId, socket, user]);

  useEffect(() => {
    if (!socket || !selectedUserId) {
      return;
    }

    setMessages([]);
    socket.emit('load_messages', selectedUserId);
  }, [selectedUserId, socket]);

  const handleSend = (messageText: string) => {
    if (!socket || !socket.connected || !user || !selectedUserId) {
      return;
    }

    const clientMessageId = crypto.randomUUID();
    const payload: SendMessagePayload = {
      clientMessageId,
      receiverId: selectedUserId,
      message: messageText,
    };

    const optimisticMessage: ChatMessage = {
      clientMessageId,
      senderId: user.id,
      receiverId: selectedUserId,
      message: messageText,
      time: new Date().toISOString(),
      status: 'sending',
    };

    setMessages((current) => [...current, optimisticMessage]);

    socket.emit('send_message', payload, (response) => {
      if (response.ok) {
        setMessages((current) =>
          current.map((message) =>
            message.clientMessageId === clientMessageId
              ? { ...response.message, status: 'sent' }
              : message
          )
        );
        return;
      }

      setMessages((current) =>
        current.map((message) =>
          message.clientMessageId === clientMessageId
            ? { ...message, status: 'failed' }
            : message
        )
      );
    });
  };

  if (!user) {
    return null;
  }

  return (
    <div className='flex min-h-screen flex-col overflow-hidden bg-gradient-to-br from-[#2e026d] to-[#15162c] pt-16 font-sans text-white md:flex-row'>
      <aside className='flex flex-col overflow-y-auto bg-[#1f1235] p-4 md:w-64'>
        <UserList
          selectedUserId={selectedUserId}
          activeUserIds={activeUserIds}
          onSelectUser={setSelectedUser}
        />
        <hr className='my-2 border-white/10' />
        <RoomList />
      </aside>

      {selectedUser ? (
        <ChatPanel
          currentUserId={user.id}
          messages={messages}
          onSend={handleSend}
        />
      ) : (
        <main className='flex min-h-[50vh] flex-1 items-center justify-center p-6 text-white/60'>
          Select a user to start chatting.
        </main>
      )}

      <UserDetails user={selectedUser} isOnline={isSelectedUserOnline} />
    </div>
  );
}

export default ChatPage;
