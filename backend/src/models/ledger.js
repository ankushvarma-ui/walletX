import pool from "../config/db.js";

export const getLedgerEntriesByWallet = async (
    walletId,
    limit,
    offset,
    type
) => {

    const query = `
        SELECT
            id,
            transaction_id,
            wallet_id,
            entry_type,
            amount,
            balance_before,
            balance_after,
            currency,
            description,
            created_at
        FROM ledger_entries
        WHERE wallet_id = $1 AND ($4::text IS NULL OR entry_type = $4)
        ORDER BY created_at DESC, id DESC
        LIMIT $2
        OFFSET $3;
    `;

    const result = await pool.query(query, [
        walletId,
        limit,
        offset, type ?? null
    ]);

    return result.rows;
};