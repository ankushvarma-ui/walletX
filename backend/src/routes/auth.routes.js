import { credentialLimit } from "../middleware/credentialLimit.js";
import express from "express";

import {
    register,
    login,
    refresh,
    logout
} from "../controllers/auth.controller.js";

import authMiddleware
    from "../middleware/auth.middleware.js";


const router = express.Router();


router.post(
    "/register", credentialLimit,
    register
);


router.post(
    "/login", credentialLimit,
    login
);


router.post(
    "/refresh",
    refresh
);


router.post(
    "/logout",
    authMiddleware,
    logout
);


export default router;