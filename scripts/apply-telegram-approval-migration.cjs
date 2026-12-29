const mysql = require('mysql2/promise')
async function run() {
    if (process.env.VERCEL_ENV !== 'production' || process.env.VERCEL !== '1') {
        console.log('Telegram payment migration skipped outside Vercel production')
        return
    }
    if (!process.env.DATABASE_URL) throw Error('Missing production database configuration')
    const conn = await mysql.createConnection(process.env.DATABASE_URL)
    try {
        const [tables] = await conn.execute("SELECT ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='payments'")
        if (tables[0]?.ENGINE !== 'InnoDB') throw Error('Expected InnoDB payments table not found')
        const metadata = async () => {
            const [column] = await conn.execute("SELECT IS_NULLABLE,COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='payments' AND COLUMN_NAME='telegram_approval_key'")
            const [index] = await conn.execute("SELECT NON_UNIQUE,COLUMN_NAME FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='payments' AND INDEX_NAME='payments_telegram_approval_key_unique'")
            return {column,index}
        }
        const valid = ({column,index}) => column.length === 1 && column[0].IS_NULLABLE === 'YES' && column[0].COLUMN_TYPE === 'varchar(100)' && index.length === 1 && Number(index[0].NON_UNIQUE) === 0 && index[0].COLUMN_NAME === 'telegram_approval_key'
        const before = await metadata()
        if (!valid(before)) {
            if (before.column.length || before.index.length) throw Error('Partial schema change; stopping without edits')
            await conn.query('SET SESSION lock_wait_timeout=8')
            await conn.query("ALTER TABLE `payments` ADD COLUMN `telegram_approval_key` varchar(100) NULL, ADD UNIQUE INDEX `payments_telegram_approval_key_unique` (`telegram_approval_key`), ALGORITHM=INPLACE, LOCK=NONE")
        }
        if (!valid(await metadata())) throw Error('Telegram payment schema verification failed')
        console.log('TELEGRAM APPROVAL MIGRATION: verified nullable column and unique index on production')
    } finally {
        await conn.end()
    }
}
run().catch(error => {
    console.error('Telegram approval migration failed:', error.code || error.name)
    process.exitCode=1
})
