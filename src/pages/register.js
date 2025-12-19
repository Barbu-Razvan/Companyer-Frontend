import { useAuth, useUsers } from "App";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { setUser, setToken } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      setError("Te rog completează toate câmpurile.");
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (!data.error) {
        console.log("Login success:", data);
        setUser({username: data.username, role: data.role})
        setToken(data.token);
        navigate("/");
      } else {
        setError("Credențialele sunt invalide.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("A apărut o eroare. Te rugăm să încerci mai târziu.");
    }
  };

  return (
    <div className="w-full h-[calc(100vh-7rem)] lg:h-[calc(100vh-4rem)] p-4 text-gray-800 bg-gray-50 flex justify-center items-center">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-md">
        <h1 className="text-2xl font-semibold mb-6 text-center">Register</h1>

        {error && <p className="text-red-500 mb-4 text-sm">{error}</p>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-2 rounded mt-2 transition-colors"
          >
            Register
          </button>
          <Link
            to="/login"
            className="block w-full hover:underline text-center text-gray transition-colors"
          >
            Already have an account? Click here to Login
          </Link>
        </form>
      </div>
    </div>
  );
}
