import { Router } from 'express';
import nodemailer from 'nodemailer';
import { readJson, writeJson } from '../utils/fileDb.js';

const router = Router();
const QUERIES_FILE = 'data/queries.json';

// Create transporter from env
function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true';
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error('Missing SMTP configuration. Check your .env file.');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

// POST /api/query  -> sends email and stores query in file
router.post('/', async (req, res) => {
  const { name, email, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'name, email and message are required' });
  }

  try {
    // Save to "DB"
    const queries = await readJson(QUERIES_FILE);
    const entry = {
      id: Date.now(),
      name,
      email,
      message,
      createdAt: new Date().toISOString()
    };
    queries.push(entry);
    await writeJson(QUERIES_FILE, queries);

    // Send email
    const transporter = createTransporter();
    const toEmail = process.env.TO_EMAIL || process.env.SMTP_USER;

    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: toEmail,
      replyTo: email,
      subject: `New Product Query from ${name}`,
      text: `You received a new query:

Name: ${name}
Email: ${email}
Message:
${message}

Time: ${entry.createdAt}`
    });

    return res.json({ ok: true, message: 'Query sent successfully.' });
  } catch (err) {
    console.error('Error sending query', err);
    return res.status(500).json({ error: 'Failed to send query. Check server logs.' });
  }
});

export default router;
