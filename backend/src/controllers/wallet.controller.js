import AppError from "../utils/errors.js";
import { verifyUpiPin, isUpiPinSet } from "../services/walletSecurity.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
    createWallet
} from "../services/wallet.service.js";
import Wallet from "../models/wallet.model.js";


// ================= CREATE WALLET =================

export const createWalletController =
    asyncHandler(async (req, res) => {

        const wallet =
            await createWallet(
                req.userId
            );


        res.status(201).json({

            success: true,

            message:
                "Wallet created successfully",

            wallet
        });
    });


// ================= GET MY WALLET =================

export const getMyWalletController =
    asyncHandler(async (req, res) => {

        const wallet =
            await Wallet.findByUserId(
                req.userId
            );

        if (!wallet) {
            return res.status(404).json({
                success: false,
                message: "Wallet not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Wallet fetched successfully",
            wallet: {
                id: wallet.id,
                walletId: wallet.wallet_id,
                balance: wallet.balance,
                currency: wallet.currency,
                status: wallet.owner_frozen ? "FROZEN" : wallet.status,
                ownerFrozen: wallet.owner_frozen,
                createdAt: wallet.created_at,
                updatedAt: wallet.updated_at
            }
        });
    });

export async function setOwnerFreeze(req, res) {
    const { frozen, upiPin } = req.body;
    if (typeof frozen !== "boolean") throw new AppError("Specify frozen as a boolean", 400);
    if (frozen && !await isUpiPinSet(req.userId)) throw new AppError("Set a PIN before freezing your wallet", 409);
    if (!frozen) await verifyUpiPin(req.userId, upiPin);
    const wallet = await Wallet.setOwnerFreeze(req.userId, frozen);
    if (!wallet) throw new AppError("Wallet not found", 404);
    res.json({ success: true, data: { ownerFrozen: wallet.owner_frozen, status: frozen ? "FROZEN" : wallet.status } });
}
