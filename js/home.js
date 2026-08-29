/* =========================================================
   PARALLEL — HOME
   File: public/js/home.js
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
    ====================================================== */

    const localVideo = document.getElementById("localVideo");
    const remoteVideo = document.getElementById("remoteVideo");

    const localPlaceholder =
        document.getElementById("localPlaceholder");

    const remotePlaceholder =
        document.getElementById("remotePlaceholder");

    const micButton =
        document.getElementById("micButton");

    const cameraButton =
        document.getElementById("cameraButton");

    const snapButton =
        document.getElementById("snapButton");

    const bigSnapButton =
        document.getElementById("bigSnapButton");

    const fullscreenButton =
        document.getElementById("fullscreenButton");

    const leaveButton =
        document.getElementById("leaveButton");

    const windowToggle =
        document.getElementById("windowToggle");

    const windowToggleInside =
        document.getElementById("windowToggleInside");

    const outsideWindow =
        document.getElementById("outsideWindow");

    const moreButton =
        document.getElementById("moreButton");

    const moreMenu =
        document.getElementById("moreMenu");

    const chatForm =
        document.getElementById("chatForm");

    const chatInput =
        document.getElementById("chatInput");

    const messages =
        document.getElementById("messages");

    const snapFlash =
        document.getElementById("snapFlash");

    const leaveModal =
        document.getElementById("leaveModal");

    const cancelLeave =
        document.getElementById("cancelLeave");

    const confirmLeave =
        document.getElementById("confirmLeave");

    const leaveBackdrop =
        document.getElementById("leaveBackdrop");

    const yourName =
        document.getElementById("yourName");

    const localAvatar =
        document.getElementById("localAvatar");

    const profileButton =
        document.getElementById("profileButton");


    /* =====================================================
       APP STATE
    ====================================================== */

    let localStream = null;

    let micEnabled = true;
    let cameraEnabled = true;

    let windowOpen = true;


    /* =====================================================
       USER DATA
    ====================================================== */

    const storedUser = JSON.parse(
        localStorage.getItem("parallelUser") || "{}"
    );

    const username =
        storedUser.username ||
        localStorage.getItem("username") ||
        "You";


    function getInitial(name) {

        if (!name) {
            return "P";
        }

        return name
            .trim()
            .charAt(0)
            .toUpperCase();

    }


    if (yourName) {
        yourName.textContent = username;
    }

    if (localAvatar) {
        localAvatar.textContent =
            getInitial(username);
    }

    if (profileButton) {
        profileButton.textContent =
            getInitial(username);
    }


    /* =====================================================
       START CAMERA
    ====================================================== */

    async function startCamera() {

        if (
            !navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia
        ) {

            console.error(
                "Camera API is not supported."
            );

            return;

        }

        try {

            localStream =
                await navigator.mediaDevices.getUserMedia({

                    video: true,

                    audio: true

                });


            if (localVideo) {

                localVideo.srcObject =
                    localStream;

                await localVideo.play();

            }


            if (localPlaceholder) {

                localPlaceholder.classList.add(
                    "hidden"
                );

            }


            updateMicButton();
            updateCameraButton();


        } catch (error) {

            console.error(
                "Unable to access camera:",
                error
            );


            cameraEnabled = false;

            updateCameraButton();

        }

    }


    startCamera();


    /* =====================================================
       MICROPHONE TOGGLE
    ====================================================== */

    function toggleMicrophone() {

        if (!localStream) {
            return;
        }

        const audioTracks =
            localStream.getAudioTracks();


        micEnabled = !micEnabled;


        audioTracks.forEach((track) => {

            track.enabled = micEnabled;

        });


        updateMicButton();

    }


    function updateMicButton() {

        if (!micButton) {
            return;
        }


        const icon =
            micButton.querySelector(".control-icon");

        const text =
            micButton.querySelector(".control-text");


        if (micEnabled) {

            micButton.classList.remove("off");

            if (icon) {
                icon.textContent = "🎙";
            }

            if (text) {
                text.textContent = "Mic";
            }

            micButton.title =
                "Mute microphone";

        } else {

            micButton.classList.add("off");

            if (icon) {
                icon.textContent = "🔇";
            }

            if (text) {
                text.textContent = "Muted";
            }

            micButton.title =
                "Unmute microphone";

        }

    }


    if (micButton) {

        micButton.addEventListener(
            "click",
            toggleMicrophone
        );

    }


    /* =====================================================
       CAMERA TOGGLE
    ====================================================== */

    function toggleCamera() {

        if (!localStream) {
            return;
        }


        const videoTracks =
            localStream.getVideoTracks();


        cameraEnabled = !cameraEnabled;


        videoTracks.forEach((track) => {

            track.enabled = cameraEnabled;

        });


        if (localPlaceholder) {

            localPlaceholder.classList.toggle(
                "hidden",
                cameraEnabled
            );

        }


        updateCameraButton();

    }


    function updateCameraButton() {

        if (!cameraButton) {
            return;
        }


        const icon =
            cameraButton.querySelector(".control-icon");

        const text =
            cameraButton.querySelector(".control-text");


        if (cameraEnabled) {

            cameraButton.classList.remove("off");

            if (icon) {
                icon.textContent = "📹";
            }

            if (text) {
                text.textContent = "Camera";
            }

            cameraButton.title =
                "Turn camera off";

        } else {

            cameraButton.classList.add("off");

            if (icon) {
                icon.textContent = "🚫";
            }

            if (text) {
                text.textContent = "Camera off";
            }

            cameraButton.title =
                "Turn camera on";

        }

    }


    if (cameraButton) {

        cameraButton.addEventListener(
            "click",
            toggleCamera
        );

    }


    /* =====================================================
       SNAP FLASH
    ====================================================== */

    function playSnapFlash() {

        if (!snapFlash) {
            return;
        }


        snapFlash.classList.remove("active");


        void snapFlash.offsetWidth;


        snapFlash.classList.add("active");


        setTimeout(() => {

            snapFlash.classList.remove("active");

        }, 500);

    }


    /* =====================================================
       CAPTURE VIDEO FRAME
    ====================================================== */

    function captureVideoFrame(videoElement) {

        return new Promise((resolve) => {

            if (
                !videoElement ||
                !videoElement.videoWidth ||
                !videoElement.videoHeight
            ) {

                resolve(null);

                return;

            }


            const canvas =
                document.createElement("canvas");


            canvas.width =
                videoElement.videoWidth;

            canvas.height =
                videoElement.videoHeight;


            const context =
                canvas.getContext("2d");


            if (!context) {

                resolve(null);

                return;

            }


            context.drawImage(
                videoElement,
                0,
                0,
                canvas.width,
                canvas.height
            );


            resolve(
                canvas.toDataURL(
                    "image/jpeg",
                    0.92
                )
            );

        });

    }


    /* =====================================================
       CREATE COMBINED SNAP
    ====================================================== */

    async function createSnap() {

        if (
            !localVideo ||
            !localVideo.videoWidth
        ) {

            showTemporaryMessage(
                "Turn your camera on first 📹"
            );

            return;

        }


        playSnapFlash();


        const localImage =
            await captureVideoFrame(
                localVideo
            );


        const remoteImage =
            await captureVideoFrame(
                remoteVideo
            );


        if (!localImage) {

            showTemporaryMessage(
                "Couldn't capture that moment."
            );

            return;

        }


        const canvas =
            document.createElement("canvas");

        const context =
            canvas.getContext("2d");


        const width = 1200;
        const height = 700;


        canvas.width = width;
        canvas.height = height;


        context.fillStyle = "#eef1ed";

        context.fillRect(
            0,
            0,
            width,
            height
        );


        const gap = 20;

        const cardWidth =
            (width - gap * 3) / 2;

        const cardHeight =
            height - gap * 2;


        /* Local image */

        const localImg =
            await loadImage(localImage);


        drawCoverImage(
            context,
            localImg,
            gap,
            gap,
            cardWidth,
            cardHeight,
            true
        );


        /* Remote image */

        if (remoteImage) {

            const remoteImg =
                await loadImage(remoteImage);


            drawCoverImage(
                context,
                remoteImg,
                gap * 2 + cardWidth,
                gap,
                cardWidth,
                cardHeight,
                false
            );

        } else {

            const x =
                gap * 2 + cardWidth;


            context.fillStyle = "#bfc9c4";

            context.fillRect(
                x,
                gap,
                cardWidth,
                cardHeight
            );


            context.fillStyle = "#ffffff";

            context.font =
                "bold 32px sans-serif";

            context.textAlign =
                "center";


            context.fillText(
                "Waiting for your friend",
                x + cardWidth / 2,
                height / 2
            );

        }


        /* Timestamp */

        context.fillStyle =
            "rgba(38, 50, 56, 0.65)";

        context.font =
            "bold 18px sans-serif";

        context.textAlign =
            "center";


        context.fillText(
            "PARALLEL • " +
            new Date().toLocaleString(),
            width / 2,
            height - 18
        );


        const memoryImage =
            canvas.toDataURL(
                "image/jpeg",
                0.92
            );


        saveMemory(memoryImage);


        showTemporaryMessage(
            "Memory snapped! 📸"
        );

    }


    function loadImage(source) {

        return new Promise(
            (resolve, reject) => {

                const image =
                    new Image();


                image.onload = () => {

                    resolve(image);

                };


                image.onerror = reject;


                image.src = source;

            }
        );

    }


    /* =====================================================
       DRAW IMAGE WITH COVER FIT
    ====================================================== */

    function drawCoverImage(
        context,
        image,
        x,
        y,
        width,
        height,
        mirror
    ) {

        const imageRatio =
            image.width / image.height;

        const boxRatio =
            width / height;


        let sourceWidth;
        let sourceHeight;
        let sourceX;
        let sourceY;


        if (imageRatio > boxRatio) {

            sourceHeight =
                image.height;

            sourceWidth =
                image.height * boxRatio;

            sourceX =
                (image.width - sourceWidth) / 2;

            sourceY = 0;

        } else {

            sourceWidth =
                image.width;

            sourceHeight =
                image.width / boxRatio;

            sourceX = 0;

            sourceY =
                (image.height - sourceHeight) / 2;

        }


        context.save();


        if (mirror) {

            context.translate(
                x + width,
                y
            );

            context.scale(-1, 1);

            context.drawImage(
                image,
                sourceX,
                sourceY,
                sourceWidth,
                sourceHeight,
                0,
                0,
                width,
                height
            );

        } else {

            context.drawImage(
                image,
                sourceX,
                sourceY,
                sourceWidth,
                sourceHeight,
                x,
                y,
                width,
                height
            );

        }


        context.restore();

    }


    /* =====================================================
       SAVE MEMORY LOCALLY
    ====================================================== */

    function saveMemory(image) {

        const memories =
            JSON.parse(
                localStorage.getItem(
                    "parallelMemories"
                ) || "[]"
            );


        memories.unshift({

            id:
                Date.now(),

            image:
                image,

            createdAt:
                new Date().toISOString(),

            type:
                "snap"

        });


        /*
           Keep only recent local memories.

           Real database storage will be connected
           later through the backend.
        */

        const limitedMemories =
            memories.slice(0, 20);


        try {

            localStorage.setItem(
                "parallelMemories",
                JSON.stringify(
                    limitedMemories
                )
            );

        } catch (error) {

            console.error(
                "Could not save memory:",
                error
            );

        }

    }


    if (snapButton) {

        snapButton.addEventListener(
            "click",
            createSnap
        );

    }


    if (bigSnapButton) {

        bigSnapButton.addEventListener(
            "click",
            createSnap
        );

    }


    /* =====================================================
       WINDOW OPEN / CLOSE
    ====================================================== */

    function toggleWindow() {

        if (!outsideWindow) {
            return;
        }


        windowOpen = !windowOpen;


        outsideWindow.classList.toggle(
            "closed",
            !windowOpen
        );


        if (windowToggleInside) {

            windowToggleInside.textContent =
                windowOpen
                    ? "Close"
                    : "Open";

        }

    }


    if (windowToggle) {

        windowToggle.addEventListener(
            "click",
            toggleWindow
        );

    }


    if (windowToggleInside) {

        windowToggleInside.addEventListener(
            "click",
            toggleWindow
        );

    }


    /* =====================================================
       CHAT
       Temporary local UI.
       Real-time Socket.IO chat will be connected later.
    ====================================================== */

    function getCurrentTime() {

        return new Date().toLocaleTimeString(
            [],
            {
                hour:
                    "2-digit",

                minute:
                    "2-digit"
            }
        );

    }


    function addMessage(
        text,
        type = "you"
    ) {

        if (!messages) {
            return;
        }


        const emptyMessage =
            messages.querySelector(
                ".chat-empty"
            );


        if (emptyMessage) {

            emptyMessage.remove();

        }


        const message =
            document.createElement("div");


        message.className =
            `message ${type}`;


        const content =
            document.createElement("div");


        content.textContent = text;


        const time =
            document.createElement("span");


        time.className =
            "message-time";


        time.textContent =
            getCurrentTime();


        message.appendChild(content);

        message.appendChild(time);


        messages.appendChild(message);


        messages.scrollTop =
            messages.scrollHeight;

    }


    if (chatForm) {

        chatForm.addEventListener(
            "submit",
            (event) => {

                event.preventDefault();


                const text =
                    chatInput.value.trim();


                if (!text) {
                    return;
                }


                addMessage(
                    text,
                    "you"
                );


                chatInput.value = "";

                chatInput.focus();

            }
        );

    }


    /* =====================================================
       FULLSCREEN
    ====================================================== */

    async function toggleFullscreen() {

        try {

            if (
                !document.fullscreenElement
            ) {

                await document.documentElement
                    .requestFullscreen();

            } else {

                await document
                    .exitFullscreen();

            }

        } catch (error) {

            console.error(
                "Fullscreen error:",
                error
            );

        }

    }


    if (fullscreenButton) {

        fullscreenButton.addEventListener(
            "click",
            toggleFullscreen
        );

    }


    /* =====================================================
       MORE MENU
    ====================================================== */

    if (moreButton && moreMenu) {

        moreButton.addEventListener(
            "click",
            (event) => {

                event.stopPropagation();

moreMenu.classList.toggle(
                    "active"
                );

            }
        );


        document.addEventListener(
            "click",
            (event) => {

                if (
                    !moreMenu.contains(
                        event.target
                    ) &&
                    !moreButton.contains(
                        event.target
                    )
                ) {

                    moreMenu.classList.remove(
                        "active"
                    );

                }

            }
        );

    }


    /* =====================================================
       LEAVE MODAL
    ====================================================== */

    function openLeaveModal() {

        if (!leaveModal) {
            return;
        }


        leaveModal.classList.add(
            "active"
        );

    }


    function closeLeaveModal() {

        if (!leaveModal) {
            return;
        }


        leaveModal.classList.remove(
            "active"
        );

    }


    if (leaveButton) {

        leaveButton.addEventListener(
            "click",
            openLeaveModal
        );

    }


    if (cancelLeave) {

        cancelLeave.addEventListener(
            "click",
            closeLeaveModal
        );

    }


    if (leaveBackdrop) {

        leaveBackdrop.addEventListener(
            "click",
            closeLeaveModal
        );

    }


    if (confirmLeave) {

        confirmLeave.addEventListener(
            "click",
            () => {

                stopLocalMedia();

                window.location.href =
                    "dashboard.html";

            }
        );

    }


    /* =====================================================
       STOP CAMERA / MIC
    ====================================================== */

    function stopLocalMedia() {

        if (!localStream) {
            return;
        }


        localStream.getTracks()
            .forEach((track) => {

                track.stop();

            });


        localStream = null;

    }


    window.addEventListener(
        "beforeunload",
        stopLocalMedia
    );


    /* =====================================================
       TEMPORARY MESSAGE
    ====================================================== */

    let toastTimeout = null;


    function showTemporaryMessage(text) {

        let toast =
            document.getElementById(
                "parallelToast"
            );


        if (!toast) {

            toast =
                document.createElement("div");


            toast.id =
                "parallelToast";


            toast.style.position =
                "fixed";

            toast.style.left =
                "50%";

            toast.style.bottom =
                "30px";

            toast.style.transform =
                "translateX(-50%) translateY(20px)";

            toast.style.zIndex =
                "1000";

            toast.style.padding =
                "12px 18px";

            toast.style.borderRadius =
                "999px";

            toast.style.background =
                "#263238";

            toast.style.color =
                "#ffffff";

            toast.style.fontSize =
                "12px";

            toast.style.fontWeight =
                "700";

            toast.style.opacity =
                "0";

            toast.style.transition =
                "0.25s ease";

            document.body.appendChild(
                toast
            );

        }


        toast.textContent = text;


        clearTimeout(
            toastTimeout
        );


        requestAnimationFrame(() => {

            toast.style.opacity =
                "1";

            toast.style.transform =
                "translateX(-50%) translateY(0)";

        });


        toastTimeout =
            setTimeout(() => {

                toast.style.opacity =
                    "0";

                toast.style.transform =
                    "translateX(-50%) translateY(20px)";

            }, 2500);

    }

});