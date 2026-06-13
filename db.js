const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;
if(!connectionString){
  console.warn('No DATABASE_URL set in environment. Falling back to local file-based storage.');
}

const pool = new Pool({ connectionString, ssl: connectionString && connectionString.includes('sslmode=require') ? { rejectUnauthorized: false } : false });

async function query(text, params){
  return pool.query(text, params);
}

module.exports = { pool, query };
