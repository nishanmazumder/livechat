import { useEffect, useRef, useState, type FormEventHandler } from 'react';
import type { ChatMessage, UserId } from '../types/chat.types';

interface ChatPanelProps {
  currentUserId: UserId;
  messages: ChatMessage[];
  onSend: (message: string) => void;
}

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

function ChatPanel({ currentUserId, messages, onSend }: ChatPanelProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState('');

  const handleSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    const normalizedText = text.trim();

    if (!normalizedText) {
      return;
    }

    onSend(normalizedText);
    setText('');
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <main className='flex min-w-0 flex-1 flex-col overflow-hidden'>
      <div className='flex-1 space-y-4 overflow-y-auto p-6 pt-24'>
        {messages.length === 0 && (
          <p className='text-center text-sm text-white/50'>
            No messages yet. Start the conversation.
          </p>
        )}

        {messages.map((message) => {
          const isCurrentUser = message.senderId === currentUserId;
          const messageKey =
            message._id ??
            message.clientMessageId ??
            `${message.senderId}-${message.receiverId}-${message.time}`;

          return (
            <article
              key={messageKey}
              className={`w-fit max-w-xl rounded-2xl bg-white/10 px-4 py-3 shadow-md backdrop-blur-sm ${
                isCurrentUser
                  ? 'ml-auto bg-purple-500/30 text-right'
                  : 'text-left'
              }`}
            >
              <p className='text-lg text-white'>{message.message}</p>
              <p className='mt-1 text-xs text-gray-300'>
                {dateTimeFormatter.format(new Date(message.time))}
              </p>
              {message.status && message.status !== 'sent' && (
                <p
                  className={`mt-1 text-xs ${
                    message.status === 'failed'
                      ? 'text-error'
                      : 'text-white/50'
                  }`}
                >
                  {message.status === 'failed' ? 'Failed to send' : 'Sending…'}
                </p>
              )}
            </article>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className='sticky bottom-0 border-t border-white/10 bg-white/5 p-4 backdrop-blur-md'>
        <form className='flex w-full gap-2' onSubmit={handleSubmit}>
          <label htmlFor='chat-message' className='sr-only'>
            Message
          </label>
          <input
            id='chat-message'
            type='text'
            value={text}
            onChange={(event) => setText(event.target.value)}
            className='input input-bordered w-full bg-white/10 text-white backdrop-blur-sm placeholder:text-gray-400'
            placeholder='Type a message...'
            autoComplete='off'
          />
          <button
            type='submit'
            className='btn btn-primary'
            disabled={!text.trim()}
          >
            Send
          </button>
        </form>
      </div>
    </main>
  );
}

export default ChatPanel;
