// =====================================
// NUMBER WORK - FINAL SCRIPT
// DEMO PROJECT
// =====================================

const API =
    "https://number-work-project.onrender.com";


// =====================================
// USER LOGIN CHECK
// =====================================

const userId =
    localStorage.getItem("userId");

const loggedIn =
    localStorage.getItem("loggedIn");


if (!userId || loggedIn !== "true") {

    window.location.href =
        "login.html";

}


// =====================================
// GLOBAL DATA
// =====================================

let numbers = [];

let currentUser = null;


// =====================================
// COMMON API HELPER
// =====================================

async function apiFetch(url, options = {}) {

    const response =
        await fetch(API + url, {

            ...options,

            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {})
            }

        });


    const data =
        await response.json();


    return data;

}


// =====================================
// LOAD USER
// =====================================

async function loadUser() {

    try {

        const data =
            await apiFetch(
                "/api/user/" + userId
            );


        if (!data.success) {

            localStorage.removeItem("userId");
            localStorage.removeItem("loggedIn");

            window.location.href =
                "login.html";

            return;

        }


        currentUser =
            data.user;


        updateUI();

        checkVerification();

    }

    catch (error) {

        console.error(
            "Load user failed:",
            error
        );

    }

}


// =====================================
// UPDATE UI
// =====================================

function updateUI() {

    if (!currentUser)
        return;


    const balance =
        document.getElementById(
            "balance"
        );


    const works =
        document.getElementById(
            "works"
        );


    const workNo =
        document.getElementById(
            "workNo"
        );


    const referral =
        document.getElementById(
            "referralCode"
        );


    if (balance) {

        balance.innerText =
            currentUser.balance;

    }


    if (works) {

        works.innerText =
            currentUser.works;

    }


    if (workNo) {

        workNo.innerText =
            currentUser.workNo;

    }


    if (referral) {

        referral.innerText =
            currentUser.referralCode;

    }

}


// =====================================
// GENERATE CAPTCHA / NUMBER WORK
// =====================================

function generateNumbers() {

    numbers = [];


    for (
        let i = 0;
        i < 5;
        i++
    ) {

        numbers.push(

            Math.floor(
                Math.random() * 90
            ) + 10

        );

    }


    const box =
        document.getElementById(
            "numbers"
        );


    if (!box)
        return;


    box.innerHTML = "";


    numbers.forEach(number => {

        const div =
            document.createElement(
                "div"
            );


        div.className =
            "number";


        div.innerText =
            number;


        box.appendChild(div);

    });

}


// =====================================
// SUBMIT WORK
// ₹5 PER CORRECT CAPTCHA
// =====================================

async function submitWork() {

    if (!currentUser) {

        alert(
            "Please login first."
        );

        return;

    }


    const ids = [

        "n1",
        "n2",
        "n3",
        "n4",
        "n5"

    ];


    const answers =
        ids.map(id => {

            const input =
                document.getElementById(id);


            return input
                ? Number(input.value)
                : 0;

        });


    const message =
        document.getElementById(
            "workMessage"
        );


    if (!message)
        return;


    if (
        answers.some(
            value => !value
        )
    ) {

        message.className =
            "error";


        message.innerText =
            "Please fill all 5 numbers.";


        return;

    }


    const correct =
        answers.every(

            (value, index) =>
                value === numbers[index]

        );


    if (!correct) {

        message.className =
            "error";


        message.innerText =
            "❌ Wrong numbers. Try again.";


        return;

    }


    try {

        const data =
            await apiFetch(
                "/api/work",
                {

                    method: "POST",

                    body:
                        JSON.stringify({
                            userId
                        })

                }
            );


        if (!data.success) {

            message.className =
                "error";


            message.innerText =
                data.message ||
                "Unable to submit work.";


            return;

        }


        // Update latest server data

        currentUser.balance =
            data.balance;


        currentUser.works =
            data.works;


        currentUser.workNo =
            data.workNo;


        updateUI();


        message.className =
            "success";


        message.innerText =
            "✅ Correct! ₹5 added.";


        document
            .querySelectorAll(
                ".inputs input"
            )
            .forEach(input => {

                input.value = "";

            });


        setTimeout(() => {

            message.innerText = "";

            generateNumbers();

        }, 800);

    }

    catch (error) {

        console.error(
            "Work error:",
            error
        );


        message.className =
            "error";


        message.innerText =
            "Server connection failed.";

    }

}


// =====================================
// OPEN WITHDRAWAL
// =====================================

function openWithdrawal() {

    if (!currentUser)
        return;


    if (
        currentUser.balance < 50
    ) {

        alert(
            "Minimum balance of ₹50 is required."
        );


        return;

    }


    // Already verified

    if (
        currentUser.verificationApproved
    ) {

        const withdrawBox =
            document.getElementById(
                "withdrawBox"
            );


        if (withdrawBox) {

            withdrawBox.classList.remove(
                "hidden"
            );

        }


        return;

    }


    const verification =
        document.getElementById(
            "verification"
        );


    if (verification) {

        verification.classList.remove(
            "hidden"
        );

    }

}


// =====================================
// SUBMIT DEMO VERIFICATION
// =====================================

