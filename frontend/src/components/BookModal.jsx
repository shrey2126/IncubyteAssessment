import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export default function BookModal({ event, onClose, onConfirm, error }) {
  const [tickets, setTickets] = useState(1);
  const max = event?.seatsAvailable || 1;

  if (!event) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 grid place-items-end bg-ink/40 p-4 sm:place-items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.form
          onClick={(e) => e.stopPropagation()}
          onSubmit={(e) => {
            e.preventDefault();
            onConfirm(Number(tickets));
          }}
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="w-full max-w-md overflow-hidden rounded-[28px] bg-paper shadow-ticket"
        >
          <div className="h-2 bg-clay" />
          <div className="p-6">
            <p className="text-xs uppercase tracking-[0.25em] text-muted">Reserve</p>
            <h2 className="mt-2 font-display text-3xl">{event.name}</h2>
            <p className="mt-1 text-sm text-muted">{event.venue}</p>
            <label className="mt-6 block text-sm">
              Tickets
              <input
                type="number"
                min={1}
                max={max}
                step={1}
                value={tickets}
                onChange={(e) => setTickets(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-ink/10 bg-linen px-4 py-3"
              />
            </label>
            <p className="mt-3 font-display text-2xl">£{(event.ticketPrice * Number(tickets || 0)).toFixed(0)}</p>
            {error && <p className="mt-3 text-sm text-clay">{error}</p>}
            <div className="mt-6 flex gap-2">
              <button type="button" onClick={onClose} className="flex-1 rounded-full border border-ink/15 py-2.5">
                Close
              </button>
              <button type="submit" className="flex-1 rounded-full bg-ink py-2.5 text-paper">
                Confirm
              </button>
            </div>
          </div>
        </motion.form>
      </motion.div>
    </AnimatePresence>
  );
}
