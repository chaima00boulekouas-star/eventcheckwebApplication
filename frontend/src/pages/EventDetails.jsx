
import { useParams, Link } from "react-router-dom";

const sampleEvents = [
  {
    id: 1,
    title: "Tech Innovation Summit",
    description:
      "Discover new technologies, meet developers and explore the future of innovation. Join students, professionals and technology enthusiasts for a day of inspiring talks, networking and exciting discoveries.",
    date: "January 18, 2027",
    time: "09:00 AM - 04:00 PM",
    location: "Main University Hall",
    category: "Technology",
    availability: "120 seats left",
    emoji: "💻",
    color: "from-blue-500 to-indigo-600",
  },
  {
    id: 2,
    title: "Creative Arts Exhibition",
    description:
      "A celebration of student creativity, art, design and imagination. Explore original artwork and discover the amazing talent across campus.",
    date: "January 22, 2027",
    time: "10:00 AM - 05:00 PM",
    location: "Arts Building",
    category: "Arts",
    availability: "45 seats left",
    emoji: "🎨",
    color: "from-pink-500 to-rose-500",
  },
  {
    id: 3,
    title: "Entrepreneurship Day",
    description:
      "Meet inspiring founders and discover how to turn ideas into real projects. Learn about entrepreneurship, innovation and building your own future.",
    date: "January 25, 2027",
    time: "09:30 AM - 03:00 PM",
    location: "Conference Center",
    category: "Business",
    availability: "80 seats left",
    emoji: "🚀",
    color: "from-orange-400 to-amber-500",
  },
  {
    id: 4,
    title: "Campus Music Festival",
    description:
      "Enjoy an evening of live performances and amazing student talent. Bring your friends and experience an unforgettable campus celebration.",
    date: "February 02, 2027",
    time: "05:00 PM - 10:00 PM",
    location: "University Garden",
    category: "Entertainment",
    availability: "200 seats left",
    emoji: "🎵",
    color: "from-purple-500 to-violet-600",
  },
  {
    id: 5,
    title: "AI & Robotics Workshop",
    description:
      "Explore artificial intelligence and robotics through practical activities. Discover new technologies and learn through hands-on experiences.",
    date: "February 08, 2027",
    time: "10:00 AM - 02:00 PM",
    location: "Engineering Department",
    category: "Technology",
    availability: "30 seats left",
    emoji: "🤖",
    color: "from-cyan-500 to-blue-600",
  },
  {
    id: 6,
    title: "Student Career Fair",
    description:
      "Connect with companies, explore career opportunities and build your network. Meet recruiters and discover exciting career possibilities.",
    date: "February 14, 2027",
    time: "09:00 AM - 04:00 PM",
    location: "Central Campus",
    category: "Business",
    availability: "150 seats left",
    emoji: "💼",
    color: "from-emerald-500 to-teal-600",
  },
];

function EventDetails() {
  const { id } = useParams();

  const event = sampleEvents.find(
    (item) => item.id === Number(id)
  );

  if (!event) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-5">
        <div className="max-w-md text-center">
          <p className="text-6xl">🔍</p>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Event not found
          </h1>
          <p className="mt-3 text-slate-500">
            This event doesn't exist or may have been removed.
          </p>
          <Link
            to="/events"
            className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Back to events
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
        >
          ← Back to events
        </Link>

        <section className="mt-6 overflow-hidden rounded-3xl bg-white shadow-sm">
          <div
            className={`flex min-h-64 items-center justify-center bg-gradient-to-br ${event.color} sm:min-h-80`}
          >
            <span className="text-8xl drop-shadow-xl sm:text-9xl">
              {event.emoji}
            </span>
          </div>

          <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_320px] lg:p-12">
            <div>
              <span className="inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
                {event.category}
              </span>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                {event.title}
              </h1>

              <p className="mt-6 text-base leading-8 text-slate-600">
                {event.description}
              </p>

              <div className="mt-10">
                <h2 className="text-xl font-bold text-slate-900">
                  About this event
                </h2>

                <p className="mt-3 leading-7 text-slate-600">
                  Don't miss this opportunity to connect with
                  your campus community, discover new experiences
                  and make unforgettable memories.
                </p>
              </div>
            </div>

            <aside className="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h2 className="text-lg font-bold text-slate-900">
                Event information
              </h2>

              <div className="mt-6 space-y-6">
                <div className="flex gap-3">
                  <span className="text-xl">📅</span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Date
                    </p>
                    <p className="mt-1 font-medium text-slate-800">
                      {event.date}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="text-xl">🕒</span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Time
                    </p>
                    <p className="mt-1 font-medium text-slate-800">
                      {event.time}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="text-xl">📍</span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Location
                    </p>
                    <p className="mt-1 font-medium text-slate-800">
                      {event.location}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="text-xl">🎟️</span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Availability
                    </p>
                    <p className="mt-1 font-medium text-emerald-600">
                      {event.availability}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-slate-200 pt-6">
                <Link
                  to="/login"
                  className="block w-full rounded-xl bg-blue-600 px-5 py-3.5 text-center font-semibold text-white transition hover:bg-blue-700"
                >
                  Sign in to register
                </Link>

                <p className="mt-3 text-center text-xs leading-5 text-slate-400">
                  Sign in to continue with event registration.
                </p>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}

export default EventDetails;
