
import { Link } from "react-router-dom";

function EventCard({ event }) {
  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="p-5">
        <h2 className="text-lg font-semibold text-slate-900">
          {event.title}
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          {event.description}
        </p>

        <div className="mt-4 space-y-1 text-sm text-slate-500">
          <p>📅 {event.date}</p>
          <p>📍 {event.location}</p>
        </div>

        <Link
          to={`/events/${event.id}`}
          className="mt-5 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          View details
        </Link>
      </div>
    </article>
  );
}

export default EventCard;
