import pool from "../config/db.js";

const Wallet = {

    async setOwnerFreeze(userId, frozen) {
        const result = await pool.query(
            `UPDATE wallets SET owner_frozen = $2, updated_at = NOW()
             WHERE user_id = $1 RETURNING owner_frozen, status`, [userId, frozen]
        );
        return result.rows[0];
    },

    // ================= CREATE WALLET =================

    async create(
        {
            userId,
            walletId
        },
        client = pool
    ) {

        const result =
            await client.query(
                `
                WITH new_wallet AS (
                INSERT INTO wallets (
                    user_id,
                    wallet_id
                )
                VALUES ($1, $2)
                RETURNING
                    id,
                    user_id,
                    wallet_id,
                    owner_frozen,
                    balance,
                    currency,
                    status,
                    created_at,
                    updated_at
                ), wallet_alert AS (
                    INSERT INTO notifications (user_id, type, title, message, data)
                    SELECT user_id, 'WALLET_CREATED', 'Wallet created', 'Your wallet is ready.',
                           jsonb_build_object('walletId', wallet_id)
                    FROM new_wallet
                )
                SELECT * FROM new_wallet
                `,
                [
                    userId,
                    walletId
                ]
            );

        return result.rows[0];
    },


    // ================= FIND BY USER ID =================

    async findByUserId(
        userId,
        client = pool
    ) {

        const result =
            await client.query(
                `
                SELECT
                    id,
                    user_id,
                    wallet_id,
                    owner_frozen,
                    balance,
                    currency,
                    status,
                    created_at,
                    updated_at
                FROM wallets
                WHERE user_id = $1
                `,
                [userId]
            );

        return result.rows[0] || null;
    },


    // ================= FIND BY WALLET ID =================

    async findByWalletId(
        walletId,
        client = pool
    ) {

        const result =
            await client.query(
                `
                SELECT
                    id,
                    user_id,
                    wallet_id,
                    owner_frozen,
                    balance,
                    currency,
                    status,
                    created_at,
                    updated_at
                FROM wallets
                WHERE wallet_id = $1
                `,
                [walletId]
            );

        return result.rows[0] || null;
    }
};

export default Wallet;