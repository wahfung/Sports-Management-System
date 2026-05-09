const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

async function generateSeed() {
  const hash = await bcrypt.hash('123456', 10);
  const sqlPath = path.join(__dirname, 'db', 'init.sql');
  let sql = fs.readFileSync(sqlPath, 'utf8');
  sql = sql.replace(/\$2a\$10\$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy/g, hash);
  fs.writeFileSync(sqlPath, sql, 'utf8');
  console.log('Seed SQL updated with hash:', hash);
}

generateSeed();
