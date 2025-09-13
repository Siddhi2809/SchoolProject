// pages/api/schools/index.js (updated: Protect POST with auth, keep GET public)
import multer from 'multer';
import { connectDB } from '@/lib/db';
import { v2 as cloudinary } from 'cloudinary';
import { getUserFromReq } from '@/lib/auth';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({ storage: multer.memoryStorage() });
export const config = { api: { bodyParser: false } };

function runMiddleware(req, res, fn) {
  return new Promise((resolve, reject) => {
    fn(req, res, (result) => {
      if (result instanceof Error) reject(result);
      resolve(result);
    });
  });
}

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const user = await getUserFromReq(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized - Please login' });

    try {
      await runMiddleware(req, res, upload.single('image'));
      const { name, address, city, state, contact, email_id } = req.body;

      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: 'schools' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        uploadStream.end(req.file.buffer);
      });

      const db = await connectDB();
      try {
        await db.execute(
          'INSERT INTO schools (name, address, city, state, contact, email_id, image) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [name, address, city, state, contact, email_id, result.secure_url]
        );
        res.status(200).json({ success: true });
      } finally {
        await db.end();
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Upload failed' });
    }
  } else if (req.method === 'GET') {
    try {
      const db = await connectDB();
      try {
        const [rows] = await db.execute('SELECT * FROM schools ORDER BY id DESC');
        res.status(200).json(rows);
      } finally {
        await db.end();
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Database fetch failed' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
