import express from "express";

import {
    getMyLedger, weekly
} from "../controllers/ledger.controller.js";

import {
    downloadLedgerPdf
} from "../controllers/ledgerPdf.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.get(
    "/",
    authMiddleware,
    getMyLedger
);

router.get(
    "/pdf",
    authMiddleware,
    downloadLedgerPdf
);

router.get("/weekly", authMiddleware, weekly);

export default router;