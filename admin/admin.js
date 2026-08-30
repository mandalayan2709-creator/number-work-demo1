const API =
    "https://number-work-project.onrender.com";


let ADMIN_KEY =
    localStorage.getItem(
        "adminKey"
    );


// =====================================
// SAVE ADMIN KEY
// =====================================

function saveAdminKey() {

    const input =
        document.getElementById(
            "adminKey"
        );


    ADMIN_KEY =
        input.value.trim();


    if (!ADMIN_KEY) {

        alert(
            "Enter admin key."
        );

        return;

    }


    localStorage.setItem(
        "adminKey",
        ADMIN_KEY
    );


    document.getElementById(
        "adminMessage"
    ).innerText =
        "✅ Admin connected.";


    loadAdmin();

}


// =====================================
// API
// =====================================

async function adminFetch(
    url,
    options = {}
) {

    options.headers = {

        ...(options.headers || {}),

        "X-Admin-Key":
            ADMIN_KEY

    };


    const response =
        await fetch(
            API + url,
            options
        );


    if (
        response.status ===
        401
    ) {

        throw new Error(
            "Invalid admin key."
        );

    }


    return response.json();

}


// =====================================
// SUMMARY
// =====================================

async function loadSummary() {

    const data =
        await adminFetch(
            "/api/admin/summary"
        );


    document.getElementById(
        "summary"
    ).innerHTML = `

        <p>
            👥 Users:
            <strong>
                ${data.users}
            </strong>
        </p>

        <p>
            🔐 Pending Verification:
            <strong>
                ${data.pendingVerifications}
            </strong>
        </p>

        <p>
            💸 Pending Withdrawals:
            <strong>
                ${data.pendingWithdrawals}
            </strong>
        </p>

    `;

}


// =====================================
// VERIFICATIONS
// =====================================

async function loadVerifications() {

    const data =
        await adminFetch(
            "/api/admin/verifications"
        );


    const box =
        document.getElementById(
            "verifications"
        );


    if (!data.length) {

        box.innerHTML =
            "No verification requests.";

        return;

    }


    box.innerHTML = "";


    data.forEach(
        request => {

            const div =
                document.createElement(
                    "div"
                );


            div.className =
                "request";


            div.innerHTML = `

                <strong>
                    User:
                </strong>
                ${request.name}

                <br>

                <strong>
                    Amount:
                </strong>
                ₹${request.amount}

                <br>

                <strong>
                    Demo Txn ID:
                </strong>
                ${request.txnId}

                <br>

                <strong>
                    Status:
                </strong>
                ${request.status}

                <br>

                <strong>
                    Date:
                </strong>
                ${new Date(
                    request.date
                ).toLocaleString()}

            `;


            box.appendChild(
                div
            );

        }
    );

}


// =====================================
// WITHDRAWALS
// =====================================

async function loadWithdrawals() {

    const data =
        await adminFetch(
            "/api/admin/withdrawals"
        );


    const box =
        document.getElementById(
            "withdrawals"
        );


    if (!data.length) {

        box.innerHTML =
            "No withdrawal requests.";

        return;

    }


    box.innerHTML = "";


    data.forEach(
        request => {

            const div =
                document.createElement(
                    "div"
                );


            div.className =
                "request";


            div.innerHTML = `

                <strong>
                    User Name:
                </strong>
                ${request.name}

                <br>

                <strong>
                    UPI:
                </strong>
                ${request.upi}

                <br>

                <strong>
                    Amount:
                </strong>
                ₹${request.amount}

                <br>

                <strong>
                    Status:
                </strong>
                ${request.status}

                <br>

                <strong>
                    Date:
                </strong>
                ${new Date(
                    request.date
                ).toLocaleString()}

                ${
                    request.status ===
                    "Pending"

                    ? `

                    <br>

                    <button
                        onclick="approveWithdrawal('${request._id}')"
                    >
                        Approve
                    </button>

                    <button
                        class="reject"
                        onclick="rejectWithdrawal('${request._id}')"
                    >
                        Reject
                    </button>

                    `

                    : ""
                }

            `;


            box.appendChild(
                div
            );

        }
    );

}


// =====================================
// APPROVE
// =====================================

async function approveWithdrawal(
    id
) {

    const data =
        await adminFetch(
            "/api/admin/withdrawal/" +
            id +
            "/approve",
            {

                method:
                    "POST"

            }
        );


    if (!data.success) {

        alert(
            "Approval failed."
        );

        return;

    }


    loadAdmin();

}


// =====================================
// REJECT
// =====================================

async function rejectWithdrawal(
    id
) {

    const data =
        await adminFetch(
            "/api/admin/withdrawal/" +
            id +
            "/reject",
            {

                method:
                    "POST"

            }
        );


    if (!data.success) {

        alert(
            "Reject failed."
        );

        return;

    }


    loadAdmin();

}


// =====================================
// LOAD EVERYTHING
// =====================================

async function loadAdmin() {

    if (!ADMIN_KEY)
        return;


    try {

        await loadSummary();

        await loadVerifications();

        await loadWithdrawals();

    }

    catch (error) {

        console.error(error);

        document.getElementById(
            "adminMessage"
        ).innerText =
            "❌ " +
            error.message;

    }

}


// =====================================
// AUTO REFRESH
// =====================================

if (ADMIN_KEY) {

    document.getElementById(
        "adminKey"
    ).value =
        ADMIN_KEY;

    loadAdmin();

}


setInterval(
    loadAdmin,
    5000
);