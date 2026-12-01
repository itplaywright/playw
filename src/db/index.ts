import { drizzle } from "drizzle-orm/mysql2";
import * as mysql from "mysql2/promise";
import * as schema from "./schema";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const globalForDb = globalThis as unknown as {
    conn: mysql.Pool | undefined;
};

const conn =
    globalForDb.conn ??
    mysql.createPool({
        uri: process.env.DATABASE_URL!,
        connectionLimit: 3,
        maxIdle: 2,
        idleTimeout: 30000,
        enableKeepAlive: true,
        waitForConnections: true,
    });

globalForDb.conn = conn;

export const db = drizzle(conn, { schema, mode: "default" });
