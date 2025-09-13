import nodemailer from 'nodemailer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { serialize } from 'cookie'; // Explicitly import serialize
import { connectDB } from './db';

// Gmail SMTP transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER, // Your Gmail address (e.g., rajb81008@gmail.com)
    pass: process.env.GMAIL_PASS, // Your Gmail App Password
  },
});

export async function sendOtp(email) {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

  const db = await connectDB();
  try {
    // Clear old OTPs
    await db.execute('DELETE FROM otps WHERE email = ?', [email]);
    // Insert new OTP
    const hashedOtp = await bcrypt.hash(otp, 10);
    await db.execute(
      'INSERT INTO otps (email, code, expires_at) VALUES (?, ?, ?)',
      [email, hashedOtp, expiresAt]
    );

    // Send OTP email via Gmail
    const mailOptions = {
      from: `"School Manager" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: 'Your School Manager OTP',
      html: `<p>Your 6-digit OTP is <strong>${otp}</strong>. It expires in 10 minutes.</p>`,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('OTP email sent via Gmail:', result); // Debug

    return { success: true };
  } catch (err) {
    console.error('Email send error:', err);
    throw new Error('Failed to send OTP');
  } finally {
    await db.end();
  }
}

export async function verifyOtp(email, otp) {
  const db = await connectDB();
  try {
    const [rows] = await db.execute(
      'SELECT * FROM otps WHERE email = ? AND expires_at > NOW()',
      [email]
    );
    if (rows.length === 0) {
      throw new Error('Invalid or expired OTP');
    }

    const isValid = await bcrypt.compare(otp, rows[0].code);
    if (!isValid) {
      throw new Error('Invalid OTP');
    }

    // Clear OTP after verification
    await db.execute('DELETE FROM otps WHERE email = ?', [email]);

    // Register user if not exists
    const [userRows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (userRows.length === 0) {
      await db.execute('INSERT INTO users (email) VALUES (?)', [email]);
    }

    // Generate JWT
    const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '1h' });
    return { success: true, token, email };
  } catch (err) {
    console.error('OTP verification error:', err);
    throw err;
  } finally {
    await db.end();
  }
}

export async function getUserFromReq(req) {
  const cookies = req.headers.cookie || '';
  const cookieObj = cookies.split(';').reduce((acc, c) => {
    const [key, value] = c.trim().split('=');
    acc[key] = value;
    return acc;
  }, {});
  const token = cookieObj['auth_token'];
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const db = await connectDB();
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [decoded.email]);
    await db.end();
    return rows.length > 0 ? { email: rows[0].email } : null;
  } catch (err) {
    console.error('Token verification error:', err);
    return null;
  }
}

export function setAuthCookie(res, token) {
  console.log('Setting auth cookie with token:', token); // Debug
  if (typeof serialize !== 'function') {
    console.error('Serialize function is not available');
    throw new Error('Cookie serialization failed');
  }
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 1000, // 1 hour
    path: '/',
  };
  const cookieValue = serialize('auth_token', token, cookieOptions);
  console.log('Serialized cookie:', cookieValue); // Debug
  res.setHeader('Set-Cookie', cookieValue);
}