import { io } from "socket.io-client";
import { BASE_URL } from "./services/api";
import { safeStorage } from "./utils/safeStorage";

const token = safeStorage.getItem("token");

const socket = io(BASE_URL, {
    auth: {
        token,
    },
    withCredentials: true,
    transports: ["websocket", "polling"],
});

export default socket;
