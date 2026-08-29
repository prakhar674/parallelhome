/* =========================================================
   PARALLEL — AUTHENTICATION
   File: public/js/auth.js

   Handles:
   - Signup validation
   - Login validation
   - Username cleanup
   - Password show/hide
   - API requests
   - Loading states
   - Error handling
   - Remember me preference
   - Successful redirects
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       PAGE FORMS
    ===================================================== */

    const signupForm =
        document.getElementById("signupForm");

    const loginForm =
        document.getElementById("loginForm");


    /* =====================================================
       SIGNUP ELEMENTS
    ===================================================== */

    const nameInput =
        document.getElementById("name");

    const usernameInput =
        document.getElementById("username");

    const emailInput =
        document.getElementById("email");

    const passwordInput =
        document.getElementById("password");

    const confirmPasswordInput =
        document.getElementById("confirmPassword");

    const termsInput =
        document.getElementById("terms");

    const signupButton =
        document.getElementById("signupButton");


    /* =====================================================
       SIGNUP ERROR ELEMENTS
    ===================================================== */

    const nameError =
        document.getElementById("nameError");

    const usernameError =
        document.getElementById("usernameError");

    const emailError =
        document.getElementById("emailError");

    const passwordError =
        document.getElementById("passwordError");

    const confirmPasswordError =
        document.getElementById("confirmPasswordError");

    const termsError =
        document.getElementById("termsError");


    /* =====================================================
       LOGIN ELEMENTS
    ===================================================== */

    const loginIdentityInput =
        document.getElementById("loginIdentity");

    const loginPasswordInput =
        document.getElementById("loginPassword");

    const rememberMeInput =
        document.getElementById("rememberMe");

    const loginButton =
        document.getElementById("loginButton");


    /* =====================================================
       LOGIN ERROR ELEMENTS
    ===================================================== */

    const loginIdentityError =
        document.getElementById("loginIdentityError");

    const loginPasswordError =
        document.getElementById("loginPasswordError");

    const loginGeneralError =
        document.getElementById("loginGeneralError");


    /* =====================================================
       COMMON HELPERS
    ===================================================== */

    function getFormGroup(input) {

        if (!input) return null;

        return input.closest(".form-group");

    }


    function showError(
        input,
        errorElement,
        message
    ) {

        const formGroup =
            getFormGroup(input);

        if (formGroup) {

            formGroup.classList.add(
                "has-error"
            );

        }

        if (errorElement) {

            errorElement.textContent =
                message;

        }

    }


    function clearError(
        input,
        errorElement
    ) {

        const formGroup =
            getFormGroup(input);

        if (formGroup) {

            formGroup.classList.remove(
                "has-error"
            );

        }

        if (errorElement) {

            errorElement.textContent =
                "";

        }

    }


    function clearTextError(errorElement) {

        if (errorElement) {

            errorElement.textContent =
                "";

        }

    }


    function isValidEmail(email) {

        const pattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        return pattern.test(email);

    }


    function isValidUsername(username) {

        const pattern =
            /^[a-z0-9_]{3,20}$/;

        return pattern.test(username);

    }


    function normalizeUsername(value) {

        return value
            .toLowerCase()
            .replace(/\s+/g, "")
            .replace(/[^a-z0-9_]/g, "")
            .slice(0, 20);

    }


    /* =====================================================
       PASSWORD SHOW / HIDE
    ===================================================== */

    const passwordToggles =
        document.querySelectorAll(
            ".password-toggle"
        );


    passwordToggles.forEach((toggle) => {

        toggle.addEventListener(
            "click",
            () => {

                const targetId =
                    toggle.dataset.target;

                const targetInput =
                    document.getElementById(
                        targetId
                    );

                if (!targetInput) return;


                const isHidden =
                    targetInput.type ===
                    "password";


                targetInput.type =
                    isHidden
                        ? "text"
                        : "password";


                toggle.textContent =
                    isHidden
                        ? "Hide"
                        : "Show";


                toggle.setAttribute(
                    "aria-label",
                    isHidden
                        ? "Hide password"
                        : "Show password"
                );

            }
        );

    });


    /* =====================================================
       SIGNUP — USERNAME CLEANUP
    ===================================================== */

    if (usernameInput) {

        usernameInput.addEventListener(
            "input",
            () => {

                const cleaned =
                    normalizeUsername(
                        usernameInput.value
                    );

                usernameInput.value =
                    cleaned;


                if (cleaned.length > 0) {

                    clearError(
                        usernameInput,
                        usernameError
                    );

                }

            }
        );

    }


    /* =====================================================
       SIGNUP — LIVE VALIDATION
    ===================================================== */

    if (nameInput) {

        nameInput.addEventListener(
            "input",
            () => {

                if (
                    nameInput.value
                        .trim()
                        .length >= 2
                ) {

                    clearError(
                        nameInput,
                        nameError
                    );

                }

            }
        );

    }


    if (emailInput) {

        emailInput.addEventListener(
            "input",
            () => {

                const email =
                    emailInput.value
                        .trim();

                if (
                    email &&
                    isValidEmail(email)
                ) {

                    clearError(
                        emailInput,
                        emailError
                    );

                }

            }
        );

    }


    if (passwordInput) {

        passwordInput.addEventListener(
            "input",
            () => {

                if (
                    passwordInput.value
                        .length >= 8
                ) {

                    clearError(
                        passwordInput,
                        passwordError
                    );

                }


                if (
                    confirmPasswordInput &&
                    confirmPasswordInput.value
                ) {

                    if (
                        passwordInput.value ===
                        confirmPasswordInput.value
                    ) {

                        clearError(
                            confirmPasswordInput,
                            confirmPasswordError
                        );

                    }

                }

            }
        );

    }


    if (confirmPasswordInput) {

        confirmPasswordInput.addEventListener(
            "input",
            () => {

                if (
                    passwordInput &&
                    confirmPasswordInput.value ===
                    passwordInput.value
                ) {

                    clearError(
                        confirmPasswordInput,
                        confirmPasswordError
                    );

                }

            }
        );

    }


    if (termsInput) {

        termsInput.addEventListener(
            "change",
            () => {

                if (termsInput.checked) {

                    clearTextError(
                        termsError
                    );

                }

            }
        );

    }


    /* =====================================================
       LOGIN — LIVE VALIDATION
    ===================================================== */

    if (loginIdentityInput) {

        loginIdentityInput.addEventListener(
            "input",
            () => {

                if (
                    loginIdentityInput.value
                        .trim()
                        .length > 0
                ) {

                    clearError(
                        loginIdentityInput,
                        loginIdentityError
                    );

                    clearTextError(
                        loginGeneralError
                    );

                }

            }
        );

    }


    if (loginPasswordInput) {

        loginPasswordInput.addEventListener(
            "input",
            () => {

                if (
                    loginPasswordInput.value
                        .length > 0
                ) {

                    clearError(
                        loginPasswordInput,
                        loginPasswordError
                    );

                    clearTextError(
                        loginGeneralError
                    );

                }

            }
        );

    }


    /* =====================================================
       SIGNUP ERROR RESET
    ===================================================== */

    function clearSignupErrors() {

        clearError(
            nameInput,
            nameError
        );

        clearError(
            usernameInput,
            usernameError
        );

        clearError(
            emailInput,
            emailError
        );

        clearError(
            passwordInput,
            passwordError
        );

        clearError(
            confirmPasswordInput,
            confirmPasswordError
        );

        clearTextError(
            termsError
        );

    }


    /* =====================================================
       LOGIN ERROR RESET
    ===================================================== */

    function clearLoginErrors() {

        clearError(
            loginIdentityInput,
            loginIdentityError
        );

        clearError(
            loginPasswordInput,
            loginPasswordError
        );

        clearTextError(
            loginGeneralError
        );

    }


    /* =====================================================
       LOADING STATE
    ===================================================== */

    function setButtonLoading(
        button,
        isLoading,
        loadingText,
        defaultText
    ) {

        if (!button) return;


        const buttonText =
            button.querySelector(
                ".button-text"
            );

        const buttonArrow =
            button.querySelector(
                ".button-arrow"
            );


        button.disabled =
            isLoading;


        if (buttonText) {

            buttonText.textContent =
                isLoading
                    ? loadingText
                    : defaultText;

        }


        if (buttonArrow) {

            buttonArrow.textContent =
                isLoading
                    ? "•••"
                    : "→";

        }

    }


    /* =====================================================
       SIGNUP FORM SUBMISSION
    ===================================================== */

    if (signupForm) {

        signupForm.addEventListener(
            "submit",
            async (event) => {

                event.preventDefault();


                clearSignupErrors();


                /* -----------------------------------------
                   GET VALUES
                ----------------------------------------- */

                const name =
                    nameInput
                        ? nameInput.value.trim()
                        : "";

                const username =
                    usernameInput
                        ? normalizeUsername(
                            usernameInput.value
                        )
                        : "";

                const email =
                    emailInput
                        ? emailInput.value
                            .trim()
                            .toLowerCase()
                        : "";

                const password =
                    passwordInput
                        ? passwordInput.value
                        : "";

                const confirmPassword =
                    confirmPasswordInput
                        ? confirmPasswordInput.value
                        : "";


                let isValid = true;


                /* -----------------------------------------
                   NAME VALIDATION
                ----------------------------------------- */

                if (name.length < 2) {

                    showError(
                        nameInput,
                        nameError,
                        "Please enter your name."
                    );

                    isValid = false;

                }


                /* -----------------------------------------
                   USERNAME VALIDATION
                ----------------------------------------- */

                if (!username) {

                    showError(
                        usernameInput,
                        usernameError,
                        "Please choose a username."
                    );

                    isValid = false;

                } else if (
                    !isValidUsername(username)
                ) {

                    showError(
                        usernameInput,
                        usernameError,
                        "Use 3–20 lowercase letters, numbers, or underscores."
                    );

                    isValid = false;

                }


                /* -----------------------------------------
                   EMAIL VALIDATION
                ----------------------------------------- */

                if (!email) {

                    showError(
                        emailInput,
                        emailError,
                        "Please enter your email."
                    );

                    isValid = false;

                } else if (
                    !isValidEmail(email)
                ) {

                    showError(
                        emailInput,
                        emailError,
                        "Please enter a valid email."
                    );

                    isValid = false;

                }


                /* -----------------------------------------
                   PASSWORD VALIDATION
                ----------------------------------------- */

                if (!password) {

                    showError(
                        passwordInput,
                        passwordError,
                        "Please create a password."
                    );

                    isValid = false;

                } else if (
                    password.length < 8
                ) {

                    showError(
                        passwordInput,
                        passwordError,
                        "Password must be at least 8 characters."
                    );

                    isValid = false;

                }


                /* -----------------------------------------
                   CONFIRM PASSWORD
                ----------------------------------------- */

                if (!confirmPassword) {

                    showError(
                        confirmPasswordInput,
                        confirmPasswordError,
                        "Please confirm your password."
                    );

                    isValid = false;

                } else if (
                    password !== confirmPassword
                ) {

                    showError(
                        confirmPasswordInput,
                        confirmPasswordError,
                        "Passwords do not match."
                    );

                    isValid = false;

                }


                /* -----------------------------------------
                   TERMS
                ----------------------------------------- */

                if (
                    !termsInput ||
                    !termsInput.checked
                ) {

                    if (termsError) {

                        termsError.textContent =
                            "Please agree before continuing.";

                    }

                    isValid = false;

                }


                if (!isValid) {

                    return;

                }


                /* -----------------------------------------
                   API REQUEST
                ----------------------------------------- */

                try {

                    setButtonLoading(
                        signupButton,
                        true,
                        "Creating account...",
                        "Create my account"
                    );


                    const response =
                        await apiRequest(
                            APP_CONFIG
                                .endpoints
                                .signup,
                            {

                                method: "POST",

                                body:
                                    JSON.stringify({
                                        name,
                                        username,
                                        email,
                                        password
                                    })

                            }
                        );


                    if (!response.success) {

                        throw new Error(
                            response.message ||
                            "Unable to create your account."
                        );

                    }


                    /* -------------------------------------
                       STORE BASIC USER DATA
                    ------------------------------------- */

                    localStorage.setItem(
                        "parallelUser",
                        JSON.stringify({
                            name,
                            username,
                            email
                        })
                    );


                    /* -------------------------------------
                       REDIRECT
                    ------------------------------------- */

                    window.location.href =
                 "dashboard.html";


                } catch (error) {

                    const message =
                        error.message ||
                        "Something went wrong. Please try again.";


                    clearTextError(
                        loginGeneralError
                    );


                    /*
                       Put login errors in the general
                       error area so we do not reveal
                       whether an account exists.
                    */

                    if (loginGeneralError) {

                        loginGeneralError.textContent =
                            message;

                    }


                    setButtonLoading(
                        loginButton,
                        false,
                        "Entering Parallel...",
                        "Enter Parallel"
                    );

                }

            }
        );

    }


    /* =====================================================
       FORGOT PASSWORD
       Placeholder until password reset pages/API are built
    ===================================================== */

    const forgotPassword =
        document.getElementById(
            "forgotPassword"
        );


    if (forgotPassword) {

        forgotPassword.addEventListener(
            "click",
            (event) => {

                event.preventDefault();


                if (loginGeneralError) {

                    loginGeneralError.textContent =
                        "Password reset will be available soon.";

                }

            }
        );

    }

});