const express = require('express');
const path = require('path');
const fs = require('fs');
const { Pool } = require('pg');

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL environment variable එක සකසා නැත.');
  process.exit(1);
}

// PGSSL=true : SSL අවශ්‍ය බාහිර database සඳහා. Certificate එක පරීක්ෂා කරයි.
// PGSSL=no-verify : self-signed certificate (උදා: Railway public URL) සඳහා පමණි.
const mode = process.env.PGSSL;
const ssl = mode === 'true' ? { rejectUnauthorized: true }
  : mode === 'no-verify' ? { rejectUnauthorized: false }
  : undefined;

const pool = new Pool({ connectionString: url, ssl, connectionTimeoutMillis: 8000 });
pool.on('error', (e) => console.error('DB:', e.message));

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
let ready = null;
const ensureSchema = () => (ready ||= pool.query(schema).catch((e) => { ready = null; throw e; }));

const app = express();
app.use(express.json({ limit: '50kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const int = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const text = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const SKILLS = ['read', 'digits', 'write', 'aloud'];

function valid(b) {
  return b && /^[0-9a-f-]{36}$/i.test(b.sessionId) && text(b.studentName, 40) && text(b.competency, 100)
    && int(b.totalPlanned, 1, 100) && int(b.durationSeconds, 0, 86400) && int(b.timeLimitSeconds, 1, 86400)
    && Array.isArray(b.answers) && b.answers.length <= b.totalPlanned
    && b.answers.every((a) => a && int(a.level, 1, 5) && SKILLS.includes(a.skill)
      && int(a.number, 0, 999999) && typeof a.correct === 'boolean'
      && typeof a.given === 'string' && a.given.length <= 300);
}

app.post('/api/results', async (req, res) => {
  const b = req.body;
  if (!valid(b)) return res.status(400).json({ error: 'invalid data' });
  try {
    await ensureSchema();
    await pool.query(
      `INSERT INTO game_results (session_id, student_name, tests_planned, tests_faced, tests_passed,
         duration_seconds, time_limit_seconds, time_exceeded, competency, details)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (session_id) DO NOTHING`,
      [b.sessionId, b.studentName.trim(), b.totalPlanned, b.answers.length,
        b.answers.filter((a) => a.correct).length, b.durationSeconds, b.timeLimitSeconds,
        b.durationSeconds > b.timeLimitSeconds, b.competency, JSON.stringify(b.answers)]
    );
    res.status(201).json({ ok: true });
  } catch (e) {
    console.error('Save failed:', e.message);
    res.status(503).json({ error: 'database unavailable' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Running on port ${port}`);
  ensureSchema().then(() => console.log('Database ready'), (e) => console.error('Database:', e.message));
});
