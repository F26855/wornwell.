// Adatbázis-kapcsolat. A beállítások a projekt .env fájljából jönnek.
const path = require('path');
const mysql = require('mysql2/promise');

process.loadEnvFile(path.join(__dirname, '.env'));
const env = process.env;

const kapcsolat = {
  host: env.WORNWELL_DB_HOST,
  port: Number(env.WORNWELL_DB_PORT),
  user: env.WORNWELL_DB_USER,
  password: env.WORNWELL_DB_PASSWORD
};

const db = mysql.createPool({ ...kapcsolat, database: env.WORNWELL_DB_NAME });

// Lekérdezés, ami csak a sorokat (vagy a módosítás eredményét) adja vissza.
async function sorok(sql, ertekek = []) {
  const [eredmeny] = await db.execute(sql, ertekek);
  return eredmeny;
}

// Több lépés egyben: ha bármelyik hibát dob, minden visszavonódik.
// Próbánál (veglegesit = false) a végén is visszavonódik, így csak az ellenőrzések futnak le.
async function tranzakcio(muvelet, veglegesit = true) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const eredmeny = await muvelet(conn);
    if (veglegesit) await conn.commit();
    else await conn.rollback();
    return eredmeny;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { db, env, kapcsolat, sorok, tranzakcio };
