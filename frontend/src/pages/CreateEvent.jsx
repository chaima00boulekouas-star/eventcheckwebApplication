
import { useState } from "react";
import { Link } from "react-router-dom";

function CreateEvent() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    date: "",
    startTime: "",
    endTime: "",
    location: "",
    seats: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setMessage("");
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (form.endTime <= form.startTime) {
      setError("End time must be later than start time.");
      return;
    }

    setMessage("Demo event created successfully! No backend data was saved.");

    setForm({
      title: "",
      description: "",
      category: "",
      date: "",
      startTime: "",
      endTime: "",
      location: "",
      seats: "",
    });
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

  const labelClass = "text-sm font-semibold text-slate-700";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/events"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← Back to events
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            ORGANIZER DASHBOARD
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            Create an Event
          </h1>
          <p className="mt-3 text-slate-500">
            Share something exciting with your campus community.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <section>
            <h2 className="text-lg font-bold text-slate-900">
              Basic information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Tell participants what your event is about.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <label htmlFor="title" className={labelClass}>
                  Event title *
                </label>
                <input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Campus Technology Summit"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="description" className={labelClass}>
                  Event description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe your event, its activities and what participants can expect..."
                  rows={5}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="category" className={labelClass}>
                  Category *
                </label>
                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select a category</option>
                  <option value="Technology">Technology</option>
                  <option value="Arts">Arts</option>
                  <option value="Business">Business</option>
                  <option value="Education">Education</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Sports">Sports</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100" />

          <section>
            <h2 className="text-lg font-bold text-slate-900">
              Date and time
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              When will your event take place?
            </p>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="date" className={labelClass}>
                  Event date *
                </label>
                <input
                  id="date"
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="startTime" className={labelClass}>
                  Start time *
                </label>
                <input
                  id="startTime"
                  name="startTime"
                  type="time"
                  value={form.startTime}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="endTime" className={labelClass}>
                  End time *
                </label>
                <input
                  id="endTime"
                  name="endTime"
                  type="time"
                  value={form.endTime}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100" />

          <section>
            <h2 className="text-lg font-bold text-slate-900">
              Location and capacity
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Help participants find your event.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="location" className={labelClass}>
                  Event location *
                </label>
                <input
                  id="location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Main University Hall"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="seats" className={labelClass}>
                  Available seats *
                </label>
                <input
                  id="seats"
                  name="seats"
                  type="number"
                  min="1"
                  value={form.seats}
                  onChange={handleChange}
                  placeholder="e.g. 100"
                  className={inputClass}
                  required
                />
              </div>
            </div>
          </section>

          {message && (
            <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
              {message}
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <button
              type="reset"
              onClick={() => {
                setForm({
                  title: "",
                  description: "",
                  category: "",
                  date: "",
                  startTime: "",
                  endTime: "",
                  location: "",
                  seats: "",
                });
                setMessage("");
                setError("");
              }}
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Clear form
            </button>

            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Create Event →
            </button>
          </div>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          Frontend preview only. Event creation is not connected to the backend.
        </p>
      </div>
    </main>
  );
}

export default CreateEvent;
