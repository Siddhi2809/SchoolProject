import Link from 'next/link';

export default function Navbar({ user }) {
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/';
    } catch (err) {
      console.error('Logout error:', err);
      window.location.href = '/';
    }
  };

  return (
    <nav className="bg-blue-700 text-white shadow-md">
      <div className="max-w-6xl mx-auto flex justify-between items-center p-4">
        <Link href="/" className="text-xl font-bold hover:text-gray-200 transition">
          School Manager
        </Link>
        <div className="space-x-6">
          <Link href="/" className="hover:text-gray-200 transition">Home</Link>
          <Link href="/showSchools" className="hover:text-gray-200 transition">Show Schools</Link>
          {user ? (
            <>
              <Link href="/addSchool" className="hover:text-gray-200 transition">Add School</Link>
              <span className="text-sm">({user.email})</span>
              <button onClick={handleLogout} className="hover:text-gray-200 transition">Logout</button>
            </>
          ) : (
            <Link href="/login" className="hover:text-gray-200 transition">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}