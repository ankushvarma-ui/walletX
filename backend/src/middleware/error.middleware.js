const codes = {
    400: "INVALID_REQUEST", 401: "UNAUTHENTICATED", 403: "FORBIDDEN", 404: "NOT_FOUND",
    409: "CONFLICT", 413: "REQUEST_TOO_LARGE", 423: "LOCKED", 429: "RATE_LIMITED", 503: "UNAVAILABLE"
};

export default function errorMiddleware(err, req, res, next) {
    if (res.headersSent) return next(err);
    const tokenError = ["JsonWebTokenError", "TokenExpiredError"].includes(err.name);
    const status = tokenError ? 401 : err.statusCode || 500;
    if (status >= 500) console.error("Request failed", req.method, req.route?.path || "(middleware)", err.code || err.name, status);
    const message = tokenError ? "Invalid or expired token" : err.isOperational ? err.message :
        status === 400 ? "Invalid request" : "Request failed";
    res.status(status).json({ success: false, message, error: { code: codes[status] || "INTERNAL_ERROR" } });
}
