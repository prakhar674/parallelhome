/* =========================================================
   PARALLEL — NOTES
   File: public/js/note.js
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
    ====================================================== */

    const roomCode =
        document.getElementById("roomCode");

    const saveStatus =
        document.getElementById("saveStatus");

    const backButton =
        document.getElementById("backButton");

    const newNoteButton =
        document.getElementById("newNoteButton");

    const mobileNewNoteButton =
        document.getElementById("mobileNewNoteButton");

    const searchNotes =
        document.getElementById("searchNotes");

    const notesList =
        document.getElementById("notesList");

    const notesCount =
        document.getElementById("notesCount");

    const noteTitle =
        document.getElementById("noteTitle");

    const noteContent =
        document.getElementById("noteContent");

    const wordCount =
        document.getElementById("wordCount");

    const lastEdited =
        document.getElementById("lastEdited");

    const createdDate =
        document.getElementById("createdDate");

    const updatedDate =
        document.getElementById("updatedDate");

    const pinNoteButton =
        document.getElementById("pinNoteButton");

    const deleteNoteButton =
        document.getElementById("deleteNoteButton");

    const quickNotes =
        document.querySelectorAll(".quick-note");

    const deleteModal =
        document.getElementById("deleteModal");

    const deleteModalBackdrop =
        document.getElementById(
            "deleteModalBackdrop"
        );

    const cancelDeleteButton =
        document.getElementById(
            "cancelDeleteButton"
        );

    const confirmDeleteButton =
        document.getElementById(
            "confirmDeleteButton"
        );


    /* =====================================================
       STATE
    ====================================================== */

    let currentRoomCode = "";

    let storageKey = "";

    let notes = [];

    let activeNoteId = null;

    let saveTimer = null;

    let searchQuery = "";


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


        return "PERSONAL";

    }


    function setupRoom() {

        currentRoomCode =
            getRoomCode();

        storageKey =
            `parallelNotes_${currentRoomCode}`;


        if (roomCode) {

            roomCode.textContent =
                currentRoomCode === "PERSONAL"
                    ? "PERSONAL NOTES"
                    : `ROOM ${currentRoomCode}`;

        }

    }


    /* =====================================================
       DATE HELPERS
    ====================================================== */

    function formatDate(dateValue) {

        if (!dateValue) {
            return "—";
        }

        const date =
            new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "—";
        }

        return date.toLocaleDateString(
            [],
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );

    }


    function formatTime(dateValue) {

        if (!dateValue) {
            return "Not edited yet";
        }

        const date =
            new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Not edited yet";
        }

        return `Edited ${date.toLocaleString(
            [],
            {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit"
            }
        )}`;

    }


    /* =====================================================
       NOTES STORAGE
    ====================================================== */

    function loadNotes() {

        try {

            const savedNotes =
                JSON.parse(
                    localStorage.getItem(
                        storageKey
                    ) || "[]"
                );


            notes =
                Array.isArray(savedNotes)
                    ? savedNotes
                    : [];

        } catch (error) {

            console.error(
                "Could not load notes:",
                error
            );

            notes = [];

        }


        /*
         * Create the first note automatically.
         */

        if (notes.length === 0) {

            createNote(
                false
            );

        } else {

            sortNotes();

            activeNoteId =
                notes[0].id;

        }


        renderNotes();

        loadActiveNote();

    }


    function saveNotes() {

        try {

            localStorage.setItem(
                storageKey,
                JSON.stringify(notes)
            );

            setSaveStatus(
                "Saved"
            );

        } catch (error) {

            console.error(
                "Could not save notes:",
                error
            );

            setSaveStatus(
                "Save failed"
            );

        }

    }


    function scheduleSave() {

        clearTimeout(
            saveTimer
        );


        setSaveStatus(
            "Saving..."
        );


        saveTimer =
            setTimeout(
                () => {

                    saveNotes();

                },
                500
            );

    }


    /* =====================================================
       NOTE HELPERS
    ====================================================== */

    function generateNoteId() {

        return (
            `note_${Date.now()}_` +
            Math.random()
                .toString(36)
                .slice(2, 8)
        );

    }


    function getActiveNote() {

        return notes.find(
            (note) =>
                note.id === activeNoteId
        );

    }


    function sortNotes() {

        notes.sort(
            (a, b) => {

                /*
                 * Pinned notes always appear first.
                 */

                if (
                    Boolean(b.pinned) !==
                    Boolean(a.pinned)
                ) {

                    return (
                        Number(b.pinned) -
                        Number(a.pinned)
                    );

                }


                return (
                    new Date(
                        b.updatedAt
                    ) -
                    new Date(
                        a.updatedAt
                    )
                );

            }
        );

    }


    function getPreview(content) {

        const cleanContent =
            (content || "")
                .replace(
                    /\s+/g,
                    " "
                )
                .trim();


        return cleanContent ||
            "No content yet";

    }


    function getWordCount(text) {

        const cleanText =
            (text || "")
                .trim();


        if (!cleanText) {
            return 0;
        }


        return cleanText
            .split(/\s+/)
            .filter(Boolean)
            .length;

    }


    /* =====================================================
       CREATE NOTE
    ====================================================== */

    function createNote(
        shouldSave = true,
        template = ""
    ) {

        const now =
            new Date().toISOString();


        const note = {

            id:
                generateNoteId(),

            title:
                "Untitled note",

            content:
                template,

            pinned:
                false,

            createdAt:
                now,

            updatedAt:
                now

        };


        notes.unshift(
            note
        );


        activeNoteId =
            note.id;


        if (shouldSave) {

            saveNotes();

        }


        renderNotes();

        loadActiveNote();

        setTimeout(
            () => {

                noteTitle?.focus();

                noteTitle?.select();

            },
            50
        );

    }


    /* =====================================================
       RENDER NOTES LIST
    ====================================================== */

    function renderNotes() {

        if (!notesList) {
            return;
        }


        sortNotes();


        notesList.innerHTML = "";


        const filteredNotes =
            notes.filter(
                (note) => {

                    const query =
                        searchQuery
                            .trim()
                            .toLowerCase();


                    if (!query) {
                        return true;
                    }


                    return (
                        note.title
                            .toLowerCase()
                            .includes(query) ||

                        note.content
                            .toLowerCase()
                            .includes(query)
                    );

                }
            );


        if (filteredNotes.length === 0) {

            const empty =
                document.createElement("div");


            empty.style.padding =
                "30px 10px";


            empty.style.textAlign =
                "center";


            empty.style.color =
                "#9aa6a1";


            empty.style.fontSize =
                "10px";


            empty.textContent =
                "No notes found";


            notesList.appendChild(
                empty
            );

        }


        filteredNotes.forEach(
            (note) => {

                const button =
                    document.createElement(
                        "button"
                    );


                button.type =
                    "button";


                button.className =
                    "note-item";


                if (
                    note.id ===
                    activeNoteId
                ) {

                    button.classList.add(
                        "active"
                    );

                }


                if (note.pinned) {

                    button.classList.add(
                        "pinned"
                    );

                }


                const title =
                    document.createElement(
                        "div"
                    );


                title.className =
                    "note-item-title";


                title.textContent =
                    note.title ||
                    "Untitled note";


                const preview =
                    document.createElement(
                        "div"
                    );


                preview.className =
                    "note-item-preview";


                preview.textContent =
                    getPreview(
                        note.content
                    );


                const date =
                    document.createElement(
                        "div"
                    );


                date.className =
                    "note-item-date";


                date.textContent =
                    formatDate(
                        note.updatedAt
                    );


                button.appendChild(
                    title
                );


                button.appendChild(
                    preview
                );


                button.appendChild(
                    date
                );


                button.addEventListener(
                    "click",
                    () => {

                        activeNoteId =
                            note.id;


                        renderNotes();

                        loadActiveNote();

                    }
                );


                notesList.appendChild(
                    button
                );

            }
        );


        updateNotesCount();

    }


    /* =====================================================
       NOTES COUNT
    ====================================================== */

    function updateNotesCount() {

        if (!notesCount) {
            return;
        }


        const count =
            notes.length;


        notesCount.textContent =
            `${count} ${
                count === 1
                    ? "note"
                    : "notes"
            }`;

    }


    /* =====================================================
       LOAD ACTIVE NOTE
    ====================================================== */

    function loadActiveNote() {

        const note =
            getActiveNote();


        if (!note) {

            noteTitle.value = "";

            noteContent.value = "";

            updateEditorDetails(
                null
            );

            return;

        }


        noteTitle.value =
            note.title || "";


        noteContent.value =
            note.content || "";


        pinNoteButton?.classList.toggle(
            "active",
            Boolean(note.pinned)
        );


        pinNoteButton.textContent =
            note.pinned
                ? "✦"
                : "♡";


        updateEditorDetails(
            note
        );


        updateWordCount();

    }


    /* =====================================================
       UPDATE EDITOR DETAILS
    ====================================================== */

    function updateEditorDetails(note) {

        if (!note) {

            if (createdDate) {
                createdDate.textContent = "—";
            }

            if (updatedDate) {
                updatedDate.textContent = "—";
            }

            if (lastEdited) {
                lastEdited.textContent =
                    "Not edited yet";
            }

            return;

        }


        if (createdDate) {

            createdDate.textContent =
                formatDate(
                    note.createdAt
                );

        }


        if (updatedDate) {

            updatedDate.textContent =
                formatDate(
                    note.updatedAt
                );

        }


        if (lastEdited) {

            lastEdited.textContent =
                formatTime(
                    note.updatedAt
                );

        }

    }


    /* =====================================================
       EDIT NOTE
    ====================================================== */

    function updateActiveNote() {

        const note =
            getActiveNote();


        if (!note) {
            return;
        }


        note.title =
            noteTitle.value.trim() ||
            "Untitled note";


        note.content =
            noteContent.value;


        note.updatedAt =
            new Date().toISOString();


        updateWordCount();

        updateEditorDetails(
            note
        );


        renderNotes();

        scheduleSave();

    }


    /* =====================================================
       WORD COUNT
    ====================================================== */

    function updateWordCount() {

        if (!wordCount) {
            return;
        }


        const count =
            getWordCount(
                noteContent?.value || ""
            );


        wordCount.textContent =
            `${count} ${
                count === 1
                    ? "word"
                    : "words"
            }`;

    }


    /* =====================================================
       PIN NOTE
    ====================================================== */

    function togglePin() {

        const note =
            getActiveNote();


        if (!note) {
            return;
        }


        note.pinned =
            !note.pinned;


        note.updatedAt =
            new Date().toISOString();


        saveNotes();

        renderNotes();

        loadActiveNote();

    }


    /* =====================================================
       SEARCH
    ====================================================== */

    function searchNotesList() {

        searchQuery =
            searchNotes.value;

        renderNotes();

    }


    /* =====================================================
       QUICK TEMPLATES
    ====================================================== */

    function useQuickTemplate(template) {

        const note =
            getActiveNote();


        if (!note) {

            createNote(
                true,
                template
            );

            return;

        }


        if (
            note.content.trim() &&
            !window.confirm(
                "Replace the current note with this template?"
            )
        ) {

            return;

        }


        note.content =
            template;


        if (
            !note.title ||
            note.title ===
            "Untitled note"
        ) {

            const firstLine =
                template
                    .split("\n")
                    [0]
                    .trim();


            note.title =
                firstLine ||
                "Untitled note";

        }


        note.updatedAt =
            new Date().toISOString();


        saveNotes();

        renderNotes();

        loadActiveNote();

        noteContent?.focus();

    }


    /* =====================================================
       DELETE NOTE
    ====================================================== */

    function openDeleteModal() {

        if (!getActiveNote()) {
            return;
        }


        deleteModal?.classList.add(
            "active"
        );


        document.body.style.overflow =
            "hidden";

    }


    function closeDeleteModal() {

        deleteModal?.classList.remove(
            "active"
        );


        document.body.style.overflow = "";

    }


    function deleteActiveNote() {

        const note =
            getActiveNote();


        if (!note) {

            closeDeleteModal();

            return;

        }


        notes =
            notes.filter(
                (item) =>
                    item.id !== note.id
            );


        /*
         * Always keep at least one editable note.
         */

        if (notes.length === 0) {

            createNote(
                false
            );

        } else {

            sortNotes();

            activeNoteId =
                notes[0].id;

        }


        saveNotes();

        closeDeleteModal();

        renderNotes();

        loadActiveNote();

    }


    /* =====================================================
       SAVE STATUS
    ====================================================== */

    function setSaveStatus(text) {

        if (saveStatus) {

            saveStatus.textContent =
                text;

        }

    }


    /* =====================================================
       BACK BUTTON
    ====================================================== */

    function goBack() {

        /*
         * If this page was opened from a room,
         * return to that same room.
         */

        if (
            currentRoomCode &&
            currentRoomCode !== "PERSONAL"
        ) {

            window.location.href =
                `room.html?room=${encodeURIComponent(
                    currentRoomCode
                )}`;

            return;

        }


        window.location.href =
            "home.html";

    }


    /* =====================================================
       EVENT LISTENERS
    ====================================================== */

    newNoteButton?.addEventListener(
        "click",
        () => createNote()
    );


    mobileNewNoteButton?.addEventListener(
        "click",
        () => createNote()
    );


    noteTitle?.addEventListener(
        "input",
        updateActiveNote
    );


    noteContent?.addEventListener(
        "input",
        updateActiveNote
    );


    searchNotes?.addEventListener(
        "input",
        searchNotesList
    );


    pinNoteButton?.addEventListener(
        "click",
        togglePin
    );


    deleteNoteButton?.addEventListener(
        "click",
        openDeleteModal
    );


    cancelDeleteButton?.addEventListener(
        "click",
        closeDeleteModal
    );


    deleteModalBackdrop?.addEventListener(
        "click",
        closeDeleteModal
    );


    confirmDeleteButton?.addEventListener(
        "click",
        deleteActiveNote
    );


    backButton?.addEventListener(
        "click",
        goBack
    );


    quickNotes.forEach(
        (button) => {

            button.addEventListener(
                "click",
                () => {

                    useQuickTemplate(
                        button.dataset.template || ""
                    );

                }
            );

        }
    );


    document.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key === "Escape" &&
                deleteModal?.classList.contains(
                    "active"
                )
            ) {

                closeDeleteModal();

            }

        }
    );


    /* =====================================================
       INITIALIZE
    ====================================================== */

    setupRoom();

    loadNotes();

});