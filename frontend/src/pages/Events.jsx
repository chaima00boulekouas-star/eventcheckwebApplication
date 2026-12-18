
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";

function Events() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/events");

        setEvents(response.data);
      } catch (err) {
        console.error("Failed to load events:", err);

        setError(
          err.response?.data?.detail ||
          "Unable to load events. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    const searchTerm = search.toLowerCase();

    return events.filter((event) =>
      event.title.toLowerCase().includes(searchTerm) ||
      event.location.toLowerCase().includes(searchTerm)
    );
  }, [events, search]);

  const formatDate = (date) => {
    return new Date(date).toLocaleString(undefined, {
      dateStyle: "long",
      timeStyle: "short",
    });
  };

  const getAvailability = (event) => {
    const remaining = event.categories.reduce(
      (total, category) =>
        total + (category.capacity - category.reserved_count),
      0
    );

    return remaining > 0
      ? `${remaining} seats left`
      : "Sold out";
  };

  return (
    <main className="min-h-screen bg-slate-50">

      <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 text-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:py-24">

          <div className="max-w-3xl">

            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-blue-100">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Your campus, your experiences
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Discover events.
              <span className="block text-blue-300">
                Create memories.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              Find exciting university events, connect with people
              and make the most of your campus experience.
            </p>

            <div className="mt-9 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-3 shadow-xl sm:flex-row">

              <div className="flex flex-1 items-center gap-3 px-3">
                <span className="text-xl">🔎</span>

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search events or locations..."
                  className="min-w-0 flex-1 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  document.getElementById("events-list")?.scrollIntoView({
                    behavior: "smooth",
                  })
                }
                className="rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                Explore events
              </button>

            </div>
          </div>

          <div className="mt-12 grid max-w-2xl grid-cols-2 gap-4 border-t border-white/15 pt-7 sm:grid-cols-3">

            <div>
              <p className="text-2xl font-bold">{events.length}</p>
              <p className="mt-1 text-sm text-slate-300">Published events</p>
            </div>

            <div>
              <p className="text-2xl font-bold">
                {events.filter((event) => event.is_outdoor).length}
              </p>
              <p className="mt-1 text-sm text-slate-300">Outdoor events</p>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="text-2xl font-bold">One place</p>
              <p className="mt-1 text-sm text-slate-300">
                For campus experiences
              </p>
            </div>

          </div>
        </div>
      </section>

      <section
        id="events-list"
        className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-16"
      >

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              What's happening
            </p>

            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Explore events
            </h2>

            <p className="mt-2 text-slate-500">
              Find something exciting happening on campus.
            </p>
          </div>

          <p className="text-sm text-slate-500">
            Showing {filteredEvents.length} events
          </p>

        </div>

        {loading ? (
          <div className="mt-12 text-center text-slate-600">
            Loading events...
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

            <p className="font-semibold text-red-700">
              {error}
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-white"
            >
              Try again
            </button>

          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">

            <p className="text-4xl">🔍</p>

            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              No events found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {events.length === 0
                ? "No published events are available yet."
                : "Try another search."}
            </p>

            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-5 font-semibold text-blue-600"
            >
              Clear search
            </button>

          </div>
        ) : (

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">

            {filteredEvents.map((event) => (

              <article
                key={event.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >

                <div className="flex h-44 items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600">

                  <span className="text-7xl drop-shadow-lg">
                    {event.is_outdoor ? "🌳" : "🎓"}
                  </span>

                </div>

                <div className="p-6">

                  <div className="flex items-center justify-between gap-2">

                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {event.is_outdoor ? "Outdoor" : "Indoor"}
                    </span>

                    <span className="text-xs font-medium text-emerald-600">
                      {getAvailability(event)}
                    </span>

                  </div>

                  <h3 className="mt-4 text-xl font-bold text-slate-900">
                    {event.title}
                  </h3>

                  <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                    {event.description || "No description available."}
                  </p>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">

                    <p>📅 {formatDate(event.starts_at)}</p>

                    <p>📍 {event.location}</p>

                  </div>

                  <Link
                    to={`/events/${event.id}`}
                    className="mt-6 block w-full rounded-xl bg-slate-900 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-600"
                  >
                    View event details →
                  </Link>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

    </main>
  );
}

export default Events;
