import express from "express";

import {
    setOwnerFreeze, createWalletController,
    getMyWalletController
} from "../controllers/wallet.controller.js";

import authMiddleware
    from "../middleware/auth.middleware.js";

const router = express.Router();

router.post(
    "/",
    authMiddleware,
    createWalletController
);

router.get(
    "/me",
    authMiddleware,
    getMyWalletController
);

router.get(
    "/",
    authMiddleware,
    getMyWalletController
);

router.patch("/freeze", authMiddleware, setOwnerFreeze);

export default router;