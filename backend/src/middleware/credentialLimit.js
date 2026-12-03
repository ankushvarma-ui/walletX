import redis from "../config/redis.js";
import AppError from "../utils/errors.js";

export async function credentialLimit(req, res, next) {
    const key = `credential-limit:${req.ip}:${req.path}`;
    const attempts = await redis.eval(
        "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n",
        1, key
    );
    if (attempts > 20) {
        res.set("Retry-After", "60");
        throw new AppError("Too many attempts. Try again in one minute.", 429);
    }
    next();
}
