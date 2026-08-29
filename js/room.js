/* =========================================================
   PARALLEL — LIVE ROOM
   File: public/js/room.js
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
    ====================================================== */

    const localVideo =
        document.getElementById("localVideo");

    const remoteVideo =
        document.getElementById("remoteVideo");

    const localPlaceholder =
        document.getElementById("localPlaceholder");

    const remotePlaceholder =
        document.getElementById("remotePlaceholder");

    const localAvatar =
        document.getElementById("localAvatar");

    const localUserName =
        document.getElementById("localUserName");

    const remoteUserName =
        document.getElementById("remoteUserName");

    const roomCode =
        document.getElementById("roomCode");

    const connectionStatus =
        document.getElementById("connectionStatus");

    const micButton =
        document.getElementById("micButton");

    const cameraButton =
        document.getElementById("cameraButton");

    const snapButton =
        document.getElementById("snapButton");

    const windowButton =
        document.getElementById("windowButton");

    const fullscreenButton =
        document.getElementById("fullscreenButton");

    const roomWindow =
        document.getElementById("roomWindow");

    const closeWindowButton =
        document.getElementById("closeWindowButton");

    const openWindowButton =
        document.getElementById("openWindowButton");

    const chatForm =
        document.getElementById("chatForm");

    const chatInput =
        document.getElementById("chatInput");

    const chatMessages =
        document.getElementById("chatMessages");

    const roomNotes =
        document.getElementById("roomNotes");

    const windowTabs =
        document.querySelectorAll(".window-tab");

    const windowPanels =
        document.querySelectorAll(".window-panel");

    const inviteButton =
        document.getElementById("inviteButton");

    const inviteFriendButton =
        document.getElementById("inviteFriendButton");

    const inviteModal =
        document.getElementById("inviteModal");

    const inviteModalBackdrop =
        document.getElementById("inviteModalBackdrop");

    const closeInviteModal =
        document.getElementById("closeInviteModal");

    const inviteLink =
        document.getElementById("inviteLink");

    const copyInviteButton =
        document.getElementById("copyInviteButton");

    const leaveRoomButton =
        document.getElementById("leaveRoomButton");

    const leaveModal =
        document.getElementById("leaveModal");

    const leaveModalBackdrop =
        document.getElementById("leaveModalBackdrop");

    const cancelLeaveButton =
        document.getElementById("cancelLeaveButton");

    const confirmLeaveButton =
        document.getElementById("confirmLeaveButton");

    const snapFlash =
        document.getElementById("snapFlash");


    /* =====================================================
       STATE
    ====================================================== */

    let localStream = null;

    let microphoneEnabled = true;

    let cameraEnabled = true;

    let currentRoomCode = "";

    let roomNotesKey = "";

    let toastTimeout = null;


    /* =====================================================
       USER DATA
    ====================================================== */

    let storedUser = {};

    try {

        storedUser = JSON.parse(
            localStorage.getItem("parallelUser") || "{}"
        );

    } catch (error) {

        storedUser = {};

    }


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


    /* =====================================================
       ROOM CODE
    ====================================================== */

    function getRoomCode() {

        const params =
            new URLSearchParams(
                window.location.search
            );


        const urlRoom =
            params.get("room");


        if (urlRoom) {

            return urlRoom
                .trim()
                .toUpperCase();

        }


        const storedRoom =
            localStorage.getItem(
                "parallelRoomCode"
            );


        if (storedRoom) {

            return storedRoom
                .trim()
                .toUpperCase();

        }


        const characters =
            "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";


        let code = "P-";


        for (
            let index = 0;
            index < 6;
            index++
        ) {

            const randomIndex =
                Math.floor(
                    Math.random() *
                    characters.length
                );


            code +=
                characters[randomIndex];

        }


        localStorage.setItem(
            "parallelRoomCode",
            code
        );


        return code;

    }


    function setupRoom() {

        currentRoomCode =
            getRoomCode();


        roomNotesKey =
            `parallelRoomNotes_${currentRoomCode}`;


        if (roomCode) {

            roomCode.textContent =
                `ROOM ${currentRoomCode}`;

        }


        if (localUserName) {

            localUserName.textContent =
                username;

        }


        if (localAvatar) {

            localAvatar.textContent =
                getInitial(username);

        }


        if (remoteUserName) {

            remoteUserName.textContent =
                "Your friend";

        }


        loadRoomNotes();

        createInviteLink();

    }


    /* =====================================================
       CAMERA
    ====================================================== */

    async function startCamera() {

        if (
            !navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia
        ) {

            showToast(
                "Camera is not supported in this browser."
            );

            return;

        }


        try {

            localStream =
                await navigator.mediaDevices.getUserMedia(
                    {
                        video: true,
                        audio: true
                    }
                );


            if (localVideo) {

                localVideo.srcObject =
                    localStream;


                localVideo.play()
                    .catch(() => {});

            }


            if (localPlaceholder) {

                localPlaceholder.classList.add(
                    "hidden"
                );

            }


            showToast(
                "Camera is ready 📹"
            );

        } catch (error) {

            console.error(
                "Camera error:",
                error
            );


            if (localPlaceholder) {

                localPlaceholder.classList.remove(
                    "hidden"
                );


                const placeholderText =
                    localPlaceholder.querySelector("p");


                if (placeholderText) {

                    placeholderText.textContent =
                        "Camera permission is needed.";

                }

            }


            showToast(
                "Camera couldn't start."
            );

        }

    }


    /* =====================================================
       MICROPHONE TOGGLE
    ====================================================== */

    function toggleMicrophone() {

        if (!localStream) {

            showToast(
                "Start the camera first."
            );

            return;

        }


        const audioTracks =
            localStream.getAudioTracks();


        if (audioTracks.length === 0) {

            showToast(
                "No microphone found."
            );

            return;

        }


        microphoneEnabled =
            !microphoneEnabled;


        audioTracks.forEach(
            (track) => {

                track.enabled =
                    microphoneEnabled;

            }
        );


        if (micButton) {

            micButton.classList.toggle(
                "off",
                !microphoneEnabled
            );

        }


        const text =
            micButton?.querySelector(
                ".control-text"
            );


        if (text) {

            text.textContent =
                microphoneEnabled
                    ? "Mic"
                    : "Muted";

        }


        showToast(
            microphoneEnabled
                ? "Microphone on"
                : "Microphone muted"
        );

    }


    /* =====================================================
       CAMERA TOGGLE
    ====================================================== */

    function toggleCamera() {

        if (!localStream) {

            showToast(
                "Start the camera first."
            );

            return;

        }


        const videoTracks =
            localStream.getVideoTracks();


        if (videoTracks.length === 0) {

            showToast(
                "No camera found."
            );

            return;

        }


        cameraEnabled =
            !cameraEnabled;


        videoTracks.forEach(
            (track) => {

                track.enabled =
                    cameraEnabled;

            }
        );


        if (cameraButton) {

            cameraButton.classList.toggle(
                "off",
                !cameraEnabled
            );

        }


        if (localPlaceholder) {

            localPlaceholder.classList.toggle(
                "hidden",
                cameraEnabled
            );

        }


        const text =
            cameraButton?.querySelector(
                ".control-text"
            );


        if (text) {

            text.textContent =
                cameraEnabled
                    ? "Camera"
                    : "Camera off";

        }


        showToast(
            cameraEnabled
                ? "Camera on"
                : "Camera off"
        );

    }


    /* =====================================================
       LITTLE WINDOW
    ====================================================== */

    function closeRoomWindow() {

        if (roomWindow) {

            roomWindow.classList.add(
                "closed"
            );

        }


        if (openWindowButton) {

            openWindowButton.classList.add(
                "active"
            );

        }

    }


    function openRoomWindow() {

        if (roomWindow) {

            roomWindow.classList.remove(
                "closed"
            );

        }


        if (openWindowButton) {

            openWindowButton.classList.remove(
                "active"
            );

        }

    }


    /* =====================================================
       CHAT
    ====================================================== */

    function removeChatEmptyState() {

        const empty =
            chatMessages?.querySelector(
                ".chat-empty"
            );


        if (empty) {

            empty.remove();

        }

    }


    function getCurrentTime() {

        return new Date()
            .toLocaleTimeString(
                [],
                {
                    hour: "2-digit",
                    minute: "2-digit"
                }
            );

    }


    function addMessage(
        text,
        type = "you",
        time = getCurrentTime()
    ) {

        if (
            !chatMessages ||
            !text.trim()
        ) {
            return;
        }


        removeChatEmptyState();


        const message =
            document.createElement("div");


        message.className =
            `message ${type}`;


        const messageText =
            document.createElement("div");


        messageText.textContent =
            text;


        const messageTime =
            document.createElement("span");


        messageTime.className =
            "message-time";


        messageTime.textContent =
            time;


        message.appendChild(
            messageText
        );


        message.appendChild(
            messageTime
        );


        chatMessages.appendChild(
            message
        );


        chatMessages.scrollTop =
            chatMessages.scrollHeight;

    }


    function sendChatMessage(event) {

        event.preventDefault();


        const text =
            chatInput?.value
                .trim();


        if (!text) {
            return;
        }


        addMessage(
            text,
            "you"
        );


        chatInput.value = "";


        /*
         * Real friend messaging will be added
         * when Socket.IO backend is connected.
         */

    }


    /* =====================================================
       NOTES
    ====================================================== */

    function loadRoomNotes() {

        if (
            !roomNotes ||
            !roomNotesKey
        ) {
            return;
        }


        roomNotes.value =
            localStorage.getItem(
                roomNotesKey
            ) || "";

    }


    function saveRoomNotes() {

        if (
            !roomNotes ||
            !roomNotesKey
        ) {
            return;
        }


        localStorage.setItem(
            roomNotesKey,
            roomNotes.value
        );

    }


    /* =====================================================
       WINDOW TABS
    ====================================================== */

    function changeWindowTab(tabName) {

        windowTabs.forEach(
            (tab) => {

                tab.classList.toggle(
                    "active",
                    tab.dataset.tab ===
                    tabName
                );

            }
        );


        windowPanels.forEach(
            (panel) => {

                panel.classList.toggle(
                    "active",
                    panel.id ===
                    `${tabName}Panel`
                );

            }
        );

    }


    /* =====================================================
       INVITE LINK
    ====================================================== */

    function createInviteLink() {

        if (!inviteLink) {
            return;
        }


        const url =
            new URL(
                window.location.href
            );


        url.searchParams.set(
            "room",
            currentRoomCode
        );


        inviteLink.value =
            url.toString();

    }


    async function copyInvite() {

        if (
            !inviteLink ||
            !inviteLink.value
        ) {
            return;
        }


        try {

            await navigator.clipboard.writeText(
                inviteLink.value
            );


            showToast(
                "Invite copied ✨"
            );


            if (copyInviteButton) {

                copyInviteButton.textContent =
                    "Copied";


                setTimeout(
                    () => {

                        copyInviteButton.textContent =
                            "Copy";

                    },
                    1600
                );

            }

        } catch (error) {

            inviteLink.select();

            document.execCommand("copy");


            showToast(
                "Invite copied ✨"
            );

        }

    }


    function openInviteModal() {

        createInviteLink();


        if (inviteModal) {

            inviteModal.classList.add(
                "active"
            );


            document.body.style.overflow =
                "hidden";

        }

    }


    function closeInvite() {

        if (inviteModal) {

            inviteModal.classList.remove(
                "active"
            );

        }


        document.body.style.overflow = "";

    }


    /* =====================================================
       SNAP CAPTURE
    ====================================================== */

    function captureSnap() {

        if (
            !localVideo ||
            !localStream
        ) {

            showToast(
                "Camera is not ready yet."
            );

            return;

        }


        if (
            localVideo.videoWidth === 0 ||
            localVideo.videoHeight === 0
        ) {

            showToast(
                "Waiting for camera..."
            );

            return;

        }


        if (snapFlash) {

            snapFlash.classList.remove(
                "active"
            );


            requestAnimationFrame(
                () => {

                    snapFlash.classList.add(
                        "active"
                    );

                }
            );

        }


        const canvas =
            document.createElement("canvas");


        const context =
            canvas.getContext("2d");


        canvas.width =
            localVideo.videoWidth;


        canvas.height =
            localVideo.videoHeight;


        /*
         * Mirror the local preview so the saved
         * photo looks like what the user sees.
         */

        context.translate(
            canvas.width,
            0
        );


        context.scale(
            -1,
            1
        );


        context.drawImage(
            localVideo,
            0,
            0,
            canvas.width,
            canvas.height
        );


        const image =
            canvas.toDataURL(
                "image/jpeg",
                0.92
            );


        saveSnapToMemories(
            image
        );


        showToast(
            "Snap saved to Memories 📸"
        );

    }


    function saveSnapToMemories(image) {

        let memories = [];


        try {

            memories =
                JSON.parse(
                    localStorage.getItem(
                        "parallelMemories"
                    ) || "[]"
                );

        } catch (error) {

            memories = [];

        }


        if (!Array.isArray(memories)) {

            memories = [];

        }


        const memory = {

            id:
                `memory_${Date.now()}_${Math.random()
                    .toString(36)
                    .slice(2, 8)}`,

            image: image,

            title:
                `Room Snap — ${currentRoomCode}`,

            type: "room",

            roomCode:
                currentRoomCode,

            createdAt:
                new Date().toISOString()

        };


        memories.unshift(
            memory
        );


        /*
         * Keep localStorage from becoming too large.
         */

        if (memories.length > 30) {

            memories =
                memories.slice(
                    0,
                    30
                );

        }


        try {

            localStorage.setItem(
                "parallelMemories",
                JSON.stringify(
                    memories
                )
            );

        } catch (error) {

            console.error(
                "Could not save snap:",
                error
            );


            showToast(
                "Couldn't save this Snap."
            );

        }

    }


    /* =====================================================
       FULLSCREEN
    ====================================================== */
 async function
  toggleFullscreen() {

        try {

            if (!document.fullscreenElement) {

                await document.documentElement
                    .requestFullscreen();


                showToast(
                    "Fullscreen on"
                );

            } else {

                await document
                    .exitFullscreen();


                showToast(
                    "Fullscreen off"
                );

            }

        } catch (error) {

            showToast(
                "Fullscreen is unavailable."
            );

        }

    }


    /* =====================================================
       LEAVE ROOM
    ====================================================== */

    function openLeaveModal() {

        if (leaveModal) {

            leaveModal.classList.add(
                "active"
            );


            document.body.style.overflow =
                "hidden";

        }

    }


    function closeLeaveModal() {

        if (leaveModal) {

            leaveModal.classList.remove(
                "active"
            );

        }


        document.body.style.overflow = "";

    }


    function stopLocalMedia() {

        if (!localStream) {
            return;
        }


        localStream.getTracks()
            .forEach(
                (track) => {

                    track.stop();

                }
            );


        localStream = null;


        if (localVideo) {

            localVideo.srcObject =
                null;

        }

    }


    function leaveRoom() {

        stopLocalMedia();


        window.location.href =
            "home.html";

    }


    /* =====================================================
       TOAST
    ====================================================== */

    function showToast(text) {

        let toast =
            document.getElementById(
                "parallelRoomToast"
            );


        if (!toast) {

            toast =
                document.createElement("div");


            toast.id =
                "parallelRoomToast";


            Object.assign(
                toast.style,
                {
                    position: "fixed",
                    left: "50%",
                    bottom: "25px",
                    zIndex: "1000",

                    padding: "12px 18px",

                    borderRadius: "999px",

                    background:
                        "#263238",

                    color:
                        "#ffffff",

                    fontSize:
                        "11px",

                    fontWeight:
                        "700",

                    opacity:
                        "0",

                    pointerEvents:
                        "none",

                    transform:
                        "translate(-50%, 20px)",

                    transition:
                        "0.25s ease"
                }
            );


            document.body.appendChild(
                toast
            );

        }


        toast.textContent =
            text;


        clearTimeout(
            toastTimeout
        );


        requestAnimationFrame(
            () => {

                toast.style.opacity =
                    "1";


                toast.style.transform =
                    "translate(-50%, 0)";

            }
        );


        toastTimeout =
            setTimeout(
                () => {

                    toast.style.opacity =
                        "0";


                    toast.style.transform =
                        "translate(-50%, 20px)";

                },
                2500
            );

    }


    /* =====================================================
       EVENT LISTENERS
    ====================================================== */

    if (micButton) {

        micButton.addEventListener(
            "click",
            toggleMicrophone
        );

    }


    if (cameraButton) {

        cameraButton.addEventListener(
            "click",
            toggleCamera
        );

    }


    if (snapButton) {

        snapButton.addEventListener(
            "click",
            captureSnap
        );

    }


    if (windowButton) {

        windowButton.addEventListener(
            "click",
            openRoomWindow
        );

    }


    if (closeWindowButton) {

        closeWindowButton.addEventListener(
            "click",
            closeRoomWindow
        );

    }


    if (openWindowButton) {

        openWindowButton.addEventListener(
            "click",
            openRoomWindow
        );

    }


    if (fullscreenButton) {

        fullscreenButton.addEventListener(
            "click",
            toggleFullscreen
        );

    }


    if (chatForm) {

        chatForm.addEventListener(
            "submit",
            sendChatMessage
        );

    }


    if (roomNotes) {

        roomNotes.addEventListener(
            "input",
            saveRoomNotes
        );

    }


    windowTabs.forEach(
        (tab) => {

            tab.addEventListener(
                "click",
                () => {

                    changeWindowTab(
                        tab.dataset.tab
                    );

                }
            );

        }
    );


    if (inviteButton) {

        inviteButton.addEventListener(
            "click",
            openInviteModal
        );

    }


    if (inviteFriendButton) {

        inviteFriendButton.addEventListener(
            "click",
            copyInvite
        );

    }


    if (copyInviteButton) {

        copyInviteButton.addEventListener(
            "click",
            copyInvite
        );

    }


    if (closeInviteModal) {

        closeInviteModal.addEventListener(
            "click",
            closeInvite
        );

    }


    if (inviteModalBackdrop) {

        inviteModalBackdrop.addEventListener(
            "click",
            closeInvite
        );

    }


    if (leaveRoomButton) {

        leaveRoomButton.addEventListener(
            "click",
            openLeaveModal
        );

    }


    if (cancelLeaveButton) {

        cancelLeaveButton.addEventListener(
            "click",
            closeLeaveModal
        );

    }


    if (leaveModalBackdrop) {

        leaveModalBackdrop.addEventListener(
            "click",
            closeLeaveModal
        );

    }


    if (confirmLeaveButton) {

        confirmLeaveButton.addEventListener(
            "click",
            leaveRoom
        );

    }


    document.addEventListener(
        "keydown",
        (event) => {

            if (event.key === "Escape") {

                closeInvite();

                closeLeaveModal();

            }

        }
    );


    window.addEventListener(
        "beforeunload",
        stopLocalMedia
    );


    /* =====================================================
       START ROOM
    ====================================================== */

    setupRoom();

    startCamera();

});  