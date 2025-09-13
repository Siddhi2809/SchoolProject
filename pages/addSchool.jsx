import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';

export default function AddSchool() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (res.ok && data.user) {
          setUser(data.user);
        } else {
          router.push('/login'); // Redirect to login if not authenticated
        }
      } catch (err) {
        console.error('Auth check error:', err);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, [router]);

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (key === 'image') {
          formData.append(key, value[0]); // File input
        } else {
          formData.append(key, value);
        }
      });

      const res = await fetch('/api/schools', {
        method: 'POST',
        body: formData,
      });

      const result = await res.json();
      if (res.ok) {
        alert('School added successfully!');
        router.push('/showSchools');
      } else {
        setError(result.error || 'Failed to add school');
      }
    } catch (err) {
      console.error('Submit error:', err);
      setError('Failed to add school');
    }
  };

  if (loading) return <p>Checking authentication...</p>;
  if (!user) return null; // Redirecting to login

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Add a School</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block">School Name</label>
          <input
            type="text"
            {...register('name', { required: 'School name is required' })}
            className="w-full border p-2 rounded"
          />
          {errors.name && <p className="text-red-500">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block">Address</label>
          <input
            type="text"
            {...register('address', { required: 'Address is required' })}
            className="w-full border p-2 rounded"
          />
          {errors.address && <p className="text-red-500">{errors.address.message}</p>}
        </div>
        <div>
          <label className="block">City</label>
          <input
            type="text"
            {...register('city', { required: 'City is required' })}
            className="w-full border p-2 rounded"
          />
          {errors.city && <p className="text-red-500">{errors.city.message}</p>}
        </div>
        <div>
          <label className="block">State</label>
          <input
            type="text"
            {...register('state', { required: 'State is required' })}
            className="w-full border p-2 rounded"
          />
          {errors.state && <p className="text-red-500">{errors.state.message}</p>}
        </div>
        <div>
          <label className="block">Contact Number</label>
          <input
            type="text"
            {...register('contact', {
              required: 'Contact number is required',
              pattern: { value: /^\d{10}$/, message: 'Must be a 10-digit number' },
            })}
            className="w-full border p-2 rounded"
          />
          {errors.contact && <p className="text-red-500">{errors.contact.message}</p>}
        </div>
        <div>
          <label className="block">Email</label>
          <input
            type="email"
            {...register('email', { required: 'Email is required' })}
            className="w-full border p-2 rounded"
          />
          {errors.email && <p className="text-red-500">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block">Image</label>
          <input
            type="file"
            {...register('image', { required: 'Image is required' })}
            className="w-full border p-2 rounded"
          />
          {errors.image && <p className="text-red-500">{errors.image.message}</p>}
        </div>
        <button type="submit" className="bg-blue-500 text-white p-2 rounded">
          Add School
        </button>
      </form>
    </div>
  );
}