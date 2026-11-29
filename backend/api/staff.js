import express from "express";
import Session from "../models/Session.js";
import Account from "../models/Account.js";
import StaffAccount from "../models/StaffAccount.js";

const router = express.Router();

// We create what we need

// POST /api/staff/login
// log in for staff accounts only
router.post("/login", async (req, res) => {
    // same as normal login but with a couple of new checks
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const account = await Account.findOne({ email: email.toLowerCase().trim() });
        if (!account) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await account.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // check if there is already an active session for this account
        const expiresAtDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000); // 3 days from now
        const dateNow = new Date();
        const existingSession = await Session.findOne({
            accountId: account._id,
            expiresAt: { $gt: dateNow } // only consider active sessions
        });
        if (existingSession) {
            // delete the existing session to prevent multiple active sessions
            await Session.deleteOne({ _id: existingSession._id });
        }

        // Generate fresh session valid for 3 days
        const session = await Session.create({
            accountId: account._id,
            expiresAt: expiresAtDate
        });

        // new stuff
        // check if account is staff
        const staffAccount = await StaffAccount.findOne({ accountId: account._id });

        if (!staffAccount) {
            return res.status(403).json({ message: 'Access denied. Not a staff account.' });
        }

        if (!staffAccount.isActive) {
            return res.status(403).json({ message: 'Access denied. Staff account is not active.' });
        }

        res.status(200).json({
            message: 'Staff Login successful',
            token: session.token,
            user: {
                id: account._id,
                FName: account.FName,
                LName: account.LName,
                email: account.email,
                status: account.status,
                type: account.type
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/staff/check
// sees if the session token is valid and if the account is a staff account
router.post("/check", async (req, res) => {
    const { token } = req.body;
    
    const session = await Session.findOne({ token: token });

    if (!session) {
        return res.status(401).json({ message: 'Invalid session token' });
    }

    // check if session is expired
    if (session.expiresAt < new Date()) {
        return res.status(401).json({ message: 'Session token has expired' });
    }

    // check if account is staff
    const staffAccount = await StaffAccount.findOne({ accountId: session.accountId }).populate('account').populate('cinema');

    if (!staffAccount) {
        return res.status(403).json({ message: 'Access denied. Not a staff account.' });
    }

    if (!staffAccount.isActive) {
        return res.status(403).json({ message: 'Access denied. Staff account is not active.' });
    }

    res.status(200).json({ message: 'Session token is valid and account is a staff account', user: staffAccount});
});

export default router;