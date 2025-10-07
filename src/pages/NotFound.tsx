import { useRouterState, Link } from "@tanstack/react-router";
import { useEffect } from "react";

const NotFound = () => {
  const routerState = useRouterState();
  const location = routerState.location;

  useEffect(() => {
    if (location.pathname) {
      console.error(
        "404 Error: User attempted to access non-existent route:",
        location.pathname,
      );
    }
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800 text-white">
      <div className="text-center p-8 bg-gray-800/50 rounded-xl shadow-2xl border border-gray-700 backdrop-blur-sm">
        <h1 className="text-6xl font-bold text-purple-400 mb-4">404</h1>
        <p className="text-xl text-gray-300 mb-8">Oops! Page not found</p>
        <Link
          to="/"
          className="inline-block px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors"
        >
          Return to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;