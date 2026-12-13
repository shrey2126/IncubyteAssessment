import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/EventCard';
import BookModal from '../components/BookModal';

const emptyFilters = {
  name: '',
  venue: '',
  category: '',
  dateFrom: '',
  dateTo: '',
  minPrice: '',
  maxPrice: '',
};

export default function HomePage() {
  const { token, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [bookError, setBookError] = useState('');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  const hasFilters = useMemo(
    () => Object.values(filters).some((value) => String(value).trim() !== ''),
    [filters]
  );

  const load = async (next = filters) => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const query = new URLSearchParams();
      Object.entries(next).forEach(([key, value]) => {
        if (String(value).trim()) query.set(key, value);
      });
      const path = query.toString() ? `/api/events/search?${query}` : '/api/events';
      const data = await api(path, { token });
      setEvents(data.events);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const book = async (tickets) => {
    setBookError('');
    try {
      await api(`/api/events/${selected.id}/book`, {
        method: 'POST',
        token,
        body: { tickets },
      });
      setSelected(null);
      setNotice('Stamped. Your seats are held.');
      setTimeout(() => setNotice(''), 2800);
      await load();
    } catch (err) {
      setBookError(err.message);
    }
  };

  return (
    <div>
      <div className="relative overflow-hidden rounded-[32px] border border-ink/10 bg-ink text-paper">
        <img
          src="https://images.unsplash.com/photo-1470229722913-7c0e2dbb8d1b?auto=format&fit=crop&w=1800&q=80"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/25" />
        <div className="relative flex marquee gap-10 whitespace-nowrap py-2 text-xs uppercase tracking-[0.35em] text-gold">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i}>Upcoming rooms · clay stamps · linen tickets · Lumen house ·</span>
          ))}
        </div>
        <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gold">Season programme</p>
            <h1 className="mt-3 font-display text-4xl italic leading-tight sm:text-6xl">
              Evenings with a paper edge.
            </h1>
            <p className="mt-4 max-w-xl text-paper/80">
              Concerts, conferences, sport and theatre — booked like a stub you can still fold in a coat pocket.
            </p>
          </div>
          <img
            src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80"
            alt="Concert lights"
            className="floaty h-48 w-full rounded-[24px] object-cover shadow-ticket sm:h-64"
          />
        </div>
      </div>

      {!token ? (
        <div className="mt-10 rounded-[28px] border border-dashed border-ink/20 p-8 text-center">
          <p className="font-display text-2xl">Sign in to read the house list.</p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="mt-4 rounded-full bg-clay px-5 py-2 text-paper"
          >
            Open the door
          </button>
        </div>
      ) : (
        <>
          <form
            className="mt-8 grid gap-3 rounded-[28px] bg-paper p-4 shadow-ticket sm:grid-cols-2 lg:grid-cols-4"
            onSubmit={(e) => {
              e.preventDefault();
              load(filters);
            }}
          >
            <input
              placeholder="Name"
              value={filters.name}
              onChange={(e) => setFilters({ ...filters, name: e.target.value })}
              className="rounded-2xl bg-linen px-4 py-3"
            />
            <input
              placeholder="Venue"
              value={filters.venue}
              onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
              className="rounded-2xl bg-linen px-4 py-3"
            />
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="rounded-2xl bg-linen px-4 py-3"
            >
              <option value="">All categories</option>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min £"
                value={filters.minPrice}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                className="rounded-2xl bg-linen px-4 py-3"
              />
              <input
                type="number"
                placeholder="Max £"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                className="rounded-2xl bg-linen px-4 py-3"
              />
            </div>
            <input
              type="datetime-local"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              className="rounded-2xl bg-linen px-4 py-3"
            />
            <input
              type="datetime-local"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              className="rounded-2xl bg-linen px-4 py-3"
            />
            <button type="submit" className="rounded-full bg-ink py-3 text-paper">
              Search the rooms
            </button>
            <button
              type="button"
              onClick={() => {
                setFilters(emptyFilters);
                load(emptyFilters);
              }}
              className="rounded-full border border-ink/15 py-3"
            >
              Clear
            </button>
          </form>

          {error && <p className="mt-6 text-clay">{error}</p>}
          {notice && (
            <p className="stamp-in mt-6 inline-block rounded-full border-2 border-clay px-5 py-2 font-display text-xl text-clay">
              {notice}
            </p>
          )}
          {loading ? (
            <p className="mt-10 text-muted">Warming the marquee…</p>
          ) : events.length === 0 ? (
            <p className="mt-10 text-muted">
              {hasFilters ? 'Nothing matches those filters.' : 'No upcoming events yet.'}
            </p>
          ) : (
            <motion.div layout className="mt-8 grid gap-6 md:grid-cols-2">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isAdmin={isAdmin}
                  onBook={(item) => {
                    setBookError('');
                    setSelected(item);
                  }}
                  onEdit={() => navigate('/admin', { state: { event } })}
                />
              ))}
            </motion.div>
          )}
        </>
      )}

      {selected && (
        <BookModal
          event={selected}
          error={bookError}
          onClose={() => setSelected(null)}
          onConfirm={book}
        />
      )}
    </div>
  );
}
