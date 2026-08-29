/* =========================================================
   PARALLEL — PROFILE SETUP
   File: public/js/profile.js

   Handles:
   - User data loading
   - Avatar selection
   - Avatar preview
   - Bio character counter
   - Display name validation
   - Profile setup validation
   - API request
   - Loading state
   - Error handling
   - Successful dashboard redirect
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
    ===================================================== */

    const profileSetupForm =
        document.getElementById("profileSetupForm");

    const displayNameInput =
        document.getElementById("displayName");

    const bioInput =
        document.getElementById("bio");

    const bioCount =
        document.getElementById("bioCount");

    const selectedAvatarInput =
        document.getElementById("selectedAvatar");

    const avatarPreview =
        document.getElementById("avatarPreview");

    const avatarOptions =
        document.querySelectorAll(".avatar-option");

    const displayNameError =
        document.getElementById("displayNameError");

    const profileSubmitButton =
        document.getElementById("profileSubmitButton");


    /* =====================================================
       LOAD EXISTING USER DATA
    ===================================================== */

    let currentUser = null;


    try {

        const storedUser =
            localStorage.getItem("parallelUser");


        if (storedUser) {

            currentUser =
                JSON.parse(storedUser);

        }

    } catch (error) {

        console.error(
            "Unable to load user data:",
            error
        );

    }


    /*
       Pre-fill display name with the name
       entered during signup.
    */

    if (
        currentUser &&
        currentUser.name &&
        displayNameInput &&
        !displayNameInput.value
    ) {

        displayNameInput.value =
            currentUser.name;

    }


    /* =====================================================
       HELPER FUNCTIONS
    ===================================================== */

    function showError(message) {

        if (displayNameInput) {

            const field =
                displayNameInput.closest(
                    ".profile-field"
                );

            if (field) {

                field.classList.add(
                    "has-error"
                );

            }

        }


        if (displayNameError) {

            displayNameError.textContent =
                message;

        }

    }


    function clearError() {

        if (displayNameInput) {

            const field =
                displayNameInput.closest(
                    ".profile-field"
                );

            if (field) {

                field.classList.remove(
                    "has-error"
                );

            }

        }


        if (displayNameError) {

            displayNameError.textContent =
                "";

        }

    }


    function updateBioCounter() {

        if (
            !bioInput ||
            !bioCount
        ) {

            return;

        }


        const length =
            bioInput.value.length;


        bioCount.textContent =
            `${length} / 120`;

    }


    function setLoading(isLoading) {

        if (!profileSubmitButton) {

            return;

        }


        const buttonText =
            profileSubmitButton.querySelector(
                ".button-text"
            );

        const buttonArrow =
            profileSubmitButton.querySelector(
                ".button-arrow"
            );


        profileSubmitButton.disabled =
            isLoading;


        if (isLoading) {

            if (buttonText) {

                buttonText.textContent =
                    "Saving your profile...";

            }


            if (buttonArrow) {

                buttonArrow.textContent =
                    "•••";

            }

        } else {

            if (buttonText) {

                buttonText.textContent =
                    "Continue to Parallel";

            }


            if (buttonArrow) {

                buttonArrow.textContent =
                    "→";

            }

        }

    }


    function getSelectedAvatar() {

        if (
            selectedAvatarInput &&
            selectedAvatarInput.value
        ) {

            return selectedAvatarInput.value;

        }


        return "✦";

    }


    /* =====================================================
       AVATAR SELECTION
    ===================================================== */

    avatarOptions.forEach((option) => {

        option.addEventListener(
            "click",
            () => {

                const avatar =
                    option.dataset.avatar;


                if (!avatar) {

                    return;

                }


                /*
                   Remove active state
                   from all avatars.
                */

                avatarOptions.forEach(
                    (item) => {

                        item.classList.remove(
                            "active"
                        );

                    }
                );


                /*
                   Activate selected avatar.
                */

                option.classList.add(
                    "active"
                );


                /*
                   Update preview.
                */

                if (avatarPreview) {

                    avatarPreview.textContent =
                        avatar;

                }


                /*
                   Update hidden form value.
                */

                if (selectedAvatarInput) {

                    selectedAvatarInput.value =
                        avatar;

                }

            }
        );

    });


    /* =====================================================
       BIO CHARACTER COUNTER
    ===================================================== */

    updateBioCounter();


    if (bioInput) {

        bioInput.addEventListener(
            "input",
            updateBioCounter
        );

    }


    /* =====================================================
       DISPLAY NAME CLEANUP
    ===================================================== */

    if (displayNameInput) {

        displayNameInput.addEventListener(
            "input",
            () => {

                /*
                   Remove excessive spaces.
                */

                displayNameInput.value =
                    displayNameInput.value
                        .replace(
                            /\s+/g,
                            " "
                        )
                        .trimStart();


                /*
                   Clear error when valid.
                */

                if (
                    displayNameInput.value
                        .trim()
                        .length >= 2
                ) {

                    clearError();

                }

            }
        );

    }


    /* =====================================================
       PROFILE FORM SUBMISSION
    ===================================================== */

    if (profileSetupForm) {

        profileSetupForm.addEventListener(
            "submit",
            async (event) => {

                event.preventDefault();


                clearError();


                /* -----------------------------------------
                   GET VALUES
                ----------------------------------------- */

                const displayName =
                    displayNameInput
                        ? displayNameInput.value
                            .trim()
                        : "";


                const bio =
                    bioInput
                        ? bioInput.value
                            .trim()
                        : "";


                const avatar =
                    getSelectedAvatar();


                /* -----------------------------------------
                   VALIDATION
                ----------------------------------------- */

                if (!displayName) {

                    showError(
                        "Please enter your display name."
                    );

                    return;

                }


                if (
                    displayName.length < 2
                ) {

                    showError(
                        "Display name must be at least 2 characters."
                    );

                    return;

                }


                if (
                    displayName.length > 30
                ) {

                    showError(
                        "Display name cannot exceed 30 characters."
                    );

                    return;

                }


                if (
                    bio.length > 120
                ) {

                    return;

                }


                /* -----------------------------------------
                   CREATE PROFILE DATA
                ----------------------------------------- */

                const profileData = {

                    displayName,

                    bio,

                    avatar

                };


                /* -----------------------------------------
                   SAVE PROFILE
                ----------------------------------------- */

                try {

                    setLoading(true);


                    /*
                       Send profile update to backend.
                       Backend will be created later.
                    */

                    const response =
                        await apiRequest(
                            "/api/auth/profile",
                            {

                                method: "PUT",

                                body:
                                    JSON.stringify(
                                        profileData
                                    )

                            }
                        );


                    if (
                        !response.success
                    ) {

                        throw new Error(
                            response.message ||
                            "Unable to save your profile."
                        );

                    }


                    /* -------------------------------------
                       UPDATE LOCAL USER DATA
                    ------------------------------------- */

                    const updatedUser = {

                        ...(currentUser || {}),

                        ...profileData,

                        profileComplete: true

                    };


                    localStorage.setItem(
                        "parallelUser",
                        JSON.stringify(
                            updatedUser
                        )
                    );


                    /*
                       Update current user reference.
                    */

                    currentUser =
                        updatedUser;


                    /* -------------------------------------
                       SUCCESS REDIRECT
                    ------------------------------------- */

                    window.location.href =
                        "dashboard.html";


                } catch (error) {

                    console.error(
                        "Profile setup error:",
                        error
                    );


                    showError(
                        error.message ||
                        "Something went wrong. Please try again."
                    );


                    setLoading(false);

                }

            }
        );

    }

});