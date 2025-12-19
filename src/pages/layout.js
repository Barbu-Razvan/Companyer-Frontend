import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Home, Package, Users, BarChart, LogOut } from "lucide-react";
import { useAuth } from "App";

export default function MenuBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, setUser, token, setToken } = useAuth();

  useEffect(() => {
    if (!user && location.pathname != "/login" && location.pathname != "/register")
      navigate("/login");
    if (user && (location.pathname == "/login" || location.pathname == "/register"))
      navigate("/");
  }, [user])

  // console.log(user?.role == "Admin")
  const menuItems = [
    { name: user?.role == "ROLE_USER" ? "Company List" : "Manage Companies", path: "/", icon: <Home className="w-5 h-5" /> },
    ...(user?.role == "ROLE_ADMIN"
      ? [
        { name: "Manage Users", path: "/users", icon: <Users className="w-5 h-5" /> },
      ]
      : []),
  ];

  const handleLogout = () => {
    setToken("");
    setUser(null);
  };

  return (
    <div className="pt-12 lg:pt-16 pb-16 lg:pb-0 flex flex-col items-center bg-gray-50">

      {/* desktop */}
      <div className="hidden lg:block w-full h-16 fixed top-0 left-0 bg-primary-500 shadow-md">
        <nav className="w-full h-full flex items-center justify-between px-6 text-white">
          <Link to="/" className="flex items-center gap-3 select-none">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-7 h-7 text-white"
            >
              <path d="M4 4h16v2H4zm1 4h14v14H5zm2 2v10h10V10z" />
            </svg>
            <span className="text-xl font-semibold tracking-wide">Companyer</span>
          </Link>
          {user && <div className="flex items-center gap-6">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded-md transition-colors 
                   ${isActive ? "bg-primary-600" : "hover:bg-primary-400"}`
                }
              >
                {item.icon}
                <span className="font-medium">{item.name}</span>
              </NavLink>
            ))}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-primary-400 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>}
        </nav>
      </div>

      {/* mobile */}
      <Link
        to="/"
        className="lg:hidden w-max h-12 fixed top-0 bg-primary-500 shadow-md flex items-center gap-3 select-none px-5 pb-2 rounded-b-2xl"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-7 h-7 text-white"
        >
          <path d="M4 4h16v2H4zm1 4h14v14H5zm2 2v10h10V10z" />
        </svg>
        <span className="text-xl font-semibold tracking-wide text-white">Companyer</span>
      </Link>
      {user && <>
        <button
          onClick={handleLogout}
          className="lg:hidden fixed size-12 top-0 right-0 text-white rounded-bl-2xl bg-primary-500 hover:bg-primary-400 shadow-md flex items-center justify-center"
        >
          <LogOut className="w-6 h-6 -mt-1 -mr-2" />
        </button>
        <div className="lg:hidden fixed bottom-0 left-0 w-full bg-primary-500 shadow-inner">
          <nav className="flex justify-around items-center h-16 text-white">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center w-full h-full py-1 transition-colors 
                 ${isActive ? "bg-primary-600" : "hover:bg-primary-400"}`
                }
              >
                {item.icon}
                <span className="text-xs text-center">{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </>}

      {/* page */}
      <Outlet />
    </div>
  );
}
