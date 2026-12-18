
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Navbar() {
  const { isAuthenticated, user } = useAuth();

  const isOrganizer = user?.role === "organizer";
  const isParticipant = user?.role === "participant";

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link to="/events" className="text-xl font-bold text-blue-700">
          EventCheck
        </Link>

        <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-slate-600">
          <Link to="/events" className="hover:text-blue-700">
            Events
          </Link>

          {isOrganizer && (
            <>
              <Link to="/dashboard" className="hover:text-blue-700">
                Dashboard
              </Link>

              <Link to="/create-event" className="hover:text-blue-700">
                Create Event
              </Link>

              <Link to="/scanner" className="hover:text-blue-700">
                Scanner
              </Link>
            </>
          )}

          {isParticipant && (
            <Link to="/my-tickets" className="hover:text-blue-700">
              My Tickets
            </Link>
          )}

          {!isAuthenticated && (
            <>
              <Link to="/login" className="hover:text-blue-700">
                Login
              </Link>

              <Link to="/register" className="hover:text-blue-700">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
