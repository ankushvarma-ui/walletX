import AppError from "./errors.js";

export function transferAmount(value) {
    const amount = String(value);
    if (!["number", "string"].includes(typeof value) ||
        !/^\d{1,13}(?:\.\d{1,2})?$/.test(amount) || minorUnits(amount) === 0n) {
        throw new AppError("Enter a positive amount with up to two decimal places", 400);
    }
    return amount;
}

export function minorUnits(decimal) {
    const [whole, fraction = ""] = String(decimal).split(".");
    return BigInt(whole + fraction.padEnd(2, "0"));
}

export function formatMinor(value) {
    const digits = (value < 0n ? -value : value).toString().padStart(3, "0");
    return (value < 0n ? "-" : "") + digits.slice(0, -2) + "." + digits.slice(-2);
}
