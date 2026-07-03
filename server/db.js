const { Pool } = require('pg');

require('dotenv').config();

let connectionString = process.env.DATABASE_URL;

if (connectionString && process.env.DB_PASSWORD) {
  connectionString = connectionString.replace('${DB_PASSWORD}', process.env.DB_PASSWORD);
}

const pool = new Pool({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

pool.on('error', (err, client) => {
  console.error('Unexpected database error on idle connection:', err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool, // We also export the raw pool in case we need direct access
};
