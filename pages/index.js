// pages/index.jsx (updated: Add auth check for conditional rendering)
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function Home() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(data => {
        setUser(data.user || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading...</p>;

  return (
    <>
      <Navbar user={user} />
      <main className="relative">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_50%_0%,#dbeafe_0%,transparent_70%)]" />
        <section className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Manage schools with ease
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              Add new schools with images, and browse them in a clean, responsive grid.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {user ? (
                <>
                  <Link href="/addSchool" className="btn btn-primary">
                    Add a School
                  </Link>
                  <Link href="/showSchools" className="btn btn-ghost">
                    View Schools
                  </Link>
                </>
              ) : (
                <Link href="/login" className="btn btn-primary">
                  Login to Manage Schools
                </Link>
              )}
            </div>
            {user && <p className="mt-2 text-sm text-slate-500">Welcome back, {user.email}!</p>}
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            <div className="card p-5">
              <h3 className="font-semibold text-slate-900">Validated Forms</h3>
              <p className="mt-1 text-sm text-slate-600">Email + contact checks with crisp error states.</p>
            </div>
            <div className="card p-5">
              <h3 className="font-semibold text-slate-900">Image Uploads</h3>
              <p className="mt-1 text-sm text-slate-600">Files stored securely on Cloudinary.</p>
            </div>
            <div className="card p-5">
              <h3 className="font-semibold text-slate-900">Responsive Grid</h3>
              <p className="mt-1 text-sm text-slate-600">Elegant, ecommerce-like listing layout.</p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
