import type { ChatUser } from '../types/chat.types';

interface UserDetailsProps {
  user: ChatUser | null;
  isOnline: boolean;
}

function UserDetails({ user, isOnline }: UserDetailsProps) {
  if (!user) {
    return (
      <aside className='hidden w-80 flex-col gap-4 overflow-y-auto bg-[#1f1235] p-6 lg:flex'>
        <p className='text-sm text-white/60'>Select a user to view details.</p>
      </aside>
    );
  }

  const avatarUrl =
    user.avatar ?? `https://i.pravatar.cc/160?u=${encodeURIComponent(user._id)}`;

  return (
    <aside className='hidden w-80 flex-col gap-4 overflow-y-auto bg-[#1f1235] p-6 lg:flex'>
      <div className='flex flex-col items-center text-center'>
        <img
          src={avatarUrl}
          alt={`${user.username}'s avatar`}
          className='mb-4 h-24 w-24 rounded-full object-cover'
        />
        <h2 className='text-xl font-bold'>{user.username}</h2>
        {user.email && <p className='text-sm text-gray-400'>{user.email}</p>}
        <p className={isOnline ? 'text-sm text-success' : 'text-sm text-gray-500'}>
          {isOnline ? 'Online' : 'Offline'}
        </p>
      </div>
    </aside>
  );
}

export default UserDetails;
