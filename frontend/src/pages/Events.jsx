
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

const sampleEvents = [
  {
    id: 1,
    title: "Tech Innovation Summit",
    description: "Discover new technologies, meet developers and explore the future of innovation.",
    date: "January 18, 2027",
    location: "Main University Hall",
    category: "Technology",
    availability: "120 seats left",
    emoji: "💻",
    color: "from-blue-500 to-indigo-600",
  },
  {
    id: 2,
    title: "Creative Arts Exhibition",
    description: "A celebration of student creativity, art, design and imagination.",
    date: "January 22, 2027",
    location: "Arts Building",
    category: "Arts",
    availability: "45 seats left",
    emoji: "🎨",
    color: "from-pink-500 to-rose-500",
  },
  {
    id: 3,
    title: "Entrepreneurship Day",
    description: "Meet inspiring founders and discover how to turn ideas into real projects.",
    date: "January 25, 2027",
    location: "Conference Center",
    category: "Business",
    availability: "80 seats left",
    emoji: "🚀",
    color: "from-orange-400 to-amber-500",
  },
  {
    id: 4,
    title: "Campus Music Festival",
    description: "Enjoy an evening of live performances and amazing student talent.",
    date: "February 02, 2027",
    location: "University Garden",
    category: "Entertainment",
    availability: "200 seats left",
    emoji: "🎵",
    color: "from-purple-500 to-violet-600",
  },
  {
    id: 5,
    title: "AI & Robotics Workshop",
    description: "Explore artificial intelligence and robotics through practical activities.",
    date: "February 08, 2027",
    location: "Engineering Department",
    category: "Technology",
    availability: "30 seats left",
    emoji: "🤖",
    color: "from-cyan-500 to-blue-600",
  },
  {
    id: 6,
    title: "Student Career Fair",
    description: "Connect with companies, explore career opportunities and build your network.",
    date: "February 14, 2027",
    location: "Central Campus",
    category: "Business",
    availability: "150 seats left",
    emoji: "💼",
    color: "from-emerald-500 to-teal-600",
  },
];

const categories = [
  "All",
  "Technology",
  "Arts",
  "Business",
  "Entertainment",
];

function Events() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredEvents = useMemo(() => {
    return sampleEvents.filter((event) => {
      const matchesCategory =
        activeCategory === "All" ||
        event.category === activeCategory;

      const searchTerm = search.toLowerCase();

      const matchesSearch =
        event.title.toLowerCase().includes(searchTerm) ||
        event.location.toLowerCase().includes(searchTerm);

      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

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
                  aria-label="Search events or locations"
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
              <p className="text-2xl font-bold">6+</p>
              <p className="mt-1 text-sm text-slate-300">Sample events</p>
            </div>

            <div>
              <p className="text-2xl font-bold">4</p>
              <p className="mt-1 text-sm text-slate-300">Categories</p>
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

        <div className="mt-8 flex gap-2 overflow-x-auto pb-3">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition ${
                activeCategory === category
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {filteredEvents.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
            <p className="text-4xl">🔍</p>

            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              No events found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try another search or choose a different category.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("All");
              }}
              className="mt-5 font-semibold text-blue-600 hover:text-blue-700"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filteredEvents.map((event) => (
              <article
                key={event.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div
                  className={`flex h-44 items-center justify-center bg-gradient-to-br ${event.color}`}
                >
                  <span className="text-7xl drop-shadow-lg">
                    {event.emoji}
                  </span>
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {event.category}
                    </span>

                    <span className="text-xs font-medium text-emerald-600">
                      {event.availability}
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-bold text-slate-900">
                    {event.title}
                  </h3>

                  <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                    {event.description}
                  </p>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                    <p>📅 {event.date}</p>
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
