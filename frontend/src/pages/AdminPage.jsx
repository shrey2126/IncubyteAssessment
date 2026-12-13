import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const blank = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'concert',
  dateTime: '',
  ticketPrice: '',
  seatsAvailable: '',
  description: '',
  imageUrl: '',
};

const toLocalInput = (iso) => {
  if (!iso) return '';
  const date = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export default function AdminPage() {
  const { token } = useAuth();
  const location = useLocation();
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [seats, setSeats] = useState(10);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    const data = await api('/api/events', { token });
    setEvents(data.events);
  };

  useEffect(() => {
    load().catch((err) => setError(err.message));
    if (location.state?.event) {
      const event = location.state.event;
      setEditingId(event.id);
      setForm({
        eventCode: event.eventCode,
        name: event.name,
        venue: event.venue,
        category: event.category,
        dateTime: toLocalInput(event.dateTime),
        ticketPrice: event.ticketPrice,
        seatsAvailable: event.seatsAvailable,
        description: event.description || '',
        imageUrl: event.imageUrl || '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const onChange = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const payload = {
      ...form,
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
      dateTime: new Date(form.dateTime).toISOString(),
    };
    try {
      if (editingId) {
        await api(`/api/events/${editingId}`, { method: 'PUT', token, body: payload });
        setMessage('Event updated.');
      } else {
        await api('/api/events', { method: 'POST', token, body: payload });
        setMessage('Event added to the house.');
      }
      setForm(blank);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    setError('');
    try {
      await api(`/api/events/${id}`, { method: 'DELETE', token });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const addSeats = async (id) => {
    setError('');
    try {
      await api(`/api/events/${id}/add-seats`, {
        method: 'POST',
        token,
        body: { seats: Number(seats) },
      });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-clay">Studio</p>
        <h1 className="mt-2 font-display text-4xl">{editingId ? 'Rewrite a night' : 'Hang a new poster'}</h1>
        <form onSubmit={save} className="mt-6 grid gap-3 rounded-[28px] bg-paper p-5 shadow-ticket">
          <input required placeholder="Event code" value={form.eventCode} onChange={onChange('eventCode')} className="rounded-2xl bg-linen px-4 py-3" />
          <input required placeholder="Name" value={form.name} onChange={onChange('name')} className="rounded-2xl bg-linen px-4 py-3" />
          <input required placeholder="Venue" value={form.venue} onChange={onChange('venue')} className="rounded-2xl bg-linen px-4 py-3" />
          <select value={form.category} onChange={onChange('category')} className="rounded-2xl bg-linen px-4 py-3">
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
          <input required type="datetime-local" value={form.dateTime} onChange={onChange('dateTime')} className="rounded-2xl bg-linen px-4 py-3" />
          <div className="grid grid-cols-2 gap-3">
            <input required type="number" min="0" placeholder="Price" value={form.ticketPrice} onChange={onChange('ticketPrice')} className="rounded-2xl bg-linen px-4 py-3" />
            <input required type="number" min="0" placeholder="Seats" value={form.seatsAvailable} onChange={onChange('seatsAvailable')} className="rounded-2xl bg-linen px-4 py-3" />
          </div>
          <input placeholder="Image URL (Unsplash)" value={form.imageUrl} onChange={onChange('imageUrl')} className="rounded-2xl bg-linen px-4 py-3" />
          <textarea placeholder="Short description" value={form.description} onChange={onChange('description')} className="min-h-24 rounded-2xl bg-linen px-4 py-3" />
          {error && <p className="text-sm text-clay">{error}</p>}
          {message && <p className="text-sm text-sage">{message}</p>}
          <div className="flex gap-2">
            <button type="submit" className="flex-1 rounded-full bg-ink py-3 text-paper">
              {editingId ? 'Save changes' : 'Publish event'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(blank);
                }}
                className="rounded-full border border-ink/15 px-4"
              >
                New
              </button>
            )}
          </div>
        </form>
      </div>
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl">On the board</h2>
          <label className="text-sm text-muted">
            Add seats
            <input
              type="number"
              min="1"
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="ml-2 w-20 rounded-xl bg-paper px-2 py-1"
            />
          </label>
        </div>
        <div className="grid gap-3">
          {events.map((event) => (
            <div key={event.id} className="rounded-3xl border border-ink/10 bg-paper p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl">{event.name}</p>
                  <p className="text-sm text-muted">
                    {event.eventCode} · {event.seatsAvailable} seats
                  </p>
                </div>
                <button type="button" onClick={() => remove(event.id)} className="text-sm text-clay">
                  Delete
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="rounded-full bg-linen px-3 py-1 text-sm"
                  onClick={() => {
                    setEditingId(event.id);
                    setForm({
                      eventCode: event.eventCode,
                      name: event.name,
                      venue: event.venue,
                      category: event.category,
                      dateTime: toLocalInput(event.dateTime),
                      ticketPrice: event.ticketPrice,
                      seatsAvailable: event.seatsAvailable,
                      description: event.description || '',
                      imageUrl: event.imageUrl || '',
                    });
                  }}
                >
                  Edit
                </button>
                <button type="button" className="rounded-full bg-sage/20 px-3 py-1 text-sm" onClick={() => addSeats(event.id)}>
                  Add seats
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