async function submitVerification() {

    if (!currentUser)
        return;


    const txnInput =
        document.getElementById(
            "txnId"
        );


    const message =
        document.getElementById(
            "verificationMessage"
        );


    if (!txnInput || !message)
        return;


    const txnId =
        txnInput.value.trim();


    // Exactly 12 digits

    if (
        !/^\d{12}$/.test(txnId)
    ) {

        message.className =
            "error";


        message.innerText =
            "Enter exactly 12 digits.";


        return;

    }


    try {

        message.className =
            "pending";


        message.innerText =
            "⏳ Submitting demo verification...";


        const data =
            await apiFetch(
                "/api/verification",
                {

                    method: "POST",

                    body:
                        JSON.stringify({

                            userId,
                            txnId

                        })

                }
            );


        if (!data.success) {

            message.className =
                "error";


            message.innerText =
                data.message ||
                "Verification failed.";


            return;

        }


        message.className =
            "pending";


        message.innerText =
            "⏳ Demo verification submitted. Checking status...";


        /*
         * Server will decide the status.
         * We check again after a few seconds.
         */

        setTimeout(
            checkVerification,
            11000
        );


    }

    catch (error) {

        console.error(
            "Verification error:",
            error
        );


        message.className =
            "error";


        message.innerText =
            "Server connection failed.";

    }

}


// =====================================
// CHECK VERIFICATION STATUS
// =====================================

async function checkVerification() {

    if (!userId)
        return;


    try {

        const data =
            await apiFetch(
                "/api/verification/" +
                userId
            );


        if (!data.success)
            return;


        currentUser.verificationApproved =
            data.approved;


        currentUser.verificationStatus =
            data.status;


        updateUI();


        const verification =
            document.getElementById(
                "verification"
            );


        const withdrawBox =
            document.getElementById(
                "withdrawBox"
            );


        const status =
            document.getElementById(
                "status"
            );


        // =================================
        // APPROVED
        // =================================

        if (
            data.status ===
            "Approved"
        ) {

            if (verification) {

                verification.classList.add(
                    "hidden"
                );

            }


            if (withdrawBox) {

                withdrawBox.classList.remove(
                    "hidden"
                );

            }


            if (status) {

                status.innerHTML =
                    "<span class='success'>✅ Verification Approved</span>";

            }

        }


        // =================================
        // FAILED
        // =================================

        else if (
            data.status ===
            "Failed"
        ) {

            if (status) {

                status.innerHTML =
                    "<span class='error'>❌ Verification Failed</span>";

            }

        }


        // =================================
        // PENDING
        // =================================

        else if (
            data.status ===
            "Pending"
        ) {

            if (status) {

                status.innerHTML =
                    "<span class='pending'>⏳ Verification Pending</span>";

            }

        }

    }

    catch (error) {

        console.error(
            "Verification check failed:",
            error
        );

    }

}


// =====================================
// WITHDRAWAL
// =====================================

async function submitWithdrawal() {

    if (
        !currentUser
    ) {

        return;

    }


    if (
        !currentUser.verificationApproved
    ) {

        alert(
            "Verification approval is required first."
        );


        return;

    }


    const nameInput =
        document.getElementById(
            "userName"
        );


    const upiInput =
        document.getElementById(
            "userUPI"
        );


    const amountInput =
        document.getElementById(
            "withdrawAmount"
        );


    const message =
        document.getElementById(
            "withdrawMessage"
        );


    if (
        !nameInput ||
        !upiInput ||
        !amountInput ||
        !message
    ) {

        return;

    }


    const name =
        nameInput.value.trim();


    const upi =
        upiInput.value.trim();


    const amount =
        Number(
            amountInput.value
        );


    if (
        !name ||
        !upi ||
        !amount
    ) {

        message.className =
            "error";


        message.innerText =
            "Please fill all details.";


        return;

    }


    if (amount < 50) {

        message.className =
            "error";


        message.innerText =
            "Minimum withdrawal is ₹50.";


        return;

    }


    if (
        amount >
        currentUser.balance
    ) {

        message.className =
            "error";


        message.innerText =
            "Insufficient balance.";


        return;

    }


    try {

        const data =
            await apiFetch(
                "/api/withdrawal",
                {

                    method: "POST",

                    body:
                        JSON.stringify({

                            userId,
                            name,
                            upi,
                            amount

                        })

                }
            );


        if (!data.success) {

            message.className =
                "error";


            message.innerText =
                data.message ||
                "Withdrawal failed.";


            return;

        }


        currentUser.balance =
            data.balance;


        updateUI();


        message.className =
            "pending";


        message.innerText =
            "⏳ Demo withdrawal request submitted. Waiting for Admin approval...";


        const status =
            document.getElementById(
                "status"
            );


        if (status) {

            status.innerHTML =
                "<span class='pending'>⏳ Withdrawal request pending...</span>";

        }


    }

    catch (error) {

        console.error(
            "Withdrawal error:",
            error
        );


        message.className =
            "error";


        message.innerText =
            "Server connection failed.";

    }

}


// =====================================
// LOAD WITHDRAWAL HISTORY
// =====================================

async function loadWithdrawalHistory() {

    if (!userId)
        return;


    try {

        const data =
            await apiFetch(
                "/api/withdrawals/" +
                userId
            );


        if (!data.success)
            return;


        const requests =
            data.requests || [];


        console.log(
            "Withdrawal history:",
            requests
        );

    }

    catch (error) {

        console.error(
            "Withdrawal history failed:",
            error
        );

    }

}


// =====================================
// LOGOUT
// =====================================

function logout() {

    localStorage.removeItem(
        "userId"
    );


    localStorage.removeItem(
        "loggedIn"
    );


    currentUser = null;


    window.location.href =
        "login.html";

}


// =====================================
// START
// =====================================

generateNumbers();

loadUser();

loadWithdrawalHistory();


// =====================================
// AUTO CHECK VERIFICATION
// EVERY 3 SECONDS
// =====================================

setInterval(
    checkVerification,
    3000
);