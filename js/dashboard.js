/* =========================================================
   PARALLEL — DASHBOARD
   File: public/js/dashboard.js

   Handles:
   - User profile loading
   - Create Space modal
   - Join Space modal
   - Modal closing
   - Space name validation
   - Invite code formatting
   - API requests
   - Loading states
   - Local user data updates
   - Redirect to Parallel Home
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
    ===================================================== */

    const headerUserName =
        document.getElementById("headerUserName");

    const headerAvatar =
        document.getElementById("headerAvatar");


    const createSpaceButton =
        document.getElementById("createSpaceButton");

    const joinSpaceButton =
        document.getElementById("joinSpaceButton");


    const createSpaceModal =
        document.getElementById("createSpaceModal");

    const joinSpaceModal =
        document.getElementById("joinSpaceModal");


    const createSpaceForm =
        document.getElementById("createSpaceForm");

    const joinSpaceForm =
        document.getElementById("joinSpaceForm");


    const spaceNameInput =
        document.getElementById("spaceName");

    const spaceCodeInput =
        document.getElementById("spaceCode");


    const createSpaceError =
        document.getElementById("createSpaceError");

    const joinSpaceError =
        document.getElementById("joinSpaceError");


    const createSpaceSubmit =
        document.getElementById("createSpaceSubmit");

    const joinSpaceSubmit =
        document.getElementById("joinSpaceSubmit");


    const closeButtons =
        document.querySelectorAll("[data-close-modal]");


    /* =====================================================
       CURRENT USER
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
            "Unable to load Parallel user:",
            error
        );

    }


    /*
       If no user is found, return to login.
    */

    if (!currentUser) {

        window.location.href =
            "login.html";

        return;

    }


    /* =====================================================
       LOAD USER DATA
    ===================================================== */

    const userName =
        currentUser.displayName ||
        currentUser.name ||
        currentUser.username ||
        "Friend";


    const userAvatar =
        currentUser.avatar ||
        "✦";


    if (headerUserName) {

        headerUserName.textContent =
            userName;

    }


    if (headerAvatar) {

        headerAvatar.textContent =
            userAvatar;

    }


    /* =====================================================
       HEADER AVATAR
    ===================================================== */

    if (headerAvatar) {

        headerAvatar.addEventListener(
            "click",
            () => {

                window.location.href =
                    "profile-setup.html";

            }
        );

    }


    /* =====================================================
       MODAL FUNCTIONS
    ===================================================== */

    function openModal(modal) {

        if (!modal) {

            return;

        }


        modal.classList.add(
            "active"
        );


        modal.setAttribute(
            "aria-hidden",
            "false"
        );


        document.body.style.overflow =
            "hidden";


        /*
           Focus first input.
        */

        const input =
            modal.querySelector("input");


        if (input) {

            setTimeout(() => {

                input.focus();

            }, 100);

        }

    }


    function closeModal(modal) {

        if (!modal) {

            return;

        }


        modal.classList.remove(
            "active"
        );


        modal.setAttribute(
            "aria-hidden",
            "true"
        );


        document.body.style.overflow =
            "";


        /*
           Clear errors.
        */

        const error =
            modal.querySelector(
                ".modal-error"
            );


        if (error) {

            error.textContent = "";

        }

    }


    /* =====================================================
       OPEN MODALS
    ===================================================== */

    if (createSpaceButton) {

        createSpaceButton.addEventListener(
            "click",
            () => {

                openModal(
                    createSpaceModal
                );

            }
        );

    }


    if (joinSpaceButton) {

        joinSpaceButton.addEventListener(
            "click",
            () => {

                openModal(
                    joinSpaceModal
                );

            }
        );

    }


    /* =====================================================
       CLOSE MODALS
    ===================================================== */

    closeButtons.forEach((button) => {

        button.addEventListener(
            "click",
            () => {

                const type =
                    button.dataset.closeModal;


                if (type === "create") {

                    closeModal(
                        createSpaceModal
                    );

                }


                if (type === "join") {

                    closeModal(
                        joinSpaceModal
                    );

                }

            }
        );

    });


    /* =====================================================
       CLOSE WITH ESC KEY
    ===================================================== */

    document.addEventListener(
        "keydown",
        (event) => {

            if (event.key !== "Escape") {

                return;

            }


            if (
                createSpaceModal &&
                createSpaceModal.classList.contains(
                    "active"
                )
            ) {

                closeModal(
                    createSpaceModal
                );

            }


            if (
                joinSpaceModal &&
                joinSpaceModal.classList.contains(
                    "active"
                )
            ) {

                closeModal(
                    joinSpaceModal
                );

            }

        }
    );


    /* =====================================================
       SPACE NAME CLEANUP
    ===================================================== */

    if (spaceNameInput) {

        spaceNameInput.addEventListener(
            "input",
            () => {

                spaceNameInput.value =
                    spaceNameInput.value
                        .replace(/\s+/g, " ")
                        .trimStart();


                if (createSpaceError) {

                    createSpaceError.textContent =
                        "";

                }

            }
        );

    }


    /* =====================================================
       INVITE CODE FORMAT
    ===================================================== */

    if (spaceCodeInput) {

        spaceCodeInput.addEventListener(
            "input",
            () => {

                let value =
                    spaceCodeInput.value
                        .toUpperCase()
                        .replace(
                            /[^A-Z0-9]/g,
                            ""
                        );


                /*
                   Format:

                   PARXXXX
                   becomes
                   PAR-XXXX
                */

                if (
                    value.length > 3
                ) {

                    value =
                        value.slice(0, 3) +
                        "-" +
                        value.slice(3, 11);

                }


                spaceCodeInput.value =
                    value;


                if (joinSpaceError) {

                    joinSpaceError.textContent =
                        "";

                }

            }
        );

    }


    /* =====================================================
       BUTTON LOADING STATE
    ===================================================== */

    function setButtonLoading(
        button,
        isLoading,
        loadingText,
        normalText
    ) {

        if (!button) {

            return;

        }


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


        if (isLoading) {

            if (buttonText) {

                buttonText.textContent =
                    loadingText;

            }


            if (buttonArrow) {

                buttonArrow.textContent =
                    "•••";

            }

        } else {

            if (buttonText) {

                buttonText.textContent =
                    normalText;

            }


            if (buttonArrow) {

                buttonArrow.textContent =
                    "→";

            }

        }

    }


    /* =====================================================
       CREATE SPACE
    ===================================================== */

    if (createSpaceForm) {

        createSpaceForm.addEventListener(
            "submit",
            async (event) => {

                event.preventDefault();


                const spaceName =
                    spaceNameInput
                        ? spaceNameInput.value.trim()
                        : "";


                if (createSpaceError) {

                    createSpaceError.textContent =
                        "";

                }


                /* -------------------------------
                   VALIDATION
                ------------------------------- */

                if (!spaceName) {

                    if (createSpaceError) {

                        createSpaceError.textContent =
                            "Please give your space a name.";

                    }

                    return;

                }


                if (
                    spaceName.length < 2
                ) {

                    if (createSpaceError) {

                        createSpaceError.textContent =
                            "Space name must be at least 2 characters.";

                    }

                    return;

                }


                if (
                    spaceName.length > 40
                ) {

                    if (createSpaceError) {

                        createSpaceError.textContent =
                            "Space name cannot exceed 40 characters.";

                    }

                    return;

                }


                /* -------------------------------
                   CREATE REQUEST
                ------------------------------- */

                try {

                    setButtonLoading(
                        createSpaceSubmit,
                        true,
                        "Creating your space...",
                        "Create Parallel"
                    );


                    const response =
                        await apiRequest(
                            "/api/spaces/create",
                            {

                                method:
                                    "POST",

                                body:
                                    JSON.stringify(
                                        {
                                            spaceName
                                        }
                                    )

                            }
                        );


                    if (
                        !response.success
                    ) {

                        throw new Error(
                            response.message ||
                            "Unable to create your space."
                        );

                    }


                    /*
                       Expected backend response:

                       {
                           success: true,
                           space: {
                               id,
                               name,
                               code
                           }
                       }
                    */


                    const space =
                        response.space;


                    /*
                       Save active space locally.
                    */

                    localStorage.setItem(
                        "parallelSpace",
                        JSON.stringify(
                            space
                        )
                    );


                    /*
                       Update current user.
                    */

                    const updatedUser = {

                        ...currentUser,

                        spaceId:
                            space.id,

                        spaceCode:
                            space.code

                    };


                    currentUser =
                        updatedUser;


                    localStorage.setItem(
                        "parallelUser",
                        JSON.stringify(
                            updatedUser
                        )
                    );


                    /*
                       Directly enter Parallel Home.
                    */

                    window.location.href =
                        "home.html";


                } catch (error) {

                    console.error(
                        "Create space error:",
                        error
                    );


                    if (createSpaceError) {

                        createSpaceError.textContent =
                            error.message ||
                            "Something went wrong. Please try again.";

                    }


                    setButtonLoading(
                        createSpaceSubmit,
                        false,
                        "",
                        "Create Parallel"
                    );

                }

            }
        );

    }


    /* =====================================================
       JOIN SPACE
    ===================================================== */

    if (joinSpaceForm) {

        joinSpaceForm.addEventListener(
            "submit",
            async (event) => {

                event.preventDefault();


                const spaceCode =
                    spaceCodeInput
                        ? spaceCodeInput.value
                            .trim()
                            .toUpperCase()
                        : "";


                if (joinSpaceError) {

                    joinSpaceError.textContent =
                        "";

                }


                /* -------------------------------
                   VALIDATION
                ------------------------------- */

                if (!spaceCode) {

                    if (joinSpaceError) {

                        joinSpaceError.textContent =
                            "Please enter an invite code.";

                    }

                    return;

                }


                if (
                    !/^PAR-[A-Z0-9]{4,8}$/
                        .test(spaceCode)
                ) {

                    if (joinSpaceError) {

                        joinSpaceError.textContent =
                            "Enter a valid code, for example PAR-AB12.";

                    }

                    return;

                }


                /* -------------------------------
                   JOIN REQUEST
                ------------------------------- */

                try {

                    setButtonLoading(
                        joinSpaceSubmit,
                        true,
                        "Entering space...",
                        "Enter Space"
                    );


                    const response =
                        await apiRequest(
                            "/api/spaces/join",
                            {

                                method:
                                    "POST",

                                body:
                                    JSON.stringify(
                                        {
                                            spaceCode
                                        }
                                    )

                            }
                        );


                    if (
                        !response.success
                    ) {

                        throw new Error(
                            response.message ||
                            "Unable to join this space."
                        );

                    }


                    /*
                       Expected backend response:

                       {
                           success: true,
                           space: {
                               id,
                               name,
                               code
                           }
                       }
                    */


                    const space =
                        response.space;


                    /*
                       Save active space.
                    */

                    localStorage.setItem(
                        "parallelSpace",
                        JSON.stringify(
                            space
                        )
                    );


                    /*
                       Update current user.
                    */

                    const updatedUser = {

                        ...currentUser,

                        spaceId:
                            space.id,

                        spaceCode:
                            space.code

                    };


                    currentUser =
                        updatedUser;


                    localStorage.setItem(
                        "parallelUser",
                        JSON.stringify(
                            updatedUser
                        )
                    );


                    /*
                       Direct redirect.
                    */

                    window.location.href =
                        "home.html";


                } catch (error) {

                    console.error(
                        "Join space error:",
                        error
                    );


                    if (joinSpaceError) {

                        joinSpaceError.textContent =
                            error.message ||
                            "Unable to join this space.";

                    }


                    setButtonLoading(
                        joinSpaceSubmit,
                        false,
                        "",
                        "Enter Space"
                    );

                }

            }
        );

    }


    /* =====================================================
       AUTO REDIRECT IF SPACE ALREADY EXISTS
    ===================================================== */

    try {

        const storedSpace =
            localStorage.getItem(
                "parallelSpace"
            );


        if (storedSpace) {

            const parsedSpace =
      JSON.parse(storedSpace);


            if (
                parsedSpace &&
                parsedSpace.id
            ) {

                /*
                   User already belongs to a space.

                   They can directly return to home.
                */

                console.log(
                    "Active Parallel space:",
                    parsedSpace
                );

            }

        }

    } catch (error) {

        console.error(
            "Unable to load active space:",
            error
        );

    }

});