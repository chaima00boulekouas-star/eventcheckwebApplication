
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Link } from "react-router-dom";
import api from "../api/client";

function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


const copyQrToken = async (token) => {
  try {
    await navigator.clipboard.writeText(token);
    alert("QR token copied successfully!");
  } catch {
    window.prompt("Copy your QR token:", token);
  }
};


  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/tickets/me/tickets");
        setTickets(response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Could not load your tickets. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  const filteredTickets = tickets.filter((ticket) => {
    return filter === "All" || ticket.status === filter;
  });

  const statusStyle = (status) => {
    if (status === "VALID") return "bg-green-50 text-green-700";
    if (status === "USED") return "bg-slate-100 text-slate-700";
    return "bg-red-50 text-red-700";
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-semibold text-slate-600">
          Loading your tickets...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-blue-600">
              PARTICIPANT DASHBOARD
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
              My Tickets
            </h1>
            <p className="mt-2 text-slate-500">
              All your event bookings in one place.
            </p>
          </div>

          <Link
            to="/events"
            className="inline-flex w-fit items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Explore events
          </Link>
        </div>

        {error && (
          <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total tickets</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {tickets.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Valid</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {tickets.filter((ticket) => ticket.status === "VALID").length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Used</p>
            <p className="mt-2 text-3xl font-bold text-slate-700">
              {tickets.filter((ticket) => ticket.status === "USED").length}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="text-xl font-bold text-slate-900">
            Your bookings
          </h2>

          <div className="flex flex-wrap gap-2">
            {["All", "VALID", "USED"].map((option) => (
              <button
                key={option}
                onClick={() => setFilter(option)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  filter === option
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                {option === "VALID" ? "Valid" : option === "USED" ? "Used" : "All"}
              </button>
            ))}
          </div>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <p className="text-4xl">🎟️</p>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              No tickets found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Reserve a ticket for an event and it will appear here.
            </p>
            <Link
              to="/events"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
            >
              Browse events
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredTickets.map((ticket) => (
              <article
                key={ticket.ticket_id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                        {ticket.category_name}
                      </span>
                      <h3 className="mt-2 text-lg font-bold text-slate-900">
                        {ticket.event_title}
                      </h3>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(ticket.status)}`}
                    >
                      {ticket.status}
                    </span>
                  </div>

                  <div className="mt-5 space-y-3 text-sm text-slate-600">
                    <p>📅 {formatDate(ticket.starts_at)}</p>
                    <p>🕒 {formatTime(ticket.starts_at)}</p>
                    <p>📍 {ticket.location}</p>
                  </div>

                  <div className="mt-5 flex flex-col gap-3 border-t border-dashed border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs text-slate-400">Ticket number</p>
                      <p className="mt-1 font-mono text-sm font-semibold text-slate-800">
                        #{ticket.ticket_id}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        setSelectedTicket(
                          selectedTicket === ticket.ticket_id
                            ? null
                            : ticket.ticket_id
                        )
                      }
                      className="rounded-lg border border-blue-600 px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                    >
                      {selectedTicket === ticket.ticket_id
                        ? "Hide QR code"
                        : "View ticket QR"}
                    </button>
                  </div>

                  {selectedTicket === ticket.ticket_id && (
                    <div className="mt-5 rounded-xl bg-slate-50 p-5 text-center">
                      <p className="font-semibold text-slate-900">
                        Your event QR code
                      </p>
                      <div className="mx-auto mt-4 flex w-fit rounded-xl bg-white p-4">
                        <QRCodeSVG
                          value={ticket.qr_token}
                          size={180}
                          level="H"
                        />
                      </div>

<button
  type="button"
  onClick={() => copyQrToken(ticket.qr_token)}
  className="mt-4 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
>
  Copy QR Token
</button>

                      <p className="mt-3 text-xs text-slate-500">
                        Present this code at the event entrance.
                      </p>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default MyTickets;
