import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Game from "./models/gameSchema.js";
import User from "./models/userSchema.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 3000;
const cookieName = "shtem_session";
const sessionLifetime = 7 * 24 * 60 * 60;
const sessionSecret = process.env.SESSION_SECRET
    || (process.env.NODE_ENV === "production" ? null : crypto.randomBytes(32).toString("hex"));
const projectRoot = path.dirname(fileURLToPath(import.meta.url));

if (!sessionSecret) {
    throw new Error("SESSION_SECRET must be set in production.");
}
if (!process.env.SESSION_SECRET) {
    console.warn("SESSION_SECRET is unset; sessions will expire when the server restarts.");
}

app.use(express.json({ limit: "10kb" }));

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    return new Promise((resolve, reject) => {
        crypto.scrypt(password, salt, 64, (error, hash) => {
            if (error) return reject(error);
            resolve(`scrypt$${salt}$${hash.toString("hex")}`);
        });
    });
}

async function passwordMatches(user, password) {
    if (!user.password.startsWith("scrypt$")) {
        const matches = user.password === password;
        if (matches) {
            user.password = await hashPassword(password);
            await user.save();
        }
        return matches;
    }

    const [, salt, savedHash] = user.password.split("$");
    if (!salt || !savedHash) return false;
    const expected = Buffer.from(savedHash, "hex");
    const actual = await new Promise((resolve, reject) => {
        crypto.scrypt(password, salt, 64, (error, hash) => {
            if (error) reject(error);
            else resolve(hash);
        });
    });
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

function serializeUser(user) {
    return {
        id: user.id,
        username: user.username,
        admin: user.admin
    };
}

function readCookies(header = "") {
    const cookies = {};
    for (const part of header.split(";")) {
        const separator = part.indexOf("=");
        if (separator < 0) continue;
        const name = part.slice(0, separator).trim();
        try {
            cookies[name] = decodeURIComponent(part.slice(separator + 1).trim());
        } catch {
            return {};
        }
    }
    return cookies;
}

function signSession(userId) {
    const expiresAt = Math.floor(Date.now() / 1000) + sessionLifetime;
    const payload = `${userId}.${expiresAt}`;
    const signature = crypto.createHmac("sha256", sessionSecret).update(payload).digest("base64url");
    return `${payload}.${signature}`;
}

function verifySession(token) {
    if (typeof token !== "string") return null;
    const [userId, expiration, signature] = token.split(".");
    const expiresAt = Number(expiration);
    if (!/^[a-f\d]{24}$/i.test(userId || "")
        || !Number.isInteger(expiresAt)
        || expiresAt <= Date.now() / 1000
        || !signature) {
        return null;
    }

    const payload = `${userId}.${expiresAt}`;
    const expected = crypto.createHmac("sha256", sessionSecret).update(payload).digest();
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
    return userId;
}

function setSessionCookie(res, userId) {
    res.cookie(cookieName, signSession(userId), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: sessionLifetime * 1000
    });
}

async function requireUser(req, res, next) {
    const userId = verifySession(readCookies(req.headers.cookie)[cookieName]);
    if (!userId) return res.status(401).json({ message: "Please log in." });

    const user = await User.findById(userId);
    if (!user) return res.status(401).json({ message: "Please log in." });
    req.user = user;
    next();
}

function requireAdmin(req, res, next) {
    if (!req.user.admin) return res.status(403).json({ message: "Administrator access required." });
    next();
}

function serializeGame(game) {
    return {
        id: game._id.toString(),
        name: game.name,
        image: game.image,
        price: game.price,
        description: game.description,
        author: game.author?.username || "Unknown"
    };
}

function validateGame(body, partial = false) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return ["A game object is required."];
    }

    const errors = [];
    if (!partial || body.name !== undefined) {
        if (typeof body.name !== "string" || !body.name.trim()) errors.push("Name is required.");
    }
    if (!partial || body.price !== undefined) {
        if (typeof body.price !== "number" || !Number.isFinite(body.price) || body.price < 0) {
            errors.push("Price must be a non-negative number.");
        }
    }
    if (body.image !== undefined && typeof body.image !== "string") errors.push("Image must be a string.");
    if (body.description !== undefined && typeof body.description !== "string") {
        errors.push("Description must be a string.");
    }
    return errors;
}

app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
    });
});

