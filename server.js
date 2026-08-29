const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app);

const io = new Server(server);


// Serve all website files
app.use(express.static(__dirname));


// Store rooms
const rooms = new Map();


// ================================
// CREATE ROOM
// ================================

function generateRoomCode() {

    const chars =
        "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    let code;

    do {

        code = "";

        for (let i = 0; i < 6; i++) {

            code +=
                chars[
                    Math.floor(
                        Math.random() *
                        chars.length
                    )
                ];

        }

    } while (rooms.has(code));

    return code;
}


// ================================
// SOCKET CONNECTION
// ================================

io.on("connection", socket => {

    console.log(
        "Connected:",
        socket.id
    );


    // ============================
    // CREATE ROOM
    // ============================

    socket.on("create-room", username => {

        const roomCode =
            generateRoomCode();


        rooms.set(roomCode, {

            host: socket.id,

            users: new Map()

        });


        socket.join(roomCode);


        rooms
            .get(roomCode)
            .users
            .set(socket.id, {

                id: socket.id,

                username:
                    username || "Guest"

            });


        socket.roomCode =
            roomCode;


        socket.emit(
            "room-created",
            roomCode
        );


        sendRoomUsers(roomCode);

    });


    // ============================
    // JOIN ROOM
    // ============================

    socket.on(
        "join-room",
        ({ roomCode, username }) => {

            roomCode =
                String(roomCode)
                    .trim()
                    .toUpperCase();


            const room =
                rooms.get(roomCode);


            if (!room) {

                socket.emit(
                    "room-error",
                    "Room not found."
                );

                return;

            }


            if (room.users.size >= 8) {

                socket.emit(
                    "room-error",
                    "This booth is full."
                );

                return;

            }


            socket.join(roomCode);


            room.users.set(
                socket.id,
                {

                    id: socket.id,

                    username:
                        username || "Guest"

                }
            );


            socket.roomCode =
                roomCode;


            socket.to(roomCode).emit(
                "system-message",
                `${username || "Guest"} joined the booth`
            );


            socket.emit(
                "room-joined",
                roomCode
            );


            sendRoomUsers(roomCode);

        }
    );


    // ============================
    // CHAT MESSAGE
    // ============================

    socket.on(
        "chat-message",
        message => {

            const roomCode =
                socket.roomCode;


            if (!roomCode) return;


            const room =
                rooms.get(roomCode);


            if (!room) return;


            const user =
                room.users.get(
                    socket.id
                );


            if (!user) return;


            io.to(roomCode).emit(
                "chat-message",
                {

                    username:
                        user.username,

                    message:
                        String(message)
                            .slice(0, 150)

                }
            );

        }
    );


    // ============================
    // TYPING
    // ============================

    socket.on(
        "typing",
        isTyping => {

            if (!socket.roomCode)
                return;


            socket.to(
                socket.roomCode
            ).emit(
                "typing",
                {

                    username:
                        getUsername(socket),

                    isTyping

                }
            );

        }
    );


    // ============================
    // PHOTO SESSION START
    // ============================

    socket.on(
        "start-photo-session",
        () => {

            if (!socket.roomCode)
                return;


            socket.to(
                socket.roomCode
            ).emit(
                "photo-session-started"
            );

        }
    );


    // ============================
    // PHOTO COUNTDOWN
    // ============================

    socket.on(
        "photo-countdown",
        data => {

            if (!socket.roomCode)
                return;


            socket.to(
                socket.roomCode
            ).emit(
                "photo-countdown",
                data
            );

        }
    );


    // ============================
    // PHOTO TAKEN
    // ============================

    socket.on(
        "photo-taken",
        data => {

            if (!socket.roomCode)
                return;


            socket.to(
                socket.roomCode
            ).emit(
                "photo-taken",
                data
            );

        }
    );


    // ============================
    // DISCONNECT
    // ============================

    socket.on(
        "disconnect",
        () => {

            const roomCode =
                socket.roomCode;


            if (!roomCode)
                return;


            const room =
                rooms.get(roomCode);


            if (!room)
                return;


            const user =
                room.users.get(
                    socket.id
                );


            room.users.delete(
                socket.id
            );


            if (user) {

                socket.to(roomCode).emit(
                    "system-message",
                    `${user.username} left the booth`
                );

            }


            if (
                room.users.size === 0
            ) {

                rooms.delete(
                    roomCode
                );

            }

            else {

                sendRoomUsers(
                    roomCode
                );

            }


            console.log(
                "Disconnected:",
                socket.id
            );

        }
    );

});


// ================================
// SEND ROOM USERS
// ================================

function sendRoomUsers(roomCode) {

    const room =
        rooms.get(roomCode);


    if (!room) return;


    const users =
        Array.from(
            room.users.values()
        );


    io.to(roomCode).emit(
        "room-users",
        users
    );

}


// ================================
// USERNAME
// ================================

function getUsername(socket) {

    const room =
        rooms.get(
            socket.roomCode
        );


    if (!room) {

        return "Guest";

    }


    const user =
        room.users.get(
            socket.id
        );


    return user
        ? user.username
        : "Guest";

}


// ================================
// SERVER
// ================================

const PORT =
    process.env.PORT || 3000;


server.listen(
    PORT,
    "0.0.0.0",
    () => {

        console.log(
            `Violet Booth running on port ${PORT}`
        );

    }
);