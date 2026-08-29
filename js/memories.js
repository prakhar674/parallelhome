/* =========================================================
   PARALLEL — MEMORIES
   File: public/js/memories.js
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
    ====================================================== */

    const memoryGrid =
        document.getElementById("memoryGrid");

    const memoriesEmpty =
        document.getElementById("memoriesEmpty");

    const memoryCount =
        document.getElementById("memoryCount");

    const cinemaMemoryCount =
        document.getElementById("cinemaMemoryCount");

    const roomMemoryCount =
        document.getElementById("roomMemoryCount");

    const memoryTabs =
        document.querySelectorAll(".memory-tab");

    const downloadAllButton =
        document.getElementById("downloadAllButton");

    const clearMemoriesButton =
        document.getElementById("clearMemoriesButton");

    const profileButton =
        document.getElementById("profileButton");

    const memoryModal =
        document.getElementById("memoryModal");

    const memoryModalBackdrop =
        document.getElementById("memoryModalBackdrop");

    const closeMemoryModal =
        document.getElementById("closeMemoryModal");

    const modalMemoryImage =
        document.getElementById("modalMemoryImage");

    const modalMemoryType =
        document.getElementById("modalMemoryType");

    const modalMemoryTitle =
        document.getElementById("modalMemoryTitle");

    const modalMemoryDate =
        document.getElementById("modalMemoryDate");

    const downloadMemoryButton =
        document.getElementById("downloadMemoryButton");

    const deleteMemoryButton =
        document.getElementById("deleteMemoryButton");

    const clearModal =
        document.getElementById("clearModal");

    const clearModalBackdrop =
        document.getElementById("clearModalBackdrop");

    const cancelClearButton =
        document.getElementById("cancelClearButton");

    const confirmClearButton =
        document.getElementById("confirmClearButton");

    const moreButton =
        document.getElementById("moreButton");

    const moreMenu =
        document.getElementById("moreMenu");


    /* =====================================================
       STATE
    ====================================================== */

    let memories = [];

    let activeFilter = "all";

    let selectedMemoryId = null;

    let toastTimeout = null;


    /* =====================================================
       USER PROFILE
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
        "P";


    function getInitial(name) {

        if (!name) {
            return "P";
        }

        return name
            .trim()
            .charAt(0)
            .toUpperCase();

    }


    if (profileButton) {

        profileButton.textContent =
            getInitial(username);


        profileButton.addEventListener(
            "click",
            () => {

                window.location.href =
                    "profile.html";

            }
        );

    }


    /* =====================================================
       LOAD MEMORIES
    ====================================================== */

    function loadMemories() {

        try {

            const savedMemories =
                JSON.parse(
                    localStorage.getItem(
                        "parallelMemories"
                    ) || "[]"
                );


            if (Array.isArray(savedMemories)) {

                memories = savedMemories;

            } else {

                memories = [];

            }

        } catch (error) {

            console.error(
                "Could not load memories:",
                error
            );


            memories = [];

        }


        memories.sort(
            (a, b) =>
                new Date(b.createdAt) -
                new Date(a.createdAt)
        );


        renderMemories();

        updateStats();

    }


    /* =====================================================
       SAVE MEMORIES
    ====================================================== */

    function saveMemories() {

        try {

            localStorage.setItem(
                "parallelMemories",
                JSON.stringify(memories)
            );

        } catch (error) {

            console.error(
                "Could not save memories:",
                error
            );


            showToast(
                "Couldn't save changes."
            );

        }

    }


    /* =====================================================
       FILTER MEMORIES
    ====================================================== */

    function getFilteredMemories() {

        if (activeFilter === "all") {

            return memories;

        }


        return memories.filter(
            (memory) =>
                memory.type === activeFilter
        );

    }


    /* =====================================================
       RENDER MEMORIES
    ====================================================== */

    function renderMemories() {

        if (!memoryGrid) {
            return;
        }


        memoryGrid.innerHTML = "";


        const filteredMemories =
            getFilteredMemories();


        if (filteredMemories.length === 0) {

            if (memoriesEmpty) {

                memoryGrid.appendChild(
                    memoriesEmpty
                );

            } else {

                const empty =
                    createEmptyState();

                memoryGrid.appendChild(
                    empty
                );

            }


            return;

        }


        filteredMemories.forEach(
            (memory) => {

                const card =
                    createMemoryCard(memory);


                memoryGrid.appendChild(card);

            }
        );

    }


    /* =====================================================
       CREATE MEMORY CARD
    ====================================================== */

    function createMemoryCard(memory) {

        const card =
            document.createElement("article");


        card.className =
            "memory-card";


        card.dataset.id =
            memory.id;


        const image =
            document.createElement("img");


        image.className =
            "memory-image";

        image.src =
            memory.image;

        image.alt =
            memory.title ||
            "Parallel memory";


        image.loading =
            "lazy";


        const top =
            document.createElement("div");


        top.className =
            "memory-card-top";


        const badge =
            document.createElement("span");


        badge.className =
            "memory-type-badge";


        badge.textContent =
            getMemoryTypeLabel(
                memory.type
            );


        const deleteButton =
            document.createElement("button");


        deleteButton.type =
            "button";


        deleteButton.className =
            "memory-delete-button";


        deleteButton.textContent =
            "×";


        deleteButton.title =
            "Delete memory";


        top.appendChild(badge);

        top.appendChild(deleteButton);


        const overlay =
            document.createElement("div");


        overlay.className =
            "memory-card-overlay";


        const title =
            document.createElement("h3");


        title.className =
            "memory-card-title";


        title.textContent =
            memory.title ||
            "A Parallel memory";


        const date =
            document.createElement("p");


        date.className =
            "memory-card-date";


        date.textContent =
            formatMemoryDate(
                memory.createdAt
            );


        overlay.appendChild(title);

        overlay.appendChild(date);


        card.appendChild(image);

        card.appendChild(top);

        card.appendChild(overlay);


        card.addEventListener(
            "click",
            () => {

                openMemoryModal(
                    memory.id
                );

            }
        );


        deleteButton.addEventListener(
            "click",
            (event) => {

                event.stopPropagation();


                deleteMemory(
                    memory.id
                );

            }
        );


        return card;

    }


    /* =====================================================
       EMPTY STATE
    ====================================================== */

    function createEmptyState() {

        const empty =
            document.createElement("div");


        empty.className =
            "memories-empty";


        empty.innerHTML = `
            <div class="empty-memory-icon">
                ✦
            </div>

            <h3>
                Nothing here yet
            </h3>

            <p>
                Take a Snap in a room or during a cinema
                night and your memories will appear here.
            </p>

            <a
                href="home.html"
                class="go-home-button"
            >
                Go to Parallel
                <span>→</span>
            </a>
        `;


        return empty;

    }


    /* =====================================================
       MEMORY TYPE
    ====================================================== */

    function getMemoryTypeLabel(type) {

        if (type === "cinema") {

            return "CINEMA";

        }


        if (type === "room") {

            return "ROOM";

        }


        return "MEMORY";

    }


    /* =====================================================
       DATE FORMAT
    ====================================================== */

    function formatMemoryDate(dateString) {

        if (!dateString) {

            return "Just now";

        }


        const date =
            new Date(dateString);


        if (Number.isNaN(date.getTime())) {

            return "Unknown date";

        }


        return date.toLocaleString(
            [],
            {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    }


    /* =====================================================
       STATS
    ====================================================== */

    function updateStats() {

        const cinemaCount =
            memories.filter(
                (memory) =>
                    memory.type === "cinema"
            ).length;


        const roomCount =
            memories.filter(
                (memory) =>
                    memory.type === "room"
            ).length;


        if (memoryCount) {

            memoryCount.textContent =
                memories.length;

        }


        if (cinemaMemoryCount) {

            cinemaMemoryCount.textContent =
                cinemaCount;

        }


        if (roomMemoryCount) {

            roomMemoryCount.textContent =
                roomCount;

        }

    }


    /* =====================================================
       FILTER TABS
    ====================================================== */

    memoryTabs.forEach(
        (tab) => {

            tab.addEventListener(
                "click",
                () => {

                    activeFilter =
                        tab.dataset.filter ||
                        "all";


                    memoryTabs.forEach(
                        (item) => {

                            item.classList.remove(
                                "active"
                            );

                        }
                    );


                    tab.classList.add(
                        "active"
                    );


                    renderMemories();

                }
            );

        }
    );


    /* =====================================================
       OPEN MEMORY MODAL
    ====================================================== */

    function openMemoryModal(id) {

        const memory =
            memories.find(
                (item) =>
                    String(item.id) ===
                    String(id)
            );


        if (!memory) {

            showToast(
                "Memory not found."
            );

            return;

        }


        selectedMemoryId =
            memory.id;


        if (modalMemoryImage) {

            modalMemoryImage.src =
                memory.image;

            modalMemoryImage.alt =
                memory.title ||
                "Parallel memory";

        }


        if (modalMemoryType) {

            modalMemoryType.textContent =
                getMemoryTypeLabel(
                    memory.type
                );

        }


        if (modalMemoryTitle) {

            modalMemoryTitle.textContent =
                memory.title ||
                "A Parallel memory";

        }


        if (modalMemoryDate) {

            modalMemoryDate.textContent =
                formatMemoryDate(
                    memory.createdAt
                );

        }


        if (memoryModal) {

            memoryModal.classList.add(
                "active"
            );


            document.body.style.overflow =
                "hidden";

        }

    }


    /* =====================================================
       CLOSE MEMORY MODAL
    ====================================================== */

    function closeMemoryPreview() {

        if (memoryModal) {

            memoryModal.classList.remove(
                "active"
            );

        }


        document.body.style.overflow = "";


        selectedMemoryId = null;

    }


    if (closeMemoryModal) {

        closeMemoryModal.addEventListener(
            "click",
            closeMemoryPreview
        );

    }


    if (memoryModalBackdrop) {

        memoryModalBackdrop.addEventListener(
            "click",
            closeMemoryPreview
        );

    }


    /* =====================================================
       DOWNLOAD ONE MEMORY
    ====================================================== */

    function downloadMemory(id) {

        const memory =
            memories.find(
                (item) =>
                    String(item.id) ===
                    String(id)
            );


        if (!memory || !memory.image) {

            showToast(
                "Image is not available."
            );

            return;

        }


        const link =
            document.createElement("a");


        link.href =
            memory.image;


        const safeTitle =
            (
                memory.title ||
                "parallel-memory"
            )
                .replace(
                    /[^a-z0-9]/gi,
                    "-"
                )
                .toLowerCase();


        link.download =
            `${safeTitle}.jpg`;


        document.body.appendChild(
            link
        );


        link.click();


        link.remove();


        showToast(
            "Memory downloaded 📸"
        );

    }


    if (downloadMemoryButton) {

        downloadMemoryButton.addEventListener(
            "click",
            () => {

                if (
                    selectedMemoryId !== null
                ) {

                    downloadMemory(
                        selectedMemoryId
                    );

                }

            }
        );

    }


    /* =====================================================
       DOWNLOAD ALL
    ====================================================== */

    async function downloadAllMemories() {

        if (memories.length === 0) {

            showToast(
                "No memories to download yet."
            );

            return;

        }


        showToast(
            `Downloading ${memories.length} memories...`
        );


        for (
            let index = 0;
            index < memories.length;
            index++
        ) {

            const memory =
                memories[index];


            if (!memory.image) {
                continue;
            }


            const link =
                document.createElement("a");


            link.href =
                memory.image;


            const safeTitle =
                (
                    memory.title ||
                    `parallel-memory-${index + 1}`
                )
                    .replace(
                        /[^a-z0-9]/gi,
                        "-"
                    )
                    .toLowerCase();


            link.download =
                `${safeTitle}.jpg`;


            document.body.appendChild(
                link
            );


            link.click();


            link.remove();


            await wait(350);

        }


        showToast(
            "All memories downloaded ✨"
        );

    }


    function wait(milliseconds) {

        return new Promise(
            (resolve) => {

                setTimeout(
                    resolve,
                    milliseconds
                );

            }
        );

    }


    if (downloadAllButton) {

        downloadAllButton.addEventListener(
            "click",
            downloadAllMemories
        );

    }


    /* =====================================================
       DELETE ONE MEMORY
    ====================================================== */

    function deleteMemory(id) {

        const memory =
            memories.find(
                (item) =>
                    String(item.id) ===
                    String(id)
            );


        if (!memory) {
            return;
        }


        const confirmed =
            window.confirm(
                "Delete this memory?"
            );


        if (!confirmed) {
            return;
        }


        memories =
            memories.filter(
                (item) =>
                    String(item.id) !==
                    String(id)
            );


        saveMemories();

        renderMemories();

        updateStats();


        if (
            selectedMemoryId !== null &&
            String(selectedMemoryId) ===
            String(id)
        ) {

            closeMemoryPreview();

        }


        showToast(
            "Memory deleted."
        );

    }


    if (deleteMemoryButton) {

        deleteMemoryButton.addEventListener(
            "click",
            () => {

                if (
                    selectedMemoryId !== null
                ) {

                    deleteMemory(
                        selectedMemoryId
                    );

                }

            }
        );

    }


    /* =====================================================
       CLEAR ALL MODAL
    ====================================================== */

    function openClearModal() {

        if (memories.length === 0) {

            showToast(
                "There are no memories to clear."
            );

            return;

        }


        if (clearModal) {

            clearModal.classList.add(
                "active"
            );


            document.body.style.overflow =
                "hidden";

        }

    }


    function closeClearModal() {

        if (clearModal) {

            clearModal.classList.remove( "active"
            );

        }


        document.body.style.overflow = "";

    }


    if (clearMemoriesButton) {

        clearMemoriesButton.addEventListener(
            "click",
            openClearModal
        );

    }


    if (cancelClearButton) {

        cancelClearButton.addEventListener(
            "click",
            closeClearModal
        );

    }


    if (clearModalBackdrop) {

        clearModalBackdrop.addEventListener(
            "click",
            closeClearModal
        );

    }


    if (confirmClearButton) {

        confirmClearButton.addEventListener(
            "click",
            () => {

                memories = [];


                saveMemories();


                renderMemories();

                updateStats();


                closeClearModal();


                showToast(
                    "All memories cleared."
                );

            }
        );

    }


    /* =====================================================
       MORE MENU
    ====================================================== */

    if (
        moreButton &&
        moreMenu
    ) {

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
       ESCAPE KEY
    ====================================================== */

    document.addEventListener(
        "keydown",
        (event) => {

            if (event.key !== "Escape") {
                return;
            }


            closeMemoryPreview();

            closeClearModal();


            if (moreMenu) {

                moreMenu.classList.remove(
                    "active"
                );

            }

        }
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


            Object.assign(
                toast.style,
                {
                    position: "fixed",
                    left: "50%",
                    bottom: "28px",
                    zIndex: "1000",
                    padding: "12px 18px",
                    borderRadius: "999px",
                    background: "#263238",
                    color: "#ffffff",
                    fontSize: "12px",
                    fontWeight: "700",
                    opacity: "0",
                    pointerEvents: "none",
                    transform:
                        "translate(-50%, 20px)",
                    transition: "0.25s ease"
                }
            );


            document.body.appendChild(
                toast
            );

        }


        toast.textContent = text;


        clearTimeout(
            toastTimeout
        );


        requestAnimationFrame(
            () => {

                toast.style.opacity = "1";

                toast.style.transform =
                    "translate(-50%, 0)";

            }
        );


        toastTimeout =
            setTimeout(
                () => {

                    toast.style.opacity = "0";

                    toast.style.transform =
                        "translate(-50%, 20px)";

                },
                2500
            );

    }


    /* =====================================================
       START
    ====================================================== */

    loadMemories();

});