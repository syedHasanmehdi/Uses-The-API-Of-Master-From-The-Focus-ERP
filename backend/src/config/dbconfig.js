import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseStringPromise } from 'xml2js';
import mssql from 'mssql';

const dbConfigPath =
  process.env.DB_CONFIG_PATH ||
  path.join(path.dirname(fileURLToPath(import.meta.url)), 'DBConfig.xml');

let pool = null;

async function readDbSettings() {
  const xml = fs.readFileSync(dbConfigPath, 'utf-8');
  const { DatabaseConfig } = await parseStringPromise(xml, { explicitArray: false });
  const databases = [DatabaseConfig.Database].flat();

  const db = databases.find(
    (item) => item.$.Active === '1' && item.$.Type === 'SQLServer'
  );

  if (!db) {
    throw new Error('No active SQL Server entry found in DBConfig.xml');
  }

  const companyCode = process.env.FOCUS_COMPANY_CODE || '';

  return {
    server: db.Data_Source,
    database: `${db.Initial_Catalog}${companyCode}`,
    user: db.User_Id,
    password: db.Password,
    options: {
      encrypt: false,
      trustServerCertificate: true,
    },
  };
}

export async function getPool() {
  if (pool?.connected) {
    return pool;
  }

  const settings = await readDbSettings();
  pool = await mssql.connect(settings);
  console.log(`[DB] Connected to ${settings.database}`);

  return pool;
}

export async function closePool() {
  if (pool) {
    await pool.close();
    pool = null;
  }
}
