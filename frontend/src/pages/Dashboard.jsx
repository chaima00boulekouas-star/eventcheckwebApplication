
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/organizer/dashboard");

        setDashboard(response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          "Unable to load dashboard information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const stats = dashboard
    ? [
        {
          label: "Total Events",
          value: dashboard.total_events,
          icon: "📅",
          color: "bg-blue-50 text-blue-700",
        },
        {
          label: "Registered Participants",
          value: dashboard.registered_participants,
          icon: "👥",
          color: "bg-violet-50 text-violet-700",
        },
        {
          label: "Tickets Scanned",
          value: dashboard.tickets_scanned,
          icon: "🎟️",
          color: "bg-green-50 text-green-700",
        },
        {
          label: "Upcoming Events",
          value: dashboard.upcoming_events,
          icon: "🚀",
          color: "bg-amber-50 text-amber-700",
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg font-medium text-slate-500">
          Loading dashboard...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto mt-12 max-w-xl rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-semibold text-red-700">
          Dashboard error
        </p>
        <p className="mt-2 text-sm text-red-600">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              ORGANIZER OVERVIEW
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              Dashboard
            </h1>

            <p className="mt-2 text-slate-500">
              Manage your events and keep track of your participants.
            </p>
          </div>

          <Link
            to="/create-event"
            className="inline-flex w-fit items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            + Create Event
          </Link>
        </div>

        {/* REAL STATISTICS */}
        <section className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          {stats.map((stat) => (
            <article
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>

                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${stat.color}`}
                >
                  {stat.icon}
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-slate-900">
                {stat.value}
              </p>
            </article>
          ))}

        </section>

        {/* RECENT EVENTS */}
        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Recent Events
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  A quick overview of your latest events.
                </p>
              </div>

              <Link
                to="/events"
                className="text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View all events →
              </Link>
            </div>

            <div className="mt-6 space-y-4">

              {dashboard.recent_events.length === 0 ? (
                <p className="py-8 text-center text-slate-500">
                  No events created yet.
                </p>
              ) : (
                dashboard.recent_events.map((event) => (
                  <article
                    key={event.id}
                    className="rounded-xl border border-slate-100 p-4 transition hover:border-blue-200"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {event.name}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          📅 {new Date(event.date).toLocaleDateString()}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          📍 {event.location}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {event.status}
                        </span>

                        <p className="mt-3 text-sm font-medium text-slate-700">
                          {event.attendees} participants
                        </p>
                      </div>

                    </div>
                  </article>
                ))
              )}

            </div>
          </div>

          {/* QUICK ACTIONS */}
          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

            <h2 className="text-lg font-bold text-slate-900">
              Quick Actions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Shortcuts to your organizer tools.
            </p>

            <div className="mt-6 space-y-3">

              <Link
                to="/create-event"
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="text-2xl">➕</span>
                <div>
                  <p className="font-semibold text-slate-800">
                    Create Event
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Publish a new event
                  </p>
                </div>
              </Link>

              <Link
                to="/scanner"
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="text-2xl">📷</span>
                <div>
                  <p className="font-semibold text-slate-800">
                    Ticket Scanner
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Scan participant tickets
                  </p>
                </div>
              </Link>

              <Link
                to="/my-tickets"
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="text-2xl">🎟️</span>
                <div>
                  <p className="font-semibold text-slate-800">
                    My Tickets
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Preview ticket cards
                  </p>
                </div>
              </Link>

            </div>
          </aside>

        </section>

      </div>
    </main>
  );
}

export default Dashboard;
