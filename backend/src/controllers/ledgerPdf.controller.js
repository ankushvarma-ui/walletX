import pool from "../config/db.js";
import AppError from "../utils/errors.js";
import { generateLedgerPdf } from "../services/ledgerPdf.service.js";

export const downloadLedgerPdf = async (req, res) => {
    const { fromDate, toDate } = req.query;

    for (const date of [fromDate, toDate]) {
        if (date === undefined) continue;
        if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)
            throw new AppError("Use a valid YYYY-MM-DD date", 400);
    }
    if (fromDate && toDate && fromDate > toDate) throw new AppError("Invalid date range", 400);

    // Read the reporting period and its boundary balance from one PostgreSQL snapshot.
    const result = await pool.query(
        `SELECT w.wallet_id, w.currency,
                CASE WHEN w.created_at >= ($3::date + 1) THEN 0
                     ELSE COALESCE((
                         SELECT balance_before FROM ledger_entries
                         WHERE wallet_id = w.id AND created_at >= ($3::date + 1)
                         ORDER BY created_at, id LIMIT 1
                     ), w.balance) END AS closing_balance,
                le.transaction_id, le.created_at, le.entry_type, le.amount, le.description, le.balance_after
         FROM wallets w
         LEFT JOIN ledger_entries le ON le.wallet_id = w.id
           AND ($2::date IS NULL OR le.created_at >= $2::date)
           AND ($3::date IS NULL OR le.created_at < ($3::date + 1))
         WHERE w.user_id = $1 ORDER BY le.created_at, le.id`,
        [req.userId, fromDate || null, toDate || null]
    );
    const wallet = result.rows[0];
    if (!wallet) throw new AppError("Wallet not found", 404);
    const entries = result.rows.filter(entry => entry.transaction_id).map(entry => ({
        date: entry.created_at,

        transaction: entry.transaction_id,

        description: entry.description || "-",

        debit:
            entry.entry_type === "DEBIT"
                ? entry.amount
                : null,

        credit:
            entry.entry_type === "CREDIT"
                ? entry.amount
                : null,

        balance: entry.balance_after
    }));

    // Generate PDF directly into HTTP response
    generateLedgerPdf(res, {
        walletId: wallet.wallet_id,
        currency: wallet.currency,
        closing: wallet.closing_balance,
        entries,
        fromDate,
        toDate
    });
};