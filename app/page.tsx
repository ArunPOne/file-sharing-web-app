"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Check if user has a token
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-8">
      <h1 className="text-6xl font-bold ">File Sharing Web App</h1>
      <p className="text-2xl mb-10 text-white">
        A simple cloud-based file sharing system
      </p>

      <div className="flex space-x-4 mt-6">
        {!isLoggedIn ? (
          <>
            <Link
              href="/register"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Register
            </Link>

            <Link
              href="/login"
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Login
            </Link>
          </>
        ) : (
          <>
            <Link
              href="/upload"
              className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-800"
            >
              Upload
            </Link>

            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </div>
  );
}