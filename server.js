const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const bcrypt = require("bcryptjs");

const app = express();

const PORT = process.env.PORT || 3000;

const MONGODB_URI = process.env.MONGODB_URI;

const ADMIN_KEY =
    process.env.ADMIN_KEY || "college-demo-admin";


// =====================================
// MIDDLEWARE
// =====================================

app.use(express.json());


// =====================================
// CORS
// =====================================

app.use((req, res, next) => {

    res.header(
        "Access-Control-Allow-Origin",
        "*"
    );

    res.header(
        "Access-Control-Allow-Methods",
        "GET,POST,PUT,DELETE,OPTIONS"
    );

    res.header(
        "Access-Control-Allow-Headers",
        "Content-Type, X-Admin-Key"
    );

    if (req.method === "OPTIONS") {
        return res.sendStatus(200);
    }

    next();

});


// =====================================
// MONGODB
// =====================================

if (!MONGODB_URI) {

    console.error(
        "MONGODB_URI is missing."
    );

} else {

    mongoose.connect(MONGODB_URI)
        .then(() => {

            console.log(
                "MongoDB connected successfully."
            );

        })
        .catch(error => {

            console.error(
                "MongoDB connection error:",
                error
            );

        });

}


// =====================================
// USER SCHEMA
// =====================================

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        default: "",
        lowercase: true
    },

    phone: {
        type: String,
        default: ""
    },

    password: {
        type: String,
        required: true
    },

    balance: {
        type: Number,
        default: 0
    },

    works: {
        type: Number,
        default: 0
    },

    workNo: {
        type: Number,
        default: 1
    },

    referralCode: {
        type: String,
        unique: true
    },

    verificationApproved: {
        type: Boolean,
        default: false
    },

    verificationStatus: {
        type: String,
        default: "Not Started"
    },

    firstWithdrawalDone: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});


const User =
    mongoose.model(
        "User",
        userSchema
    );


// =====================================
// VERIFICATION REQUEST
// =====================================

const verificationSchema =
    new mongoose.Schema({

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        name: String,

        amount: {
            type: Number,
            default: 50
        },

        txnId: String,

        status: {
            type: String,
            default: "Pending"
        },

        date: {
            type: Date,
            default: Date.now
        }

    });


const Verification =
    mongoose.model(
        "Verification",
        verificationSchema
    );


// =====================================
// WITHDRAWAL
// =====================================

const withdrawalSchema =
    new mongoose.Schema({

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        name: String,

        upi: String,

        amount: Number,

        status: {
            type: String,
            default: "Pending"
        },

        date: {
            type: Date,
            default: Date.now
        }

    });


const Withdrawal =
    mongoose.model(
        "Withdrawal",
        withdrawalSchema
    );


// =====================================
// REFERRAL CODE
// =====================================

async function generateReferralCode() {

    let code;

    while (true) {

        code =
            Math.floor(
                10000 +
                Math.random() * 90000
            ).toString();

        const exists =
            await User.findOne({
                referralCode: code
            });

        if (!exists) {
            return code;
        }

    }

}


// =====================================
// ADMIN AUTH
// =====================================

function adminAuth(req, res, next) {

    const key =
        req.headers["x-admin-key"];

    if (key !== ADMIN_KEY) {

        return res.status(401).json({

            success: false,

            message: "Admin authentication required."

        });

    }

    next();

}


// =====================================
// SIGNUP
// =====================================

