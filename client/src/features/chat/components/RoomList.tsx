const rooms = ['General', 'Tech', 'Design'] as const;

function RoomList() {
  return (
    <section className='mt-2' aria-labelledby='rooms-title'>
      <div className='mb-2 flex items-center justify-between gap-2'>
        <h2 id='rooms-title' className='text-xl font-bold'>
          Rooms
        </h2>
        <span className='badge badge-sm'>Coming soon</span>
      </div>

      <ul className='space-y-2'>
        {rooms.map((room) => (
          <li key={room}>
            <button
              type='button'
              disabled
              className='w-full rounded-lg px-3 py-2 text-left opacity-60'
            >
              {room}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default RoomList;
