import redis from "../config/redis.js";

const USER_CACHE_TTL = 600; // 10 minutes

export const publicUser = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phoneNumber: user.phone_number,
    createdAt: user.created_at,
    isActive: user.is_active
});

export const getUserFromCache = async (userId) => {
    const key = `user:${userId}`;

    const user = await redis.get(key);

    if (!user) {
        return null;
    }

    const profile = JSON.parse(user);
    return profile.createdAt ? profile : null;
};

export const setUserCache = async (user) => {
    const key = `user:${user.id}`;

    const userData = publicUser(user);

    await redis.set(
        key,
        JSON.stringify(userData),
        "EX",
        USER_CACHE_TTL
    );

    return userData;
};

export const deleteUserCache = async (userId) => {
    await redis.del(`user:${userId}`);
};