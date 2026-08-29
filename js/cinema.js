/* =========================================================
   PARALLEL — CINEMA
   File: public/js/cinema.js
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
    ====================================================== */

    const moviePlayer =
        document.getElementById("moviePlayer");

    const cinemaEmpty =
        document.getElementById("cinemaEmpty");

    const chooseMovieButton =
        document.getElementById("chooseMovieButton");

    const movieFileInput =
        document.getElementById("movieFileInput");

    const movieTitle =
        document.getElementById("movieTitle");

    const moviePlayButton =
        document.getElementById("moviePlayButton");

    const screenPlayButton =
        document.getElementById("screenPlayButton");

    const movieProgress =
        document.getElementById("movieProgress");

    const movieTime =
        document.getElementById("movieTime");

    const muteMovieButton =
        document.getElementById("muteMovieButton");

    const movieVolume =
        document.getElementById("movieVolume");

    const cinemaScreen =
        document.getElementById("cinemaScreen");

    const cinemaFullscreenButton =
        document.getElementById("cinemaFullscreenButton");

    const syncStatus =
        document.getElementById("syncStatus");

    const localCinemaVideo =
        document.getElementById("localCinemaVideo");

    const remoteCinemaVideo =
        document.getElementById("remoteCinemaVideo");

    const localCinemaPlaceholder =
        document.getElementById("localCinemaPlaceholder");

    const remoteCinemaPlaceholder =
        document.getElementById("remoteCinemaPlaceholder");

    const cinemaMicButton =
        document.getElementById("cinemaMicButton");

    const cinemaCameraButton =
        document.getElementById("cinemaCameraButton");

    const cinemaSnapButton =
        document.getElementById("cinemaSnapButton");

    const cinemaSnapFlash =
        document.getElementById("cinemaSnapFlash");

    const cinemaChatForm =
        document.getElementById("cinemaChatForm");

    const cinemaChatInput =
        document.getElementById("cinemaChatInput");

    const cinemaMessages =
        document.getElementById("cinemaMessages");

    const cinemaMoreButton =
        document.getElementById("cinemaMoreButton");

    const cinemaMoreMenu =
        document.getElementById("cinemaMoreMenu");

    const cinemaLeaveButton =
        document.getElementById("cinemaLeaveButton");

    const cinemaLeaveModal =
        document.getElementById("cinemaLeaveModal");

    const cinemaLeaveBackdrop =
        document.getElementById("cinemaLeaveBackdrop");

    const cancelCinemaLeave =
        document.getElementById("cancelCinemaLeave");

    const confirmCinemaLeave =
        document.getElementById("confirmCinemaLeave");

    const yourCinemaName =
        document.getElementById("yourCinemaName");

    const localCinemaAvatar =
        document.getElementById("localCinemaAvatar");

    const profileButton =
        document.getElementById("profileButton");


    /* =====================================================
       STATE
    ====================================================== */

    let localStream = null;

    let micEnabled = true;

    let cameraEnabled = true;

    let currentMovieURL = null;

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


    if (yourCinemaName) {

        yourCinemaName.textContent = username;

    }


    if (localCinemaAvatar) {

        localCinemaAvatar.textContent =
            getInitial(username);

    }


    if (profileButton) {

        profileButton.textContent =
            getInitial(username);

    }


    /* =====================================================
       START CAMERA + MICROPHONE
    ====================================================== */

    async function startCamera() {

        if (
            !navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia
        ) {

            showToast(
                "Camera is not supported on this device."
            );

            return;

        }


        try {

            localStream =
                await navigator.mediaDevices.getUserMedia({

                    video: true,

                    audio: true

                });


            if (localCinemaVideo) {

                localCinemaVideo.srcObject =
                    localStream;

                await localCinemaVideo.play();

            }


            if (localCinemaPlaceholder) {

                localCinemaPlaceholder.classList.add(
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


            showToast(
                "Camera permission is needed to go live."
            );

        }

    }


    startCamera();


    /* =====================================================
       MICROPHONE
    ====================================================== */

    function toggleMicrophone() {

        if (!localStream) {

            showToast(
                "Microphone is not available."
            );

            return;

        }


        micEnabled = !micEnabled;


        localStream
            .getAudioTracks()
            .forEach((track) => {

                track.enabled = micEnabled;

            });


        updateMicButton();

    }


    function updateMicButton() {

        if (!cinemaMicButton) {
            return;
        }


        const icon =
            cinemaMicButton.querySelector(
                ".control-icon"
            );

        const text =
            cinemaMicButton.querySelector(
                ".control-text"
            );


        if (micEnabled) {

            cinemaMicButton.classList.remove("off");

            if (icon) {
                icon.textContent = "🎙";
            }

            if (text) {
                text.textContent = "Mic";
            }

            cinemaMicButton.title =
                "Mute microphone";

        } else {

            cinemaMicButton.classList.add("off");

            if (icon) {
                icon.textContent = "🔇";
            }

            if (text) {
                text.textContent = "Muted";
            }

            cinemaMicButton.title =
                "Unmute microphone";

        }

    }


    if (cinemaMicButton) {

        cinemaMicButton.addEventListener(
            "click",
            toggleMicrophone
        );

    }


    /* =====================================================
       CAMERA
    ====================================================== */

    function toggleCamera() {

        if (!localStream) {

            showToast(
                "Camera is not available."
            );

            return;

        }


        cameraEnabled = !cameraEnabled;


        localStream
            .getVideoTracks()
            .forEach((track) => {

                track.enabled = cameraEnabled;

            });


        if (localCinemaPlaceholder) {

            localCinemaPlaceholder.classList.toggle(
                "hidden",
                cameraEnabled
            );

        }


        updateCameraButton();

    }


    function updateCameraButton() {

        if (!cinemaCameraButton) {
            return;
        }


        const icon =
            cinemaCameraButton.querySelector(
                ".control-icon"
            );

        const text =
            cinemaCameraButton.querySelector(
                ".control-text"
            );


        if (cameraEnabled) {

            cinemaCameraButton.classList.remove("off");

            if (icon) {
                icon.textContent = "📹";
            }

            if (text) {
                text.textContent = "Camera";
            }

            cinemaCameraButton.title =
                "Turn camera off";

        } else {

            cinemaCameraButton.classList.add("off");

            if (icon) {
                icon.textContent = "🚫";
            }

            if (text) {
                text.textContent = "Camera off";
            }

            cinemaCameraButton.title =
                "Turn camera on";

        }

    }


    if (cinemaCameraButton) {

        cinemaCameraButton.addEventListener(
            "click",
            toggleCamera
        );

    }


    /* =====================================================
       MOVIE FILE PICKER
    ====================================================== */

    function openMoviePicker() {

        if (!movieFileInput) {
            return;
        }

        movieFileInput.click();

    }


    if (chooseMovieButton) {

        chooseMovieButton.addEventListener(
            "click",
            openMoviePicker
        );

    }


    if (movieFileInput) {

        movieFileInput.addEventListener(
            "change",
            () => {

                const file =
                    movieFileInput.files[0];


                if (!file) {
                    return;
                }


                loadMovie(file);

            }
        );

    }


    /* =====================================================
       LOAD MOVIE
    ====================================================== */

    function loadMovie(file) {

        if (
            !file.type.startsWith("video/")
        ) {

            showToast(
                "Please choose a video file."
            );

            return;

        }


        if (currentMovieURL) {

            URL.revokeObjectURL(
                currentMovieURL
            );

        }


        currentMovieURL =
            URL.createObjectURL(file);


        moviePlayer.src =
            currentMovieURL;


        moviePlayer.load();


        if (movieTitle) {

            movieTitle.textContent =
                file.name
                    .replace(
                        /\.[^/.]+$/,
                        ""
                    );

        }


        if (cinemaEmpty) {

            cinemaEmpty.classList.add(
                "hidden"
            );

        }


        if (screenPlayButton) {

            screenPlayButton.classList.remove(
                "hidden"
            );

        }


        if (syncStatus) {

            syncStatus.classList.add(
                "active"
            );

            syncStatus.innerHTML = `
                <span class="sync-dot"></span>
                Video ready
            `;

        }


        showToast(
            "Movie ready 🎬"
        );

    }


    /* =====================================================
       PLAY / PAUSE
    ====================================================== */

    async function toggleMovie() {

        if (
            !moviePlayer ||
            !moviePlayer.src
        ) {

            showToast(
                "Choose a video first 🎬"
            );

            return;

        }


        try {

            if (moviePlayer.paused) {

                await moviePlayer.play();

            } else {

                moviePlayer.pause();

            }

        } catch (error) {

            console.error(
                "Movie playback error:",
                error
            );


            showToast(
                "Couldn't play this video."
            );

        }

    }


    function updatePlayButtons() {

        if (!moviePlayer) {
            return;
        }


        const isPlaying =
            !moviePlayer.paused &&
            !moviePlayer.ended;


        if (moviePlayButton) {

            moviePlayButton.textContent =
                isPlaying ? "❚❚" : "▶";

            moviePlayButton.title =
                isPlaying
                    ? "Pause"
                    : "Play";

        }


        if (screenPlayButton) {

            if (isPlaying) {

                screenPlayButton.classList.add(
                    "hidden"
                );

            } else {

                screenPlayButton.classList.remove(
                    "hidden"
                );

            }

        }

    }


    if (moviePlayButton) {

        moviePlayButton.addEventListener(
            "click",
            toggleMovie
        );

    }


    if (screenPlayButton) {

        screenPlayButton.addEventListener(
            "click",
            toggleMovie
        );

    }


    moviePlayer.addEventListener(
        "play",
        updatePlayButtons
    );


    moviePlayer.addEventListener(
        "pause",
        updatePlayButtons
    );


    moviePlayer.addEventListener(
        "ended",
        () => {

            updatePlayButtons();


            if (movieProgress) {

                movieProgress.value = 0;

            }

        }
    );


    /* =====================================================
       MOVIE PROGRESS
    ====================================================== */

    function formatTime(seconds) {

        if (
            !Number.isFinite(seconds) ||
            seconds < 0
        ) {

            return "00:00";

        }


        const minutes =
            Math.floor(seconds / 60);

        const remainingSeconds =
            Math.floor(seconds % 60);


        return (
            String(minutes).padStart(2, "0") +
            ":" +
            String(remainingSeconds).padStart(
                2,
                "0"
            )
        );

    }


    moviePlayer.addEventListener(
        "loadedmetadata",
        () => {

            if (movieTime) {

                movieTime.textContent =
                    "00:00 / " +
                    formatTime(
                        moviePlayer.duration
                    );

            }

        }
    );


    moviePlayer.addEventListener(
        "timeupdate",
        () => {

            if (
                !moviePlayer.duration ||
                !Number.isFinite(
                    moviePlayer.duration
                )
            ) {

                return;

            }


            const percentage =
                (
                    moviePlayer.currentTime /
                    moviePlayer.duration
                ) * 100;


            if (movieProgress) {

                movieProgress.value =
                    percentage;

            }


            if (movieTime) {

                movieTime.textContent =
                    formatTime(
                        moviePlayer.currentTime
                    ) +
                    " / " +
                    formatTime(
                        moviePlayer.duration
                    );

            }

        }
    );


    if (movieProgress) {

        movieProgress.addEventListener(
            "input",
            () => {

                if (
                    !moviePlayer.duration ||
                    !Number.isFinite(
                        moviePlayer.duration
                    )
                ) {

                    return;

                }


                moviePlayer.currentTime =
                    (
                        movieProgress.value / 100
                    ) *
                    moviePlayer.duration;

            }
        );

    }


    /* =====================================================
       MOVIE VOLUME
    ====================================================== */

    if (movieVolume) {

        movieVolume.addEventListener(
            "input",
            () => {

                moviePlayer.volume =
                    Number(
                        movieVolume.value
                    );


                if (moviePlayer.volume > 0) {

                    moviePlayer.muted = false;

                }


                updateMovieMuteButton();

            }
        );

    }


    function toggleMovieMute() {

        moviePlayer.muted =
            !moviePlayer.muted;


        updateMovieMuteButton();

    }


    function updateMovieMuteButton() {

        if (!muteMovieButton) {
            return;
        }


        const muted =
            moviePlayer.muted ||
            moviePlayer.volume === 0;


        muteMovieButton.textContent =
            muted ? "🔇" : "🔊";

    }


    if (muteMovieButton) {

        muteMovieButton.addEventListener(
            "click",
            toggleMovieMute
        );

    }


    /* =====================================================
       CINEMA FULLSCREEN
    ====================================================== */

    async function toggleCinemaFullscreen() {

        if (!cinemaScreen) {
            return;
        }


        try {

            if (
                document.fullscreenElement
            ) {

                await document.exitFullscreen();

            } else {

                await cinemaScreen.requestFullscreen();

            }

        } catch (error) {

            console.error(
                "Fullscreen error:",
                error
            );

        }

    }


    if (cinemaFullscreenButton) {

        cinemaFullscreenButton.addEventListener(
            "click",
            toggleCinemaFullscreen
        );

    }


    /* =====================================================
       CHAT
    ====================================================== */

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
        type = "you"
    ) {

        if (!cinemaMessages) {
            return;
        }


        const emptyMessage =
            cinemaMessages.querySelector(
                ".chat-empty"
            );


        if (emptyMessage) {

            emptyMessage.remove();

        }


        const message =
            document.createElement("div");


        message.className =
            `message ${type}`;


        const messageText =
            document.createElement("div");


        messageText.textContent =
            text;


        const time =
            document.createElement("span");


        time.className =
            "message-time";


        time.textContent =
            getCurrentTime();


        message.appendChild(
            messageText
        );

        message.appendChild(
            time
        );


        cinemaMessages.appendChild(
            message
        );


        cinemaMessages.scrollTop =
            cinemaMessages.scrollHeight;

    }


    if (cinemaChatForm) {

        cinemaChatForm.addEventListener(
            "submit",
            (event) => {

                event.preventDefault();


                const text =
                    cinemaChatInput.value.trim();


                if (!text) {
                    return;
                }


                addMessage(
                    text,
                    "you"
                );


                cinemaChatInput.value = "";
cinemaChatInput.focus();

            }
        );

    }


    /* =====================================================
       SNAP
       Captures the cinema screen + local camera.
       Friend camera will also work automatically once
       WebRTC remote stream is connected.
    ====================================================== */

    async function createCinemaSnap() {

        if (
            !localCinemaVideo ||
            !localCinemaVideo.videoWidth
        ) {

            showToast(
                "Turn your camera on first 📹"
            );

            return;

        }


        playSnapFlash();


        const movieImage =
            await captureFrame(
                moviePlayer
            );


        const localImage =
            await captureFrame(
                localCinemaVideo
            );


        const remoteImage =
            await captureFrame(
                remoteCinemaVideo
            );


        const canvas =
            document.createElement("canvas");


        const context =
            canvas.getContext("2d");


        const width = 1200;

        const height = 900;


        canvas.width = width;

        canvas.height = height;


        /* Background */

        context.fillStyle =
            "#eef1ed";

        context.fillRect(
            0,
            0,
            width,
            height
        );


        /* Movie area */

        if (movieImage) {

            const movieImg =
                await loadImage(
                    movieImage
                );


            drawCoverImage(
                context,
                movieImg,
                25,
                25,
                width - 50,
                560,
                false
            );

        } else {

            context.fillStyle =
                "#263238";

            context.fillRect(
                25,
                25,
                width - 50,
                560
            );


            context.fillStyle =
                "#ffffff";

            context.font =
                "bold 35px sans-serif";

            context.textAlign =
                "center";


            context.fillText(
                "PARALLEL CINEMA",
                width / 2,
                300
            );

        }


        /* Local camera */

        if (localImage) {

            const localImg =
                await loadImage(
                    localImage
                );


            drawCoverImage(
                context,
                localImg,
                25,
                610,
                560,
                240,
                true
            );

        }


        /* Remote camera */

        if (remoteImage) {

            const remoteImg =
                await loadImage(
                    remoteImage
                );


            drawCoverImage(
                context,
                remoteImg,
                615,
                610,
                560,
                240,
                false
            );

        } else {

            context.fillStyle =
                "#bfc9c4";

            context.fillRect(
                615,
                610,
                560,
                240
            );


            context.fillStyle =
                "#ffffff";

            context.font =
                "bold 25px sans-serif";


            context.fillText(
                "Waiting for your friend",
                895,
                735
            );

        }


        /* Bottom text */

        context.fillStyle =
            "#65736d";

        context.font =
            "bold 16px sans-serif";


        context.fillText(
            "PARALLEL • CINEMA NIGHT • " +
            new Date().toLocaleString(),
            width / 2,
            880
        );


        const image =
            canvas.toDataURL(
                "image/jpeg",
                0.92
            );


        saveCinemaMemory(image);


        showToast(
            "Cinema memory captured! 📸"
        );

    }


    function captureFrame(element) {

        return new Promise(
            (resolve) => {

                if (
                    !element ||
                    !element.videoWidth ||
                    !element.videoHeight
                ) {

                    resolve(null);

                    return;

                }


                try {

                    const canvas =
                        document.createElement(
                            "canvas"
                        );


                    canvas.width =
                        element.videoWidth;

                    canvas.height =
                        element.videoHeight;


                    const context =
                        canvas.getContext("2d");


                    context.drawImage(
                        element,
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );


                    resolve(
                        canvas.toDataURL(
                            "image/jpeg",
                            0.9
                        )
                    );

                } catch (error) {

                    console.error(
                        "Capture error:",
                        error
                    );


                    resolve(null);

                }

            }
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
                (
                    image.width -
                    sourceWidth
                ) / 2;

            sourceY = 0;

        } else {

            sourceWidth =
                image.width;

            sourceHeight =
                image.width / boxRatio;

            sourceX = 0;

            sourceY =
                (
                    image.height -
                    sourceHeight
                ) / 2;

        }


        context.save();


        if (mirror) {

            context.translate(
                x + width,
                y
            );

            context.scale(
                -1,
                1
            );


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


    function playSnapFlash() {

        if (!cinemaSnapFlash) {
            return;
        }


        cinemaSnapFlash.classList.remove(
            "active"
        );


        void cinemaSnapFlash.offsetWidth;


        cinemaSnapFlash.classList.add(
            "active"
        );


        setTimeout(() => {

            cinemaSnapFlash.classList.remove(
                "active"
            );

        }, 500);

    }


    /* =====================================================
       SAVE CINEMA MEMORY
    ====================================================== */

    function saveCinemaMemory(image) {

        let memories = [];


        try {

            memories = JSON.parse(
                localStorage.getItem(
                    "parallelMemories"
                ) || "[]"
            );

        } catch (error) {

            memories = [];

        }


        memories.unshift({

            id: Date.now(),

            image: image,

            createdAt:
                new Date().toISOString(),

            type: "cinema",

            title:
                movieTitle
                    ? movieTitle.textContent
                    : "Cinema night"

        });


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


    if (cinemaSnapButton) {

        cinemaSnapButton.addEventListener(
            "click",
            createCinemaSnap
        );

    }


    /* =====================================================
       MORE MENU
    ====================================================== */

    if (
        cinemaMoreButton &&
        cinemaMoreMenu
    ) {

        cinemaMoreButton.addEventListener(
            "click",
            (event) => {

                event.stopPropagation();


                cinemaMoreMenu.classList.toggle(
                    "active"
                );

            }
        );


        document.addEventListener(
            "click",
            (event) => {

                if (
                    !cinemaMoreMenu.contains(
                        event.target
                    ) &&
                    !cinemaMoreButton.contains(
                        event.target
                    )
                ) {

                    cinemaMoreMenu.classList.remove(
                        "active"
                    );

                }

            }
        );

    }


    /* =====================================================
       LEAVE CINEMA
    ====================================================== */

    function openLeaveModal() {

        if (cinemaLeaveModal) {

            cinemaLeaveModal.classList.add(
                "active"
            );

        }

    }


    function closeLeaveModal() {

        if (cinemaLeaveModal) {

            cinemaLeaveModal.classList.remove(
                "active"
            );

        }

    }


    if (cinemaLeaveButton) {

        cinemaLeaveButton.addEventListener(
            "click",
            openLeaveModal
        );

    }


    if (cancelCinemaLeave) {

        cancelCinemaLeave.addEventListener(
            "click",
            closeLeaveModal
        );

    }


    if (cinemaLeaveBackdrop) {

        cinemaLeaveBackdrop.addEventListener(
            "click",
            closeLeaveModal
        );

    }


    if (confirmCinemaLeave) {

        confirmCinemaLeave.addEventListener(
            "click",
            () => {

                stopLocalMedia();


                window.location.href =
                    "home.html";

            }
        );

    }


    /* =====================================================
       STOP MEDIA
    ====================================================== */

    function stopLocalMedia() {

        if (localStream) {

            localStream
                .getTracks()
                .forEach((track) => {

                    track.stop();

                });

        }


        if (currentMovieURL) {

            URL.revokeObjectURL(
                currentMovieURL
            );

        }

    }


    window.addEventListener(
        "beforeunload",
        stopLocalMedia
    );


    /* =====================================================
       TOAST
    ====================================================== */

    function showToast(text) {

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
                "28px";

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

            toast.style.pointerEvents =
                "none";

            toast.style.transform =
                "translate(-50%, 20px)";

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

            toast.style.opacity = "1";

            toast.style.transform =
                "translate(-50%, 0)";

        });


        toastTimeout =
            setTimeout(() => {

                toast.style.opacity = "0";

                toast.style.transform =
                    "translate(-50%, 20px)";

            }, 2500);

    }

});