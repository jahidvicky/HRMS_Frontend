import Swal from "sweetalert2";
import API, { BASE_URL } from "../services/api";

// Links to uploaded files expire after five minutes, and the browser does not let
// the website embed them from the API domain. Reading them through the signed-in
// API avoids both, so a file opens for as long as the person is logged in.

const PRIVATE_PATH = "/api/private-files/";
const VIEWABLE_TYPES = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp", "image/gif"]);

export const toFileUrl = (path) => {
    if (!path) return "";
    const clean = String(path).replace(/\\/g, "/");
    if (/^(https?:|blob:|data:)/i.test(clean)) return clean;
    return `${BASE_URL}/${clean.replace(/^\//, "")}`;
};

export const fileNameFromUrl = (path = "") =>
    String(path).replace(/\\/g, "/").split("?")[0].split("/").pop();

export const isPrivateFileUrl = (path) => toFileUrl(path).startsWith(`${BASE_URL}${PRIVATE_PATH}`);

export const fetchPrivateFile = async (path, signal) => {
    const { data } = await API.get(toFileUrl(path), { responseType: "blob", signal });
    return data;
};

const describeError = async (error) => {
    if (error.response?.data instanceof Blob) {
        try {
            const message = JSON.parse(await error.response.data.text()).message;
            if (message) return message;
        } catch { /* the reply was not JSON */ }
    }
    if (error.response?.status === 404) return "The file is missing on the server. Please ask for it to be uploaded again.";
    if (error.response) return "Please refresh the page and try again.";
    return error.message || "Please refresh the page and try again.";
};

const saveBlob = (blob, name) => {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = name || "document";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 120_000);
};

export const downloadPrivateFile = async (path, name) => {
    try {
        saveBlob(await fetchPrivateFile(path), name || fileNameFromUrl(path));
    } catch (error) {
        await Swal.fire({ icon: "error", title: "Could not download document", text: await describeError(error) });
    }
};

export const openPrivateFile = async (path, name) => {
    // Open the tab during the click, otherwise pop-up blockers stop it.
    const preview = window.open("about:blank", "_blank");
    if (!preview) {
        await Swal.fire({ icon: "warning", title: "Pop-up blocked", text: "Allow pop-ups for HRMS, then click again." });
        return;
    }
    try {
        const blob = await fetchPrivateFile(path);
        if (!VIEWABLE_TYPES.has(blob.type.split(";")[0])) {
            // Never render other file types inside the website's own origin.
            preview.close();
            saveBlob(blob, name || fileNameFromUrl(path));
            return;
        }
        const objectUrl = URL.createObjectURL(blob);
        preview.location.replace(objectUrl);
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 120_000);
    } catch (error) {
        preview.close();
        await Swal.fire({ icon: "error", title: "Could not open document", text: await describeError(error) });
    }
};
