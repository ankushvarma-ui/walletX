import { transferAmount as validateAmount } from "../utils/money.js";
import pool from "../config/db.js";
import AppError from "../utils/errors.js";

import {
    createIdempotencyKey,
    getIdempotencyKeyForUpdate,
    completeIdempotencyKey
} from "../models/idempotency.model.js";

import { generateRequestHash } from "../utils/idempotency.js";
import { createNotification } from "./notification.service.js";

export const transferMoney = async (
    senderWalletId,
    receiverWalletId,
    amount,
    userId,
    idempotencyKey
) => {

    const client = await pool.connect();

    let receipt;
    let recipientUserId;
    try {

        if (!userId) {
            throw new AppError(
                "Authenticated user is required",
                401
            );
        }

        if (!senderWalletId || !receiverWalletId) {
            throw new AppError(
                "Sender and receiver wallet are required",
                400
            );
        }

        if (senderWalletId === receiverWalletId) {
            throw new AppError(
                "Cannot transfer money to the same wallet",
                400
            );
        }

        const transferAmount = validateAmount(amount);

        if (!idempotencyKey || !idempotencyKey.trim()) {
            throw new AppError(
                "Idempotency key is required",
                400
            );
        }

        const normalizedIdempotencyKey =
            idempotencyKey.trim();

        if (normalizedIdempotencyKey.length > 100) {
            throw new AppError(
                "Idempotency key must not exceed 100 characters",
                400
            );
        }

        const requestHash = generateRequestHash({
            receiverWalletId,
            amount: transferAmount
        });

        await client.query("BEGIN");

        const createdIdempotency =
            await createIdempotencyKey(
                client,
                {
                    userId,
                    idempotencyKey: normalizedIdempotencyKey,
                    requestHash
                }
            );

        let idempotencyRecord;

        if (createdIdempotency) {

            // New request
            idempotencyRecord = createdIdempotency;

        } else {

            // Same key already exists
            idempotencyRecord =
                await getIdempotencyKeyForUpdate(
                    client,
                    {
                        userId,
                        idempotencyKey:
                            normalizedIdempotencyKey
                    }
                );

            if (!idempotencyRecord) {
                throw new AppError(
                    "Unable to process idempotency key",
                    500
                );
            }

            // REQUEST MISMATCH

            if (
                idempotencyRecord.request_hash !==
                requestHash
            ) {
                throw new AppError(
                    "Idempotency key was already used for a different request",
                    409
                );
            }

            // DUPLICATE COMPLETED REQUEST

            if (
                idempotencyRecord.status ===
                "COMPLETED"
            ) {

                await client.query("COMMIT");

                return {
                    duplicate: true,
                    ...idempotencyRecord.response_data
                };
            }

            // REQUEST STILL PROCESSING

            if (
                idempotencyRecord.status ===
                "PROCESSING"
            ) {
                throw new AppError(
                    "Transaction is already being processed",
                    409
                );
            }
        }

        const { rows: lockedWallets } = await client.query(
            `SELECT id, user_id, wallet_id, balance, currency, status, owner_frozen
             FROM wallets WHERE wallet_id IN ($1, $2) ORDER BY id FOR UPDATE`,
            [senderWalletId, receiverWalletId]
        );

        const sender =
            lockedWallets.find(
                wallet =>
                    wallet.wallet_id ===
                    senderWalletId
            );

        const receiver =
            lockedWallets.find(
                wallet =>
                    wallet.wallet_id ===
                    receiverWalletId
            );

        if (!sender || !receiver) {
            throw new AppError(
                "Sender or receiver wallet not found",
                404
            );
        }

        if (sender.user_id !== userId) throw new AppError("Wallet ownership mismatch", 403);
        if (sender.owner_frozen || sender.status !== "ACTIVE") {
            throw new AppError(
                "Sender wallet is not active",
                403
            );
        }

        if (receiver.owner_frozen || receiver.status !== "ACTIVE") {
            throw new AppError(
                "Receiver wallet is not active",
                403
            );
        }

        if (
            sender.currency !==
            receiver.currency
        ) {
            throw new AppError(
                "Wallet currency mismatch",
                400
            );
        }

        const debit = await client.query(
            `UPDATE wallets SET balance = balance - $1, updated_at = NOW()
             WHERE id = $2 AND balance >= $1 RETURNING balance`,
            [transferAmount, sender.id]
        );
        if (!debit.rowCount) throw new AppError("Insufficient wallet balance", 400);
        const credit = await client.query(
            `UPDATE wallets SET balance = balance + $1, updated_at = NOW()
             WHERE id = $2 RETURNING balance`, [transferAmount, receiver.id]
        );
        const transactionResult =
            await client.query(
                `
                INSERT INTO transactions (
                    sender_wallet_id,
                    receiver_wallet_id,
                    amount,
                    currency,
                    status,
                    completed_at
                )
                VALUES (
                    $1,
                    $2,
                    $3,
                    $4,
                    'SUCCESS',
                    NOW()
                )
                RETURNING
                    id,
                    amount,
                    currency,
                    status,
                    created_at,
                    completed_at
                `,
                [
                    sender.id,
                    receiver.id,
                    transferAmount,
                    sender.currency
                ]
            );

        const transaction =
            transactionResult.rows[0];

        await client.query(
            `
            INSERT INTO ledger_entries (
                transaction_id,
                wallet_id,
                entry_type,
                amount,
                balance_before,
                balance_after,
                currency,
                description
            )
            VALUES (
                $1,
                $2,
                'DEBIT',
                $3,
                $4,
                $5,
                $6,
                $7
            )
            `,
            [
                transaction.id,
                sender.id,
                transferAmount,
                sender.balance,
                debit.rows[0].balance,
                sender.currency,
                "Money sent"
            ]
        );

        await client.query(
            `
            INSERT INTO ledger_entries (
                transaction_id,
                wallet_id,
                entry_type,
                amount,
                balance_before,
                balance_after,
                currency,
                description
            )
            VALUES (
                $1,
                $2,
                'CREDIT',
                $3,
                $4,
                $5,
                $6,
                $7
            )
            `,
            [
                transaction.id,
                receiver.id,
                transferAmount,
                receiver.balance,
                credit.rows[0].balance,
                receiver.currency,
                "Money received"
            ]
        );

        recipientUserId = receiver.user_id;
        const responseData = {
            transactionId: transaction.id,
            senderWalletId: sender.wallet_id,
            receiverWalletId: receiver.wallet_id,
            amount: transaction.amount,
            currency: transaction.currency,
            status: transaction.status,
            createdAt: transaction.created_at
        };

        await completeIdempotencyKey(
            client,
            {
                idempotencyId:
                    idempotencyRecord.id,

                transactionId:
                    transaction.id,

                responseData,

                responseStatus: 200
            }
        );

        await client.query("COMMIT");
        receipt = responseData;

    } catch (error) {

        // ROLLBACK

        try {
            await client.query("ROLLBACK");
        } catch {
            // Ignore rollback error
        }

        // PRESERVE APP ERRORS

        if (error instanceof AppError) {
            throw error;
        }

        // UNKNOWN ERROR

        throw new AppError(
            "Money transfer failed",
            500
        );

    } finally {

        // RELEASE CONNECTION

        client.release();
    }
    const alerts = await Promise.allSettled([
        createNotification({ userId, type: "TRANSFER_SENT", title: "Money Sent",
            message: `You sent ₹${receipt.amount} to ${receiverWalletId}.`,
            data: { transactionId: receipt.transactionId, amount: receipt.amount, receiverWalletId } }),
        createNotification({ userId: recipientUserId, type: "TRANSFER_RECEIVED", title: "Money Received",
            message: `You received ₹${receipt.amount} from ${senderWalletId}.`,
            data: { transactionId: receipt.transactionId, amount: receipt.amount, senderWalletId } })
    ]);
    if (alerts.some(alert => alert.status === "rejected")) console.error("Transfer notification failed", receipt.transactionId);
    return { duplicate: false, ...receipt };
};
