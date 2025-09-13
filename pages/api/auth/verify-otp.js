import { verifyOtp, setAuthCookie } from '../../../lib/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ error: 'Email and OTP are required' });
  }

  try {
    const result = await verifyOtp(email, otp);
    if (!result.success) {
      return res.status(401).json({ error: 'Invalid OTP' });
    }

    setAuthCookie(res, result.token);
    res.status(200).json({ success: true, email: result.email });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ error: 'Invalid or expired OTP' });
  }
}