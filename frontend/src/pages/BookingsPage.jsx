import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const canCancel = (booking) => {
  if (booking.status !== 'confirmed') return false;
  const when = booking.event?.dateTime ? new Date(booking.event.dateTime).getTime() : 0;
  return when > Date.now();
};

export default function BookingsPage() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const data = await api('/api/bookings/me', { token });
      setBookings(data.bookings);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const cancel = async (id) => {
    setError('');
    try {
      await api(`/api/bookings/${id}/cancel`, { method: 'POST', token });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-clay">Wallet</p>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl">My bookings</h1>
      {error && <p className="mt-4 text-clay">{error}</p>}
      <div className="mt-8 grid gap-4">
        {bookings.length === 0 && <p className="text-muted">No stubs yet. The house is still empty of your name.</p>}
        {bookings.map((booking) => (
          <motion.article
            key={booking.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative grid overflow-hidden rounded-[28px] bg-paper shadow-ticket md:grid-cols-[1fr_auto]"
          >
            <div className="pointer-events-none absolute right-[13.9rem] top-0 hidden h-full w-6 bg-[radial-gradient(circle,theme(colors.linen)_6px,transparent_7px)] bg-[length:12px_18px] bg-center md:block" />
            <div className="p-5 sm:p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">{booking.status}</p>
              <h2 className="mt-2 font-display text-2xl">
                {booking.event?.name || 'Event'}
              </h2>
              <p className="mt-1 text-sm text-muted">{booking.event?.venue}</p>
              <p className="mt-4 text-sm">
                {booking.tickets} ticket{booking.tickets === 1 ? '' : 's'} · £{booking.totalPrice}
              </p>
              <p className="text-xs text-muted">
                Booked {new Date(booking.bookedAt).toLocaleString('en-GB')}
              </p>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-dashed border-ink/15 bg-linen/40 p-5 md:w-56 md:flex-col md:border-l md:border-t-0">
              <span className="font-display text-xl">{booking.event?.eventCode || '—'}</span>
              {canCancel(booking) ? (
                <button
                  type="button"
                  onClick={() => cancel(booking.id)}
                  className="rounded-full bg-clay px-4 py-2 text-sm text-paper"
                >
                  Cancel
                </button>
              ) : (
                <span className="text-sm text-muted">Locked</span>
              )}
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