app.post(
    "/api/signup",
    async (req, res) => {

        try {

            const {
                name,
                email,
                phone,
                password,
                referralCode
            } = req.body;


            if (
                !name ||
                !password ||
                (!email && !phone)
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Name, password and Gmail or phone are required."

                });

            }


            const cleanEmail =
                email
                    ? email.trim().toLowerCase()
                    : "";


            const cleanPhone =
                phone
                    ? phone.trim()
                    : "";


            const existing =
                await User.findOne({

                    $or: [

                        ...(cleanEmail
                            ? [{ email: cleanEmail }]
                            : []),

                        ...(cleanPhone
                            ? [{ phone: cleanPhone }]
                            : [])

                    ]

                });


            if (existing) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Account already exists."

                });

            }


            const hashedPassword =
                await bcrypt.hash(
                    password,
                    10
                );


            const code =
                await generateReferralCode();


            const user =
                await User.create({

                    name,

                    email: cleanEmail,

                    phone: cleanPhone,

                    password: hashedPassword,

                    balance: 0,

                    works: 0,

                    workNo: 1,

                    referralCode: code

                });


            res.json({

                success: true,

                message:
                    "Account created successfully.",

                user: {

                    id: user._id,

                    name: user.name,

                    email: user.email,

                    phone: user.phone,

                    balance: user.balance,

                    works: user.works,

                    workNo: user.workNo,

                    referralCode:
                        user.referralCode,

                    verificationApproved:
                        user.verificationApproved

                }

            });

        }

        catch (error) {

            console.error(error);

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =====================================
// LOGIN
// =====================================

app.post(
    "/api/login",
    async (req, res) => {

        try {

            const {
                login,
                password
            } = req.body;


            const loginValue =
                String(login || "")
                    .trim()
                    .toLowerCase();


            const user =
                await User.findOne({

                    $or: [

                        {
                            email:
                                loginValue
                        },

                        {
                            phone:
                                loginValue
                        }

                    ]

                });


            if (!user) {

                return res.status(401).json({

                    success: false,

                    message:
                        "Incorrect Gmail/phone or password."

                });

            }


            const valid =
                await bcrypt.compare(
                    password,
                    user.password
                );


            if (!valid) {

                return res.status(401).json({

                    success: false,

                    message:
                        "Incorrect Gmail/phone or password."

                });

            }


            res.json({

                success: true,

                user: {

                    id: user._id,

                    name: user.name,

                    email: user.email,

                    phone: user.phone,

                    balance: user.balance,

                    works: user.works,

                    workNo: user.workNo,

                    referralCode:
                        user.referralCode,

                    verificationApproved:
                        user.verificationApproved,

                    verificationStatus:
                        user.verificationStatus

                }

            });

        }

        catch (error) {

            console.error(error);

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =====================================
// GET USER
// =====================================

app.get(
    "/api/user/:id",
    async (req, res) => {

        try {

            const user =
                await User.findById(
                    req.params.id
                );


            if (!user) {

                return res.status(404).json({

                    success: false,

                    message:
                        "User not found."

                });

            }


            res.json({

                success: true,

                user: {

                    id: user._id,

                    name: user.name,

                    email: user.email,

                    phone: user.phone,

                    balance: user.balance,

                    works: user.works,

                    workNo: user.workNo,

                    referralCode:
                        user.referralCode,

                    verificationApproved:
                        user.verificationApproved,

                    verificationStatus:
                        user.verificationStatus

                }

            });

        }

        catch (error) {

            res.status(500).json({

                success: false

            });

        }

    }
);


// =====================================
// COMPLETE WORK
// =====================================

app.post(
    "/api/work",
    async (req, res) => {

        try {

            const {
                userId
            } = req.body;


            const user =
                await User.findById(
                    userId
                );


            if (!user) {

                return res.status(404).json({

                    success: false,

                    message:
                        "User not found."

                });

            }


            user.balance += 5;

            user.works += 1;

            user.workNo += 1;


            await user.save();


            res.json({

                success: true,

                balance:
                    user.balance,

                works:
                    user.works,

                workNo:
                    user.workNo

            });

        }

        catch (error) {

            console.error(error);

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =====================================
// VERIFICATION REQUEST
// DEMO ONLY
// =====================================

app.post(
    "/api/verification",
    async (req, res) => {

        try {

            const {
                userId,
                txnId
            } = req.body;


            const user =
                await User.findById(
                    userId
                );


            if (!user) {

                return res.status(404).json({

                    success: false,

                    message:
                        "User not found."

                });

            }


            if (user.balance < 50) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Minimum ₹50 balance required."

                });

            }


            if (
                !/^\d{12}$/.test(
                    String(txnId || "")
                )
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Transaction ID must contain exactly 12 digits."

                });

            }


            if (
                user.verificationApproved
            ) {

                return res.json({

                    success: true,

                    message:
                        "Verification already approved."

                });

            }


            const existing =
                await Verification.findOne({

                    userId,

                    status: "Pending"

                });


            if (existing) {

                return res.json({

                    success: true,

                    message:
                        "Verification already pending.",

                    request: existing

                });

            }


            // Demo simulation:
            // balance is NOT actually sent anywhere.
            // We only simulate the ₹50 verification.

            user.balance -= 50;

            user.verificationStatus =
                "Pending";

            await user.save();


            const request =
                await Verification.create({

                    userId,

                    name: user.name,

                    amount: 50,

                    txnId,

                    status: "Pending"

                });


            // =================================
            // AUTO DEMO RESULT AFTER 10 SEC
            // =================================

            setTimeout(
                async () => {

                    try {

                        const current =
                            await Verification.findById(
                                request._id
                            );


                        if (
                            !current ||
                            current.status !==
                                "Pending"
                        ) {
                            return;
                        }


                        const result =
                            Math.random();


                        if (result < 0.70) {

                            current.status =
                                "Approved";

                            await current.save();


                            await User.findByIdAndUpdate(
                                userId,
                                {
                                    verificationApproved:
                                        true,

                                    verificationStatus:
                                        "Approved"
                                }
                            );

                        }

                        else if (result < 0.90) {

                            current.status =
                                "Failed";

                            await current.save();


                            const u =
                                await User.findById(
                                    userId
                                );


                            if (u) {

                                u.balance += 50;

                                u.verificationStatus =
                                    "Failed";

                                await u.save();

                            }

                        }

                        else {

                            current.status =
                                "Pending";

                            await current.save();


                            await User.findByIdAndUpdate(
                                userId,
                                {
                                    verificationStatus:
                                        "Pending"
                                }
                            );

                        }

                    }

                    catch (error) {

                        console.error(
                            "Demo verification error:",
                            error
                        );

                    }

                },
                10000
            );


            res.json({

                success: true,

                message:
                    "Demo verification submitted.",

                request

            });

        }

        catch (error) {

            console.error(error);

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =====================================
// USER VERIFICATION STATUS
// =====================================

app.get(
    "/api/verification/:userId",
    async (req, res) => {

        try {

            const user =
                await User.findById(
                    req.params.userId
                );


            if (!user) {

                return res.status(404).json({

                    success: false

                });

            }


            const request =
                await Verification.findOne({

                    userId:
                        req.params.userId

                })
                .sort({
                    date: -1
                });


            res.json({

                success: true,

                approved:
                    user.verificationApproved,

                status:
                    user.verificationStatus,

                request:
                    request || null

            });

        }

        catch (error) {

            res.status(500).json({

                success: false

            });

        }

    }
);


// =====================================
// WITHDRAWAL
// =====================================

app.post(
    "/api/withdrawal",
    async (req, res) => {

        try {

            const {
                userId,
                name,
                upi,
                amount
            } = req.body;


            const user =
                await User.findById(
                    userId
                );


            if (!user) {

                return res.status(404).json({

                    success: false,

                    message:
                        "User not found."

                });

            }


            if (
                !user.verificationApproved
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Verification approval is required."

                });

            }


            const withdrawalAmount =
                Number(amount);


            if (
                !name ||
                !upi ||
                !withdrawalAmount
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "All fields are required."

                });

            }


            if (withdrawalAmount < 50) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Minimum withdrawal is ₹50."

                });

            }


            if (
                withdrawalAmount >
                user.balance
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Insufficient balance."

                });

            }


            user.balance -=
                withdrawalAmount;


            await user.save();


            const request =
                await Withdrawal.create({

                    userId,

                    name,

                    upi,

                    amount:
                        withdrawalAmount,

                    status:
                        "Pending"

                });


            res.json({

                success: true,

                message:
                    "Demo withdrawal request submitted.",

                request,

                balance:
                    user.balance

            });

        }

        catch (error) {

            console.error(error);

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =====================================
// USER WITHDRAWALS
// =====================================

app.get(
    "/api/withdrawals/:userId",
    async (req, res) => {

        try {

            const requests =
                await Withdrawal.find({

                    userId:
                        req.params.userId

                })
                .sort({
                    date: -1
                });


            res.json({

                success: true,

                requests

            });

        }

        catch (error) {

            res.status(500).json({

                success: false

            });

        }

    }
);


// =====================================
// ADMIN GET VERIFICATIONS
// =====================================

app.get(
    "/api/admin/verifications",
    adminAuth,
    async (req, res) => {

        const requests =
            await Verification.find()
                .sort({
                    date: -1
                });


        res.json(requests);

    }
);


// =====================================
// ADMIN GET WITHDRAWALS
// =====================================

app.get(
    "/api/admin/withdrawals",
    adminAuth,
    async (req, res) => {

        const requests =
            await Withdrawal.find()
                .sort({
                    date: -1
                });


        res.json(requests);

    }
);


// =====================================
// ADMIN APPROVE WITHDRAWAL
// =====================================

app.post(
    "/api/admin/withdrawal/:id/approve",
    adminAuth,
    async (req, res) => {

        const request =
            await Withdrawal.findById(
                req.params.id
            );


        if (!request) {

            return res.status(404).json({

                success: false

            });

        }


        request.status =
            "Approved";


        await request.save();


        res.json({

            success: true,

            request

        });

    }
);


// =====================================
// ADMIN REJECT WITHDRAWAL
// =====================================

app.post(
    "/api/admin/withdrawal/:id/reject",
    adminAuth,
    async (req, res) => {

        const request =
            await Withdrawal.findById(
                req.params.id
            );


        if (!request) {

            return res.status(404).json({

                success: false

            });

        }


        if (
            request.status ===
            "Pending"
        ) {

            const user =
                await User.findById(
                    request.userId
                );


            if (user) {

                user.balance +=
                    request.amount;

                await user.save();

            }

        }


        request.status =
            "Rejected";


        await request.save();


        res.json({

            success: true,

            request

        });

    }
);


// =====================================
// ADMIN SUMMARY
// =====================================

app.get(
    "/api/admin/summary",
    adminAuth,
    async (req, res) => {

        const users =
            await User.countDocuments();


        const pendingVerifications =
            await Verification.countDocuments({

                status:
                    "Pending"

            });


        const pendingWithdrawals =
            await Withdrawal.countDocuments({

                status:
                    "Pending"

            });


        res.json({

            users,

            pendingVerifications,

            pendingWithdrawals

        });

    }
);


// =====================================
// HEALTH CHECK
// =====================================

app.get(
    "/",
    (req, res) => {

        res.json({

            success: true,

            message:
                "Number Work demo server is online."

        });

    }
);


// =====================================
// SERVER
// =====================================

app.listen(
    PORT,
    "0.0.0.0",
    () => {

        console.log(
            `Demo server running on port ${PORT}`
        );

    }
);