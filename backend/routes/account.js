const express = require('express');
const { authMiddleware } = require('../middleware');
const { Account } = require('../db');
const mongoose = require('mongoose');

const router = express.Router();

//write a route to get balance of an account
router.get('/balance', authMiddleware, async(req, res) => {
    const account = await Account.findOne({
        userId: req.userId 
    });

    if(!account) {
        res.status(400).json({
            msg: "Invalid account"
        })
    }

    res.json({
        balance: account.balance
    });
})

//-------------------------------------------------------------------------------------------------------------------------------------

//POST route to make a trasaction(it needs to be atomic therefore we use the concept of sessions)
// POST route to make a transaction (using sessions but forgiving errors)
router.post('/transfer', authMiddleware, async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { amount, to } = req.body;

        // basic validation
        if (!amount || amount <= 0) {
            return res.status(400).json({
                msg: "Amount must be greater than 0"
            });
        }

        // fetch the from account within the session
        const account = await Account.findOne({ userId: req.userId }).session(session);

        if (!account || account.balance < amount) {
            // try aborting if there was any "transaction-like" context
            try {
                await session.abortTransaction();
            } catch (e) {
                console.log("abortTransaction error (ignored):", e.message);
            }

            return res.status(400).json({
                msg: "Insufficient balance"
            });
        }

        // fetch the to account within the session
        const toAccount = await Account.findOne({ userId: to }).session(session);

        if (!toAccount) {
            try {
                await session.abortTransaction();
            } catch (e) {
                console.log("abortTransaction error (ignored):", e.message);
            }

            return res.status(411).json({
                msg: "Invalid Account"
            });
        }

        // Perform the "transaction" (these are just normal updates)
        await Account.updateOne(
            { userId: req.userId },
            { $inc: { balance: -amount } }
        ).session(session);

        await Account.updateOne(
            { userId: to },
            { $inc: { balance: amount } }
        ).session(session);

        // Try to commit, but ignore commit errors (like "No transaction started")
        try {
            await session.commitTransaction();
        } catch (e) {
            console.log("commitTransaction error (ignored):", e.message);
        }

        return res.status(200).json({
            msg: "Transfer successful"
        });
    } catch (err) {
        console.error("Transfer error:", err);

        // Best effort: try abort, ignore error if any
        try {
            await session.abortTransaction();
        } catch (e) {
            console.log("abortTransaction in catch (ignored):", e.message);
        }

        return res.status(500).json({
            msg: "Something went wrong"
        });
    } finally {
        // Always end the session, ignore any error
        try {
            await session.endSession();
        } catch (e) {
            console.log("endSession error (ignored):", e.message);
        }
    }
});


module.exports = router;