import React from "react";

export default function LoadingPage() {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-gray-200 via-primary-500 to-gray-800 animate-gradient-x">
      <div className="flex items-center gap-3 select-none drop-shadow-2xl mb-20">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-14 h-14 text-white"
        >
          <path d="M4 4h16v2H4zm1 4h14v14H5zm2 2v10h10V10z" />
        </svg>
        <span className="text-5xl font-semibold tracking-wide text-white">Companyer</span>
      </div>

      {/* Bouncing dots */}
      <div className="flex gap-2">
        <span className="w-4 h-4 bg-white rounded-full animate-bounce delay-150"></span>
        <span className="w-4 h-4 bg-white rounded-full animate-bounce delay-300"></span>
        <span className="w-4 h-4 bg-white rounded-full animate-bounce delay-450"></span>
      </div>

      <p className="mt-6 text-white text-xl font-semibold tracking-wide">
        Se încarcă, vă rugăm așteptați...
      </p>

      {/* Tailwind extra animations */}
      <style jsx>{`
        @keyframes bounce-delay {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }
        .animate-bounce { animation: bounce-delay 1.4s infinite ease-in-out; }
        .delay-150 { animation-delay: 0.15s; }
        .delay-300 { animation-delay: 0.3s; }
        .delay-450 { animation-delay: 0.45s; }
        @keyframes gradient-x {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 5s ease infinite;
        }
      `}</style>
    </div>
  );
}
