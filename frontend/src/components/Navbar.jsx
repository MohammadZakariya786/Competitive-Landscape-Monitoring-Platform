import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { Menu, X, Home, LayoutDashboard, Bell, BarChart2, Users, RefreshCw } from "lucide-react";

export default function Navbar() {
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="bg-white shadow fixed top-0 left-0 right-0 z-999">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* LOGO */}
        <div className="flex items-center gap-2 text-primary text-xl font-bold">
          <RefreshCw className="w-6 h-6 text-sky-600" />
          CompetitorMonitor
        </div>

        {/* Mobile Menu Button */}
        <button
          className="sm:hidden block text-slate-700"
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        {/* MENU */}
        <div
          className={`${
            open ? "block" : "hidden"
          } sm:flex sm:items-center sm:gap-6 absolute sm:static bg-white left-0 w-full top-16 sm:w-auto p-4 sm:p-0 shadow sm:shadow-none`}
        >
          {/* STATIC HOME LINK (VISIBLE ALWAYS) */}
          <Link
            to="/"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 text-slate-600 hover:text-sky-500 py-2"
          >
            <Home className="w-4 h-4" /> Home
          </Link>

          {/* SHOW ONLY IF LOGGED IN */}
          {token && (
            <>
              <Link
                to="/dashboard"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 text-slate-600 hover:text-sky-500 py-2"
              >
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </Link>

              <Link
                to="/competitors"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 text-slate-600 hover:text-sky-500 py-2"
              >
                <Users className="w-4 h-4" /> Competitors
              </Link>

              <Link
                to="/updates"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 text-slate-600 hover:text-sky-500 py-2"
              >
                <RefreshCw className="w-4 h-4" /> Updates
              </Link>

              <Link
                to="/insights"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 text-slate-600 hover:text-sky-500 py-2"
              >
                <BarChart2 className="w-4 h-4" /> Insights
              </Link>

              <Link
                to="/alerts"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 text-slate-600 hover:text-sky-500 py-2"
              >
                <Bell className="w-4 h-4" /> Alerts
              </Link>

              <Link
                to="/comparedashboard"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 text-slate-600 hover:text-sky-500 py-2"
              >
                <BarChart2 className="w-4 h-4" /> Comparison
              </Link>
            </>
          )}

          {/* RIGHT SIDE (USER + LOGOUT) */}
          {token && (
            <div className="flex items-center gap-4 mt-4 sm:mt-0 border-t sm:border-none pt-3 sm:pt-0">
              <div className="font-medium bg-green-200 px-3 py-1 rounded-md text-sm text-zinc-900">
                Hi, {user?.name || "User"}
              </div>
              <button
                onClick={handleLogout}
                className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}




//backup
// import React, { useContext } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import { AuthContext } from '../context/AuthContext';

// export default function Navbar() {
//   const { user, logout } = useContext(AuthContext);
//   const navigate = useNavigate();

//   function handleLogout() {
//     logout();
//     navigate('/login');
//   }

//   return (
//     <nav className="bg-white shadow">
//       <div className="container mx-auto px-4 py-3 flex items-center justify-between">
//         <div className="flex items-center gap-3">
//           <div className="text-xl font-bold text-primary">CompetitorMonitor</div>
//           <Link to="/" className="text-sm text-slate-600 hover:underline">Home</Link>
//           <Link to="/dashboard" className="text-sm text-slate-600 hover:underline">Dashboard</Link>
//           <Link to="/competitors" className="text-sm text-slate-600 hover:underline">Competitors</Link>
//           <Link to="/updates" className="text-sm text-slate-600 hover:underline">Updates</Link>
//           <Link to="/insights" className="text-sm text-slate-600 hover:underline">Insights</Link>
//           <Link to="/alerts" className="text-sm text-slate-600 hover:underline">Alerts</Link>
//           <Link to="/comparedashboard" className="text-sm text-slate-600 hover:underline">Competitor Comparison</Link>

//         </div>
//         <div className="flex items-center gap-4">
//           <div className="text-sm text-slate-600">Hi, {user?.name || 'User'}</div>
//           <button onClick={handleLogout} className="btn bg-red-500">Logout</button>
//         </div>
//       </div>
//     </nav>
//   );
// }
