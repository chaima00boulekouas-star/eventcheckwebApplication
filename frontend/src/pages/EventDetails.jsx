
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/client";

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load the real event from FastAPI
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/events/${id}`);
        setEvent(response.data);

        // Select the first category automatically
        if (response.data.categories?.length > 0) {
          setSelectedCategory(String(response.data.categories[0].id));
        }
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Could not load this event. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  // Reserve one ticket
  const handleReservation = async () => {
    if (!sessionStorage.getItem("access_token")) {
      navigate("/login");
      return;
    }

    if (!selectedCategory) {
      setError("Please select a ticket category.");
      return;
    }

    try {
      setBooking(true);
      setError("");
      setSuccess("");

      const response = await api.post(`/events/${id}/reservations`, {
        category_id: Number(selectedCategory),
      });

      // Save the returned QR ticket for the My Tickets page
      const savedTicket = {
        ticket_id: response.data.ticket_id,
        status: response.data.status,
        qr_token: response.data.qr_token,
      };

      sessionStorage.setItem(
        "new_ticket",
        JSON.stringify(savedTicket)
      );

      setSuccess("Your ticket has been reserved successfully!");

      // Open My Tickets after a short moment
      setTimeout(() => {
        navigate("/my-tickets");
      }, 1200);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Reservation failed. Please try again."
      );
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50">
        <p className="text-lg font-semibold text-slate-600">
          Loading event...
        </p>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-5">
        <div className="max-w-md text-center">
          <p className="text-6xl">🔍</p>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Event not found
          </h1>
          <p className="mt-3 text-slate-500">
            {error || "This event does not exist or is unavailable."}
          </p>
          <Link
            to="/events"
            className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
          >
            Back to events
          </Link>
        </div>
      </main>
    );
  }

  const eventDate = new Date(event.starts_at);
  const availableCategories = event.categories || [];

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <Link
          to="/events"
          className="text-sm font-semibold text-slate-500 hover:text-blue-600"
        >
          ← Back to events
        </Link>

        <section className="mt-6 overflow-hidden rounded-3xl bg-white shadow-sm">
          <div className="flex min-h-64 items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700 sm:min-h-80">
            <span className="text-8xl">🎟️</span>
          </div>

          <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_350px]">
            <div>
              <span className="inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
                {event.is_outdoor ? "Outdoor event" : "Indoor event"}
              </span>

              <h1 className="mt-5 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                {event.title}
              </h1>

              <p className="mt-6 whitespace-pre-line text-base leading-8 text-slate-600">
                {event.description || "No description provided."}
              </p>

              <div className="mt-10">
                <h2 className="text-xl font-bold text-slate-900">
                  Available ticket categories
                </h2>

                <div className="mt-4 space-y-3">
                  {availableCategories.map((category) => {
                    const remaining =
                      category.capacity - category.reserved_count;

                    return (
                      <label
                        key={category.id}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition ${
                          selectedCategory === String(category.id)
                            ? "border-blue-600 bg-blue-50"
                            : "border-slate-200 hover:border-blue-300"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="ticketCategory"
                            value={category.id}
                            checked={
                              selectedCategory === String(category.id)
                            }
                            onChange={(e) =>
                              setSelectedCategory(e.target.value)
                            }
                            disabled={remaining <= 0}
                            className="h-4 w-4 accent-blue-600"
                          />

                          <div>
                            <p className="font-semibold text-slate-900">
                              {category.name}
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                              {remaining > 0
                                ? `${remaining} places remaining`
                                : "Sold out"}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`text-sm font-semibold ${
                            remaining > 0
                              ? "text-emerald-600"
                              : "text-red-600"
                          }`}
                        >
                          {remaining > 0 ? "Available" : "Sold out"}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {availableCategories.length === 0 && (
                  <p className="mt-4 text-sm text-slate-500">
                    No ticket categories are available for this event.
                  </p>
                )}
              </div>
            </div>

            <aside className="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h2 className="text-lg font-bold text-slate-900">
                Event information
              </h2>

              <div className="mt-6 space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Date
                  </p>
                  <p className="mt-1 font-medium text-slate-800">
                    {eventDate.toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Time
                  </p>
                  <p className="mt-1 font-medium text-slate-800">
                    {eventDate.toLocaleTimeString(undefined, {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Location
                  </p>
                  <p className="mt-1 font-medium text-slate-800">
                    {event.location}
                  </p>
                </div>
              </div>

              {error && (
                <div className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {success && (
                <div className="mt-6 rounded-xl bg-green-50 p-3 text-sm text-green-700">
                  {success}
                </div>
              )}

              <button
                onClick={handleReservation}
                disabled={
                  booking ||
                  !selectedCategory ||
                  availableCategories.length === 0 ||
                  availableCategories.every(
                    (category) =>
                      category.capacity - category.reserved_count <= 0
                  )
                }
                className="mt-8 w-full rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {booking ? "Reserving..." : "Reserve my ticket"}
              </button>

              <p className="mt-3 text-center text-xs leading-5 text-slate-400">
                You can reserve only one ticket for this event.
              </p>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}

export default EventDetails;
