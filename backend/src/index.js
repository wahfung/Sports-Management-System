const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { waitForDB, rawQuery } = require('./database');
const logger = require('./utils/logger');

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const trainingRoutes = require('./routes/training');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const uploadsDir = '/app/uploads';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/training', trainingRoutes);

app.get('/api/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok', time: new Date().toISOString() } });
});

app.use((err, req, res, _next) => {
  logger.info(`Unhandled error: ${err.message}`);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, error: '文件大小不能超过100MB' });
  }
  res.status(500).json({ success: false, error: '服务器内部错误' });
});

async function initDB() {
  const sqlPath = path.join(__dirname, '..', 'db', 'init.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');
  const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);
  for (const stmt of statements) {
    await rawQuery(stmt);
  }
  logger.info('Database initialized with seed data');
}

async function start() {
  try {
    await waitForDB();
    await initDB();
    app.listen(PORT, '0.0.0.0', () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (error) {
    logger.info(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
}

start();
