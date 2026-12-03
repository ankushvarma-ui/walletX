import pool from "../config/db.js";
import { getLedgerEntriesByWallet } from "../models/ledger.js";

export const getWalletLedger = async (
    walletId,
    page = 1,
    limit = 20, type
) => {

    const offset = (page - 1) * limit;

    return await getLedgerEntriesByWallet(
        walletId,
        limit,
        offset, type
    );
};
export async function weeklyActivity(userId) {
    const { rows } = await pool.query(
        `WITH days AS (
             SELECT CURRENT_DATE - n AS day FROM generate_series(0, 6) n
         ), daily AS (
             SELECT le.created_at::date AS day,
                    SUM(amount) FILTER (WHERE entry_type='CREDIT') AS credit,
                    SUM(amount) FILTER (WHERE entry_type='DEBIT') AS debit
             FROM ledger_entries le JOIN wallets w ON w.id = le.wallet_id
             WHERE w.user_id = $1 AND le.created_at >= CURRENT_DATE - 6 GROUP BY 1
         )
         SELECT days.day::text, COALESCE(credit,0) AS credit, COALESCE(debit,0) AS debit,
                SUM(COALESCE(credit,0)) OVER () AS total_credit,
                SUM(COALESCE(debit,0)) OVER () AS total_debit
         FROM days LEFT JOIN daily USING(day) ORDER BY days.day`, [userId]);
    return {
        days: rows.map(({ day, credit, debit }) => ({ day, credit, debit })),
        totalIn: rows[0].total_credit, totalOut: rows[0].total_debit
    };
}
