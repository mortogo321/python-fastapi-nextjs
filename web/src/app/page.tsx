'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getToken, removeTokens } from '@/lib/auth';

export default function HomePage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    setIsAuthenticated(!!getToken());
  }, []);

  const handleLogout = () => {
    removeTokens();
    setIsAuthenticated(false);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-4xl font-bold mb-4">FastAPI + Next.js Demo</h1>
        <p className="text-gray-600 mb-8">
          A production-ready full-stack application with authentication, CRUD operations,
          and Docker deployment.
        </p>

        <div className="flex gap-4 justify-center">
          {isAuthenticated ? (
            <>
              <Link href="/dashboard" className="btn-primary">
                Dashboard
              </Link>
              <button onClick={handleLogout} className="btn-secondary">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-primary">
                Login
              </Link>
              <Link href="/register" className="btn-secondary">
                Register
              </Link>
            </>
          )}
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="card">
            <h3 className="font-semibold mb-2">FastAPI Backend</h3>
            <p className="text-sm text-gray-600">
              High-performance async API with SQLAlchemy ORM and JWT authentication.
            </p>
          </div>
          <div className="card">
            <h3 className="font-semibold mb-2">Next.js Frontend</h3>
            <p className="text-sm text-gray-600">
              Modern React framework with TypeScript and Tailwind CSS.
            </p>
          </div>
          <div className="card">
            <h3 className="font-semibold mb-2">Docker Ready</h3>
            <p className="text-sm text-gray-600">
              Multi-stage builds for development and production environments.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
