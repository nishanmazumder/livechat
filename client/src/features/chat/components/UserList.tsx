import { useEffect, useMemo, useState } from 'react';
import { getErrorMessage } from '../../../shared/lib/error';
import { useAuth } from '../../auth/hooks/useAuth';
import { getUsers } from '../api/users.api';
import type { ChatUser, UserId } from '../types/chat.types';

interface UserListProps {
  selectedUserId: UserId | null;
  activeUserIds: UserId[];
  onSelectUser: (user: ChatUser) => void;
}

function getAvatarUrl(user: ChatUser): string {
  return (
    user.avatar ??
    `https://i.pravatar.cc/80?u=${encodeURIComponent(user._id)}`
  );
}

function UserList({
  selectedUserId,
  activeUserIds,
  onSelectUser,
}: UserListProps) {
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const { user: currentUser } = useAuth();

  const activeUserSet = useMemo(
    () => new Set(activeUserIds),
    [activeUserIds]
  );

  useEffect(() => {
    const controller = new AbortController();

    const loadUsers = async () => {
      try {
        setIsLoading(true);
        setErrorMessage('');
        const response = await getUsers(controller.signal);
        setUsers(
          response.filter((chatUser) => chatUser._id !== currentUser?.id)
        );
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          setErrorMessage(getErrorMessage(error, 'Unable to load users.'));
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void loadUsers();

    return () => controller.abort();
  }, [currentUser?.id]);

  return (
    <section className='mb-4' aria-labelledby='chat-users-title'>
      <h2 id='chat-users-title' className='mb-2 text-xl font-bold'>
        Users
      </h2>

      {isLoading && <p className='text-sm text-white/60'>Loading users…</p>}

      {errorMessage && (
        <p role='alert' className='text-sm text-error'>
          {errorMessage}
        </p>
      )}

      {!isLoading && !errorMessage && users.length === 0 && (
        <p className='text-sm text-white/60'>No other users found.</p>
      )}

      <ul className='space-y-2'>
        {users.map((chatUser) => {
          const isActive = activeUserSet.has(chatUser._id);
          const isSelected = chatUser._id === selectedUserId;

          return (
            <li key={chatUser._id}>
              <button
                type='button'
                onClick={() => onSelectUser(chatUser)}
                className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-purple-800 ${
                  isSelected ? 'bg-purple-800' : ''
                }`}
                aria-pressed={isSelected}
              >
                <span className='relative shrink-0'>
                  <img
                    src={getAvatarUrl(chatUser)}
                    alt=''
                    className='h-10 w-10 rounded-full object-cover'
                  />
                  {isActive && (
                    <span
                      className='absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#1f1235] bg-green-400'
                      aria-label='Online'
                    />
                  )}
                </span>

                <span className='min-w-0 flex-1 truncate'>
                  {chatUser.username}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default UserList;
