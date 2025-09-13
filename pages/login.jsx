// pages/login.jsx (new: OTP login form)
'use client';
import { useState } from 'react';
import { useRouter } from 'next/router';
import Navbar from '@/components/Navbar';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('email');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email) return setMessage('Email is required');
    setLoading(true);
    const res = await fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    setLoading(false);
    if (res.ok) {
      setStep('otp');
      setMessage('OTP sent to your email!');
    } else {
      const err = await res.json();
      setMessage(err.error || 'Failed to send OTP');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) return setMessage('Enter a valid 6-digit OTP');
    setLoading(true);
    const res = await fetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp })
    });
    setLoading(false);
    if (res.ok) {
      router.push('/');
    } else {
      const err = await res.json();
      setMessage(err.error || 'Invalid OTP');
    }
  };

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-md px-4 py-8">
        <div className="card p-6">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Login with OTP</h1>
          <p className="text-sm text-slate-600 mb-6">Enter your email to receive a 6-digit code (expires in 10 min).</p>

          {step === 'email' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="input w-full"
                required
              />
              <button type="submit" disabled={loading} className="btn btn-primary w-full">
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                maxLength={6}
                className="input w-full text-center text-lg"
                required
              />
              <button type="submit" disabled={loading} className="btn btn-primary w-full">
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
            </form>
          )}
          {message && <p className={`mt-4 text-sm ${step === 'otp' && message.includes('sent') ? 'text-green-600' : 'text-red-600'}`}>{message}</p>}
          <button onClick={() => { setStep('email'); setOtp(''); setMessage(''); }} className="mt-4 text-sm text-blue-600 hover:underline">
            {step === 'otp' ? 'Change Email' : ''}
          </button>
        </div>
      </main>
    </>
  );
}
