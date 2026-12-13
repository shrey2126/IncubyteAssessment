import { motion } from 'framer-motion';

const formatWhen = (iso) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));

export default function EventCard({ event, onBook, onEdit, isAdmin }) {
  const started = new Date(event.dateTime).getTime() <= Date.now();
  const soldOut = event.seatsAvailable <= 0;
  const disabled = started || soldOut;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="group shine overflow-hidden rounded-[28px] border border-ink/10 bg-paper shadow-ticket"
    >
      <div className="relative h-48 overflow-hidden sm:h-56">
        <img
          src={
            event.imageUrl ||
            'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80'
          }
          alt=""
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
        <p className="absolute left-4 top-4 rounded-full bg-paper/90 px-3 py-1 text-xs uppercase tracking-[0.2em]">
          {event.category}
        </p>
        <p className="absolute bottom-4 left-4 font-display text-2xl text-paper sm:text-3xl">{event.name}</p>
      </div>
      <div className="relative grid gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-muted">{event.venue}</p>
            <p className="mt-1 text-ink">{formatWhen(event.dateTime)}</p>
          </div>
          <p className="font-display text-3xl">
            £{event.ticketPrice}
            <span className="ml-1 text-sm font-sans text-muted">seat</span>
          </p>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="rounded-full bg-mist px-3 py-1">{event.eventCode}</span>
          <span className={soldOut ? 'text-clay' : 'text-sage'}>
            {soldOut ? 'Sold out' : `${event.seatsAvailable} seats left`}
          </span>
        </div>
        {event.description && <p className="text-sm leading-relaxed text-muted">{event.description}</p>}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onBook(event)}
            className="flex-1 rounded-full bg-clay px-4 py-2.5 text-sm text-paper transition enabled:hover:bg-claydeep disabled:cursor-not-allowed disabled:bg-mist disabled:text-muted"
          >
            {started ? 'Already started' : soldOut ? 'Sold out' : 'Book seats'}
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onEdit(event)}
              className="rounded-full border border-ink/15 px-4 py-2.5 text-sm hover:border-ink"
            >
              Edit
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
