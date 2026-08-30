const API =
    "https://number-work-project.onrender.com";


// =====================================
// SIGN UP
// =====================================

const signupForm =
    document.getElementById(
        "signupForm"
    );


if (signupForm) {

    signupForm.addEventListener(
        "submit",
        async function (e) {

            e.preventDefault();


            const name =
                document.getElementById(
                    "signupName"
                ).value.trim();


            const email =
                document.getElementById(
                    "signupEmail"
                ).value.trim()
                .toLowerCase();


            const phone =
                document.getElementById(
                    "signupPhone"
                ).value.trim();


            const password =
                document.getElementById(
                    "signupPassword"
                ).value;


            const referralCode =
                document.getElementById(
                    "referralCode"
                ).value.trim();


            const message =
                document.getElementById(
                    "signupMessage"
                );


            if (
                !email &&
                !phone
            ) {

                message.className =
                    "error";

                message.innerText =
                    "Enter Gmail or phone number.";

                return;

            }


            try {

                const response =
                    await fetch(
                        API +
                        "/api/signup",
                        {

                            method:
                                "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({

                                    name,

                                    email,

                                    phone,

                                    password,

                                    referralCode

                                })

                        }
                    );


                const data =
                    await response.json();


                if (!data.success) {

                    message.className =
                        "error";

                    message.innerText =
                        data.message;

                    return;

                }


                localStorage.setItem(
                    "userId",
                    data.user.id
                );


                message.className =
                    "success";

                message.innerText =
                    "✅ Account created successfully!";


                setTimeout(
                    () => {

                        window.location.href =
                            "login.html";

                    },
                    1000
                );

            }

            catch (error) {

                console.error(error);

                message.className =
                    "error";

                message.innerText =
                    "Server connection failed.";

            }

        }
    );

}


// =====================================
// LOGIN
// =====================================

const loginForm =
    document.getElementById(
        "loginForm"
    );


if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async function (e) {

            e.preventDefault();


            const login =
                document.getElementById(
                    "loginId"
                ).value.trim();


            const password =
                document.getElementById(
                    "loginPassword"
                ).value;


            const message =
                document.getElementById(
                    "loginMessage"
                );


            try {

                const response =
                    await fetch(
                        API +
                        "/api/login",
                        {

                            method:
                                "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify({

                                    login,

                                    password

                                })

                        }
                    );


                const data =
                    await response.json();


                if (!data.success) {

                    message.className =
                        "error";

                    message.innerText =
                        "❌ " +
                        data.message;

                    return;

                }


                localStorage.setItem(
                    "userId",
                    data.user.id
                );


                localStorage.setItem(
                    "loggedIn",
                    "true"
                );


                message.className =
                    "success";

                message.innerText =
                    "✅ Login successful!";


                setTimeout(
                    () => {

                        window.location.href =
                            "index.html";

                    },
                    700
                );

            }

            catch (error) {

                console.error(error);

                message.className =
                    "error";

                message.innerText =
                    "Server connection failed.";

            }

        }
    );

}