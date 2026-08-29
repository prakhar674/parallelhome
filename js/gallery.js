/* =========================================================
   PARALLEL — GALLERY
   File: public/js/gallery.js

   Features:
   - Load saved memories
   - Canvas artwork support
   - Snap support
   - Search
   - Filters
   - Sorting
   - Load more
   - Preview modal
   - Download
   - Delete confirmation
   - Gallery stats
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
    ====================================================== */

    const memoryGrid =
        document.getElementById("memoryGrid");

    const galleryEmpty =
        document.getElementById("galleryEmpty");

    const gallerySearch =
        document.getElementById("gallerySearch");

    const gallerySort =
        document.getElementById("gallerySort");

    const filterButtons =
        document.querySelectorAll(".filter-button");

    const totalItems =
        document.getElementById("totalItems");

    const snapItems =
        document.getElementById("snapItems");

    const canvasItems =
        document.getElementById("canvasItems");

    const loadMoreWrap =
        document.getElementById("loadMoreWrap");

    const loadMoreButton =
        document.getElementById("loadMoreButton");

    const backButton =
        document.getElementById("backButton");

    const previewModal =
        document.getElementById("previewModal");

    const previewBackdrop =
        document.getElementById("previewBackdrop");

    const previewClose =
        document.getElementById("previewClose");

    const previewVisual =
        document.getElementById("previewVisual");

    const previewType =
        document.getElementById("previewType");

    const previewTitle =
        document.getElementById("previewTitle");

    const previewDate =
        document.getElementById("previewDate");

    const previewDescription =
        document.getElementById("previewDescription");

    const previewDownload =
        document.getElementById("previewDownload");

    const previewDelete =
        document.getElementById("previewDelete");

    const deleteModal =
        document.getElementById("deleteModal");

    const deleteBackdrop =
        document.getElementById("deleteBackdrop");

    const cancelDelete =
        document.getElementById("cancelDelete");

    const confirmDelete =
        document.getElementById("confirmDelete");

    const galleryToast =
        document.getElementById("galleryToast");


    /* =====================================================
       STATE
    ====================================================== */

    let memories = [];

    let activeFilter = "all";

    let searchQuery = "";

    let sortMode = "newest";

    let visibleLimit = 12;

    let selectedMemoryId = null;

    let pendingDeleteId = null;

    let toastTimer = null;


    /* =====================================================
       STORAGE KEYS
    ====================================================== */

    const GALLERY_STORAGE_KEY =
        "parallelGalleryMemories";

    const CANVAS_PREFIX =
        "parallelCanvas_";


    /* =====================================================
       INITIALIZE
    ====================================================== */

    function initializeGallery() {

        loadMemories();

        importCanvasMemories();

        renderGallery();

        setupEvents();
    }


    /* =====================================================
       LOAD GALLERY MEMORIES
    ====================================================== */

    function loadMemories() {

        try {

            const saved =
                localStorage.getItem(
                    GALLERY_STORAGE_KEY
                );

            if (!saved) {

                memories = [];

                return;
            }

            const parsed =
                JSON.parse(saved);

            memories =
                Array.isArray(parsed)
                    ? parsed
                    : [];

        } catch (error) {

            console.error(
                "Could not load gallery:",
                error
            );

            memories = [];
        }
    }


    /* =====================================================
       SAVE GALLERY MEMORIES
    ====================================================== */

    function saveMemories() {

        try {

            localStorage.setItem(
                GALLERY_STORAGE_KEY,
                JSON.stringify(memories)
            );

        } catch (error) {

            console.error(
                "Could not save gallery:",
                error
            );

            showToast(
                "Could not save changes"
            );
        }
    }


    /* =====================================================
       IMPORT CANVAS ARTWORKS
    ====================================================== */

    function importCanvasMemories() {

        try {

            const existingCanvasIds =
                new Set(
                    memories
                        .filter(
                            memory =>
                                memory.type === "canvas"
                        )
                        .map(
                            memory =>
                                memory.sourceKey
                        )
                );

            Object.keys(localStorage).forEach(
                (key) => {

                    if (
                        !key.startsWith(
                            CANVAS_PREFIX
                        )
                    ) {
                        return;
                    }

                    if (
                        existingCanvasIds.has(
                            key
                        )
                    ) {
                        return;
                    }

                    const raw =
                        localStorage.getItem(
                            key
                        );

                    if (!raw) {
                        return;
                    }

                    const canvasData =
                        JSON.parse(raw);

                    if (
                        !canvasData.strokes ||
                        !Array.isArray(
                            canvasData.strokes
                        ) ||
                        canvasData.strokes.length === 0
                    ) {
                        return;
                    }

                    const roomCode =
                        key.replace(
                            CANVAS_PREFIX,
                            ""
                        );

                    const memory = {

                        id:
                            createId(),

                        type:
                            "canvas",

                        title:
                            roomCode === "PERSONAL"
                                ? "Personal canvas"
                                : `Canvas — ${roomCode}`,

                        description:
                            "A shared sketch from Parallel.",

                        room:
                            roomCode,

                        sourceKey:
                            key,

                        strokes:
                            canvasData.strokes,

                        createdAt:
                            canvasData.updatedAt ||
                            new Date().toISOString()
                    };

                    memories.push(
                        memory
                    );
                }
            );

            saveMemories();

        } catch (error) {

            console.error(
                "Canvas import failed:",
                error
            );
        }
    }


    /* =====================================================
       CREATE ID
    ====================================================== */

    function createId() {

        return (
            "memory_" +
            Date.now().toString(36) +
            "_" +
            Math.random()
                .toString(36)
                .slice(2, 8)
        );
    }


    /* =====================================================
       GET FILTERED MEMORIES
    ====================================================== */

    function getFilteredMemories() {

        let result =
            [...memories];

        if (
            activeFilter !== "all"
        ) {

            result =
                result.filter(
                    memory =>
                        memory.type ===
                        activeFilter
                );
        }

        if (searchQuery) {

            const query =
                searchQuery
                    .toLowerCase()
                    .trim();

            result =
                result.filter(
                    memory => {

                        const searchable =
                            [
                                memory.title,
                                memory.description,
                                memory.room,
                                memory.type
                            ]
                                .join(" ")
                                .toLowerCase();

                        return searchable.includes(
                            query
                        );
                    }
                );
        }

        sortMemories(
            result
        );

        return result;
    }


    /* =====================================================
       SORT MEMORIES
    ====================================================== */

    function sortMemories(list) {

        list.sort(
            (a, b) => {

                if (
                    sortMode === "oldest"
                ) {

                    return (
                        new Date(a.createdAt) -
                        new Date(b.createdAt)
                    );
                }

                if (
                    sortMode === "name"
                ) {

                    return (
                        a.title || ""
                    ).localeCompare(
                        b.title || ""
                    );
                }

                return (
                    new Date(b.createdAt) -
                    new Date(a.createdAt)
                );
            }
        );
    }


    /* =====================================================
       RENDER GALLERY
    ====================================================== */

    function renderGallery() {

        if (!memoryGrid) {
            return;
        }

        const filtered =
            getFilteredMemories();

        const visibleMemories =
            filtered.slice(
                0,
                visibleLimit
            );

        memoryGrid.innerHTML = "";

        visibleMemories.forEach(
            (memory) => {

                const card =
                    createMemoryCard(
                        memory
                    );

                memoryGrid.appendChild(
                    card
                );
            }
        );

        updateEmptyState(
            filtered.length
        );

        updateLoadMore(
            filtered.length
        );

        updateStats();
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


        /* -----------------------------
           Visual
        ----------------------------- */

        const visual =
            document.createElement("div");

        visual.className =
            "memory-visual";


        if (
            memory.type === "canvas"
        ) {

            const canvasPreview =
                document.createElement("div");

            canvasPreview.className =
                "canvas-preview";

            const previewImage =
                createCanvasImage(
                    memory.strokes
                );

            if (previewImage) {

                canvasPreview.appendChild(
                    previewImage
                );
            }

            visual.appendChild(
                canvasPreview
            );

        } else {

            const image =
                document.createElement("img");

            image.src =
                memory.image ||
                memory.data ||
                "";

            image.alt =
                memory.title ||
                "Saved snap";

            visual.appendChild(
                image
            );
        }


        /* -----------------------------
           Badge
        ----------------------------- */

        const badge =
            document.createElement("span");

        badge.className =
            "memory-type";

        badge.textContent =
            memory.type === "canvas"
                ? "CANVAS"
                : "SNAP";

        visual.appendChild(
            badge
        );


        /* -----------------------------
           Content
        ----------------------------- */

        const content =
            document.createElement("div");

        content.className =
            "memory-content";


        const meta =
            document.createElement("div");

        meta.className =
            "memory-meta";


        const date =
            document.createElement("span");

        date.className =
            "memory-date";

        date.textContent =
            formatDate(
                memory.createdAt
            );


        const room =
            document.createElement("span");

        room.className =
            "memory-room";

        room.textContent =
            memory.room ||
            "PERSONAL";


        meta.append(
            date,
            room
        );


        const title =
            document.createElement("h2");

        title.className =
            "memory-title";

        title.textContent =
            memory.title ||
            "Untitled memory";


        const description =
            document.createElement("p");

        description.className =
            "memory-description";

        description.textContent =
            memory.description ||
            "A little moment saved in Parallel.";


        content.append(
            meta,
            title,
            description
        );


        /* -----------------------------
           Delete button
        ----------------------------- */

        const deleteButton =
            document.createElement("button");

        deleteButton.className =
            "memory-delete";

        deleteButton.type =
            "button";

        deleteButton.textContent =
            "×";

        deleteButton.setAttribute(
            "aria-label",
            "Delete memory"
        );


        deleteButton.addEventListener(
            "click",
            (event) => {

                event.stopPropagation();

                openDeleteModal(
                    memory.id
                );
            }
        );


        card.addEventListener(
            "click",
            () => {

                openPreview(
                    memory.id
                );
            }
        );


        card.append(
            visual,
            content,
            deleteButton
        );

        return card;
    }


    /* =====================================================
       CREATE CANVAS PREVIEW IMAGE
    ====================================================== */

    function createCanvasImage(strokes) {

        if (
            !Array.isArray(strokes) ||
            strokes.length === 0
        ) {
            return null;
        }

        const previewCanvas =
            document.createElement("canvas");

        previewCanvas.width =
            600;

        previewCanvas.height =
            420;

        const context =
            previewCanvas.getContext("2d");

        context.fillStyle =
            "#fffdf9";

        context.fillRect(
            0,
            0,
            previewCanvas.width,
            previewCanvas.height
        );

        drawStrokesToCanvas(
            context,
            strokes,
            previewCanvas.width,
            previewCanvas.height
        );

        const image =
            document.createElement("img");

        image.src =
            previewCanvas.toDataURL(
                "image/png"
            );

        image.alt =
            "Canvas artwork";

        return image;
    }


    /* =====================================================
       DRAW STROKES
    ====================================================== */

    function drawStrokesToCanvas(
        context,
        strokes,
        width,
        height
    ) {

        if (
            !Array.isArray(strokes)
        ) {
            return;
        }

        /*
         * Canvas strokes are stored in screen
         * coordinates. We find their drawing area
         * and scale them to the preview/export.
         */

        let minX = Infinity;
        let minY = Infinity;

        let maxX = -Infinity;
        let maxY = -Infinity;

        strokes.forEach(
            stroke => {

                stroke.points?.forEach(
                    point => {

                        minX =
                            Math.min(
                                minX,
                                point.x
                            );

                        minY =
                            Math.min(
                                minY,
                                point.y
                            );

                        maxX =
                            Math.max(
                                maxX,
                                point.x
                            );

                        maxY =
                            Math.max(
                                maxY,
                                point.y
                            );
                    }
                );
            }
        );

        if (
            !Number.isFinite(minX) ||
            !Number.isFinite(minY)
        ) {
            return;
        }

        const drawingWidth =
            Math.max(
                maxX - minX,
                1
            );

        const drawingHeight =
            Math.max(
                maxY - minY,
                1
            );

        const padding =
            40;

        const scale =
            Math.min(
                (width - padding * 2) /
                drawingWidth,

                (height - padding * 2) /
                drawingHeight
            );

        const offsetX =
            (
                width -
                drawingWidth * scale
            ) / 2 -
            minX * scale;

        const offsetY =
            (
                height -
                drawingHeight * scale
            ) / 2 -
            minY * scale;


        strokes.forEach(
            stroke => {

                if (
                    !stroke.points ||
                    stroke.points.length === 0
                ) {
                    return;
                }

                context.save();

                context.lineCap =
                    "round";

                context.lineJoin =
                    "round";

                context.lineWidth =
                    (stroke.size || 5) *
                    scale;

                if (
                    stroke.tool === "eraser"
                ) {

                    context.globalCompositeOperation =
                      "destination-out";

                    context.strokeStyle =
                        "#000000";

                } else {

                    context.globalCompositeOperation =
                        "source-over";

                    context.strokeStyle =
                        stroke.color ||
                        "#263238";
                }

                context.beginPath();

                const first =
                    stroke.points[0];

                context.moveTo(
                    first.x * scale +
                    offsetX,

                    first.y * scale +
                    offsetY
                );

                if (
                    stroke.points.length === 1
                ) {

                    context.lineTo(
                        first.x * scale +
                        offsetX +
                        0.1,

                        first.y * scale +
                        offsetY +
                        0.1
                    );

                } else {

                    for (
                        let i = 1;
                        i <
                        stroke.points.length;
                        i++
                    ) {

                        const point =
                            stroke.points[i];

                        context.lineTo(
                            point.x * scale +
                            offsetX,

                            point.y * scale +
                            offsetY
                        );
                    }
                }

                context.stroke();

                context.restore();
            }
        );

        context.globalCompositeOperation =
            "source-over";
    }


    /* =====================================================
       EMPTY STATE
    ====================================================== */

    function updateEmptyState(count) {

        if (!galleryEmpty) {
            return;
        }

        galleryEmpty.classList.toggle(
            "show",
            count === 0
        );

        memoryGrid.style.display =
            count === 0
                ? "none"
                : "grid";
    }


    /* =====================================================
       LOAD MORE
    ====================================================== */

    function updateLoadMore(total) {

        if (!loadMoreWrap) {
            return;
        }

        loadMoreWrap.classList.toggle(
            "hidden",
            total <= visibleLimit
        );
    }


    /* =====================================================
       STATS
    ====================================================== */

    function updateStats() {

        const total =
            memories.length;

        const snaps =
            memories.filter(
                memory =>
                    memory.type === "snap"
            ).length;

        const canvases =
            memories.filter(
                memory =>
                    memory.type === "canvas"
            ).length;

        if (totalItems) {
            totalItems.textContent =
                total;
        }

        if (snapItems) {
            snapItems.textContent =
                snaps;
        }

        if (canvasItems) {
            canvasItems.textContent =
                canvases;
        }
    }


    /* =====================================================
       OPEN PREVIEW
    ====================================================== */

    function openPreview(id) {

        const memory =
            memories.find(
                item =>
                    item.id === id
            );

        if (!memory) {
            return;
        }

        selectedMemoryId =
            memory.id;

        if (previewVisual) {

            previewVisual.innerHTML =
                "";

            if (
                memory.type === "canvas"
            ) {

                const image =
                    createCanvasImage(
                        memory.strokes
                    );

                if (image) {

                    previewVisual.appendChild(
                        image
                    );
                }

            } else {

                const image =
                    document.createElement("img");

                image.src =
                    memory.image ||
                    memory.data ||
                    "";

                image.alt =
                    memory.title ||
                    "Memory";

                previewVisual.appendChild(
                    image
                );
            }
        }

        if (previewType) {

            previewType.textContent =
                memory.type === "canvas"
                    ? "CANVAS"
                    : "SNAP";
        }

        if (previewTitle) {

            previewTitle.textContent =
                memory.title ||
                "Untitled memory";
        }

        if (previewDate) {

            previewDate.textContent =
                formatFullDate(
                    memory.createdAt
                );
        }

        if (previewDescription) {

            previewDescription.textContent =
                memory.description ||
                "A little moment saved in Parallel.";
        }

        previewModal?.classList.add(
            "active"
        );

        previewModal?.setAttribute(
            "aria-hidden",
            "false"
        );

        document.body.style.overflow =
            "hidden";
    }


    /* =====================================================
       CLOSE PREVIEW
    ====================================================== */

    function closePreview() {

        previewModal?.classList.remove(
            "active"
        );

        previewModal?.setAttribute(
            "aria-hidden",
            "true"
        );

        document.body.style.overflow =
            "";

        selectedMemoryId = null;
    }


    /* =====================================================
       DOWNLOAD MEMORY
    ====================================================== */

    function downloadMemory() {

        if (!selectedMemoryId) {
            return;
        }

        const memory =
            memories.find(
                item =>
                    item.id ===
                    selectedMemoryId
            );

        if (!memory) {
            return;
        }

        const link =
            document.createElement("a");

        const fileName =
            createFileName(
                memory.title
            );

        if (
            memory.type === "canvas"
        ) {

            const exportCanvas =
                document.createElement(
                    "canvas"
                );

            exportCanvas.width =
                1400;

            exportCanvas.height =
                1000;

            const context =
                exportCanvas.getContext(
                    "2d"
                );

            context.fillStyle =
                "#fffdf9";

            context.fillRect(
                0,
                0,
                exportCanvas.width,
                exportCanvas.height
            );

            drawStrokesToCanvas(
                context,
                memory.strokes,
                exportCanvas.width,
                exportCanvas.height
            );

            link.href =
                exportCanvas.toDataURL(
                    "image/png"
                );

            link.download =
                `${fileName}.png`;

        } else {

            link.href =
                memory.image ||
                memory.data ||
                "";

            link.download =
                `${fileName}.png`;
        }

        document.body.appendChild(
            link
        );

        link.click();

        link.remove();

        showToast(
            "Memory downloaded ✦"
        );
    }


    /* =====================================================
       DELETE
    ====================================================== */

    function openDeleteModal(id) {

        pendingDeleteId =
            id;

        deleteModal?.classList.add(
            "active"
        );

        deleteModal?.setAttribute(
            "aria-hidden",
            "false"
        );
    }


    function closeDeleteModal() {

        deleteModal?.classList.remove(
            "active"
        );

        deleteModal?.setAttribute(
            "aria-hidden",
            "true"
        );

        pendingDeleteId = null;
    }


    function deleteMemory() {

        if (!pendingDeleteId) {
            return;
        }

        memories =
            memories.filter(
                memory =>
                    memory.id !==
                    pendingDeleteId
            );

        saveMemories();

        closeDeleteModal();

        closePreview();

        renderGallery();

        showToast(
            "Memory removed"
        );
    }


    /* =====================================================
       DATE
    ====================================================== */

    function formatDate(value) {

        if (!value) {
            return "Recently";
        }

        const date =
            new Date(value);

        if (
            Number.isNaN(
                date.getTime()
            )
        ) {
            return "Recently";
        }

        return date.toLocaleDateString(
            undefined,
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    }


    function formatFullDate(value) {

        if (!value) {
            return "Recently saved";
        }

        const date =
            new Date(value);

        if (
            Number.isNaN(
                date.getTime()
            )
        ) {
            return "Recently saved";
        }

        return date.toLocaleString(
            undefined,
            {
                day: "numeric",
                month: "long",
                year: "numeric",

                hour: "2-digit",
                minute: "2-digit"
            }
        );
    }


    /* =====================================================
       FILE NAME
    ====================================================== */

    function createFileName(title) {

        return (
            title ||
            "parallel-memory"
        )
            .toLowerCase()
            .trim()
            .replace(
                /[^a-z0-9]+/g,
                "-"
            )
            .replace(
                /^-+|-+$/g,
                ""
            )
            .slice(
                0,
                60
            ) ||
            "parallel-memory";
    }


    /* =====================================================
       TOAST
    ====================================================== */

    function showToast(message) {

        if (!galleryToast) {
            return;
        }

        galleryToast.textContent =
            message;

        galleryToast.classList.add(
            "show"
        );

        clearTimeout(
            toastTimer
        );

        toastTimer =
            setTimeout(
                () => {

                    galleryToast.classList.remove(
                        "show"
                    );

                },
                2200
            );
    }


    /* =====================================================
       EVENTS
    ====================================================== */

    function setupEvents() {


        /* -----------------------------
           Filters
        ----------------------------- */

        filterButtons.forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        activeFilter =
                            button.dataset.filter ||
                            "all";

                        visibleLimit =
                            12;

                        filterButtons.forEach(
                            item => {

                                item.classList.remove(
                                    "active"
                                );
                            }
                        );

                        button.classList.add(
                            "active"
                        );

                        renderGallery();
                    }
                );
            }
        );


        /* -----------------------------
           Search
        ----------------------------- */

        gallerySearch?.addEventListener(
            "input",
            event => {

                searchQuery =
                    event.target.value;

                visibleLimit =
                    12;

                renderGallery();
            }
        );


        /* -----------------------------
           Sort
        ----------------------------- */

        gallerySort?.addEventListener(
            "change",
            event => {

                sortMode =
                    event.target.value;

                renderGallery();
            }
        );


        /* -----------------------------
           Load more
        ----------------------------- */

        loadMoreButton?.addEventListener(
            "click",
            () => {

                visibleLimit += 12;

                renderGallery();
            }
        );


        /* -----------------------------
           Preview close
        ----------------------------- */

        previewClose?.addEventListener(
            "click",
            closePreview
        );

        previewBackdrop?.addEventListener(
            "click",
            closePreview
        );


        /* -----------------------------
           Preview download
        ----------------------------- */

        previewDownload?.addEventListener(
            "click",
            downloadMemory
        );


        /* -----------------------------
           Preview delete
        ----------------------------- */

        previewDelete?.addEventListener(
            "click",
            () => {

                if (
                    selectedMemoryId
                ) {

                    openDeleteModal(
                        selectedMemoryId
                    );
                }
            }
        );


        /* -----------------------------
           Delete modal
        ----------------------------- */

        cancelDelete?.addEventListener(
            "click",
            closeDeleteModal
        );

        deleteBackdrop?.addEventListener(
            "click",
            closeDeleteModal
        );

        confirmDelete?.addEventListener(
            "click",
            deleteMemory
        );


        /* -----------------------------
           Back button
        ----------------------------- */

        backButton?.addEventListener(
            "click",
            () => {

                const params =
                    new URLSearchParams(
                        window.location.search
                    );

                const room =
                    params.get("room");

                window.location.href =
                    room
                        ? `home.html?room=${encodeURIComponent(
                            room
                        )}`
                        : "home.html";
            }
        );


        /* -----------------------------
           Keyboard
        ----------------------------- */

        document.addEventListener(
            "keydown",
            event => {

                if (
                    event.key === "Escape"
                ) {

                    if (
                        deleteModal?.classList.contains(
                            "active"
                        )
                    ) {

                        closeDeleteModal();

                        return;
                    }

                    if (
                        previewModal?.classList.contains(
                            "active"
                        )
                    ) {

                        closePreview();
                    }
                }
            }
        );
    }


    /* =====================================================
       START
    ====================================================== */

    initializeGallery();

});