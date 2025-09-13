import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ShowSchools() {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchSchools() {
      try {
        const res = await fetch('/api/schools');
        const data = await res.json();
        if (res.ok) {
          console.log('Fetched schools:', data); // Debug
          // Validate image URLs
          const validatedSchools = data.map(school => ({
            ...school,
            image_url: school.image_url && school.image_url.startsWith('https://res.cloudinary.com')
              ? school.image_url
              : '/placeholder.jpg',
          }));
          setSchools(validatedSchools);
        } else {
          setError(data.error || 'Failed to fetch schools');
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setError('Failed to load schools');
      } finally {
        setLoading(false);
      }
    }
    fetchSchools();
  }, []);

  const handleImageError = (e, schoolName) => {
    console.error(`Image failed to load for school: ${schoolName}`, e);
    e.target.src = '/placeholder.jpg'; // Fallback image
  };

  if (loading) return <p className="text-center text-gray-500 text-lg">Loading schools...</p>;
  if (error) return <p className="text-center text-red-500 text-lg">{error}</p>;

  return (
    <div className="max-w-6xl mx-auto p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-blue-700">All Schools</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {schools.length === 0 ? (
          <p className="text-center text-gray-500 text-lg col-span-full">No schools found.</p>
        ) : (
          schools.map((school) => (
            <div
              key={school.id}
              className="border rounded-lg shadow-md bg-white p-4 hover:shadow-lg transition"
            >
              <img
                src={school.image_url}
                alt={school.name}
                className="w-full h-48 object-cover rounded-md mb-4"
                onError={(e) => handleImageError(e, school.name)}
              />
              <h2 className="text-xl font-semibold text-gray-800 mb-2">{school.name}</h2>
              <p className="text-gray-600">{school.address}, {school.city}, {school.state}</p>
              <p className="text-gray-600">Contact: {school.contact}</p>
              <p className="text-gray-600">Email: {school.email}</p>
            </div>
          ))
        )}
      </div>
      <Link
        href="/addSchool"
        className="mt-6 inline-block text-blue-500 hover:text-blue-700 font-medium underline"
      >
        Add a School (Login Required)
      </Link>
    </div>
  );
}