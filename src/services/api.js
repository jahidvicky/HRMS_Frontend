import axios from "axios";
import { safeStorage } from "../utils/safeStorage";

export const BASE_URL = "https://hrmsback.digitalwebguider.com";
// export const BASE_URL = "http://localhost:5000";
export const QR_CODE_URL = "https://wwlhrms.digitalwebguider.com";
// export const QR_CODE_URL = "http://localhost:5173";


const API = axios.create({
    baseURL: `${BASE_URL}/api`,
    timeout: 15000,
});

API.interceptors.request.use((req) => {
    const token = safeStorage.getItem("token");

    if (token) {
        req.headers.Authorization = `Bearer ${token}`;
    }

    if (window.hrmsAgent?.isElectron?.()) {
        req.headers["x-client-type"] = "electron";
    }

    return req;
});

export default API; 