app.post("/api/user/register", async (req, res) => {
    const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const password = req.body?.password;

    if (!/^[A-Za-z0-9]{3,12}$/.test(username)) {
        return res.status(400).json({ message: "Username must be 3–12 letters or numbers." });
    }
    if (typeof password !== "string" || password.length < 8 || password.length > 32
        || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
        return res.status(400).json({
            message: "Password must be 8–32 characters and include an uppercase letter, lowercase letter, and number."
        });
    }

    const user = await User.create({
        username,
        password: await hashPassword(password)
    });
    setSessionCookie(res, user.id);
    res.status(201).json({ message: "Registration successful.", user: serializeUser(user) });
});

app.post("/api/user/login", async (req, res) => {
    const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const password = req.body?.password;
    if (typeof password !== "string") {
        return res.status(400).json({ message: "Username and password are required." });
    }

    const user = await User.findOne({ username });
    if (!user || !(await passwordMatches(user, password))) {
        return res.status(401).json({ message: "Invalid username or password." });
    }
    setSessionCookie(res, user.id);
    res.json({ message: "Login successful.", user: serializeUser(user) });
});

app.get("/api/auth/me", requireUser, (req, res) => {
    res.json(serializeUser(req.user));
});

app.post("/api/user/logout", (req, res) => {
    res.clearCookie(cookieName, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });
    res.json({ message: "Logged out." });
});

app.get("/api/games", async (req, res) => {
    const games = await Game.find().populate("author", "username").sort({ createdAt: 1 });
    res.json(games.map(serializeGame));
});

app.get("/api/games/:id", async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid game ID." });
    }
    const game = await Game.findById(req.params.id).populate("author", "username");
    if (!game) return res.status(404).json({ message: "Game not found." });
    res.json(serializeGame(game));
});

app.get("/api/author/games", requireUser, async (req, res) => {
    const games = await Game.find({ author: req.user._id }).populate("author", "username").sort({ createdAt: 1 });
    res.json(games.map(serializeGame));
});

app.post("/api/games", requireUser, requireAdmin, async (req, res) => {
    const errors = validateGame(req.body);
    if (errors.length) return res.status(400).json({ message: errors.join(" ") });

    const game = await Game.create({
        name: req.body.name.trim(),
        image: req.body.image,
        price: req.body.price,
        description: req.body.description,
        author: req.user._id
    });
    await game.populate("author", "username");
    res.status(201).json(serializeGame(game));
});

app.patch("/api/games/:id", requireUser, requireAdmin, async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid game ID." });
    }
    const errors = validateGame(req.body, true);
    if (errors.length) return res.status(400).json({ message: errors.join(" ") });

    const updates = {};
    for (const field of ["name", "image", "price", "description"]) {
        if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    if (updates.name !== undefined) updates.name = updates.name.trim();

    const game = await Game.findOneAndUpdate(
        { _id: req.params.id, author: req.user._id },
        updates,
        {
            new: true,
            runValidators: true
        }
    ).populate("author", "username");
    if (!game) {
        return res.status(404).json({ message: "Game not found or you are not its author." });
    }
    res.json(serializeGame(game));
});

app.delete("/api/games/:id", requireUser, requireAdmin, async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid game ID." });
    }
    const game = await Game.findOneAndDelete({
        _id: req.params.id,
        author: req.user._id
    });
    if (!game) {
        return res.status(404).json({ message: "Game not found or you are not its author." });
    }
    res.sendStatus(204);
});

app.use("/api", (req, res) => {
    res.status(404).json({ message: "API endpoint not found." });
});

app.use((req, res, next) => {
    if (/^\/(?:app\.js|seed\.js|package(?:-lock)?\.json|config|models|data|node_modules|\.env|\.git)(?:\/|$)/i.test(req.path)) {
        return res.sendStatus(404);
    }
    next();
});
app.use(express.static(projectRoot, { dotfiles: "deny", index: "shop_index.html" }));

app.use((error, req, res, next) => {
    console.error(error);
    if (res.headersSent) return next(error);
    if (error.code === 11000) {
        return res.status(409).json({ message: "That username is already registered." });
    }
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Invalid JSON request body." });
    }
    res.status(500).json({ message: "Internal server error." });
});

await connectDB();
app.listen(port, () => {
    console.log(`Shtem is available at http://localhost:${port}`);
});
