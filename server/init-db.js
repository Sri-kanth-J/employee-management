const fs = require('fs');
const path = require('path');
const db = require('./db');

async function initializeDatabase() {
  console.log("Reading schema.sql...");
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const sqlContent = fs.readFileSync(schemaPath, 'utf8');

    console.log("Executing SQL schema script on Supabase...");
    await db.query(sqlContent);

    console.log("SUCCESS! Database tables created and seed data loaded successfully on Supabase.");
  } catch (err) {
    console.error("DATABASE INITIALIZATION FAILED!");
    console.error(err);
  } finally {
    db.pool.end();
  }
}

initializeDatabase();
