import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const connectDB = async () => {
  try {
    const connection = await pool.getConnection();
    connection.release();
    console.log("MySQL connected...");
  } catch (error) {
    console.error(
      "Error connecting to MySQL:",
      error instanceof Error ? error.message : error
    );
    process.exit(1);
  }
};

export { pool, connectDB };
