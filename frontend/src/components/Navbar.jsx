
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();

  const role = user?.role?.toLowerCase();

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">

        <Link
          to="/events"
          className="text-xl font-bold text-blue-700"
        >
          EventCheck
        </Link>

        <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-slate-600">

          <Link to="/events">
            Events
          </Link>

          {!isAuthenticated && (
            <>
              <Link to="/login">
                Login
              </Link>

              <Link to="/register">
                Register
              </Link>
            </>
          )}

          {isAuthenticated && role === "participant" && (
            <Link to="/my-tickets">
              My Tickets
            </Link>
          )}

          {isAuthenticated && role === "organizer" && (
            <>
              <Link to="/dashboard">
                Dashboard
              </Link>

              <Link to="/create-event">
                Create Event
              </Link>

              <Link to="/scanner">
                Scanner
              </Link>
            </>
          )}

          {isAuthenticated && (
            <button
              onClick={logout}
              className="rounded-lg bg-red-50 px-4 py-2 text-red-600 hover:bg-red-100"
            >
              Logout
            </button>
          )}

        </div>
      </div>
    </nav>
  );
}

export default Navbar;
