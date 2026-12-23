import { useEffect, useState } from "react";
import {
    downloadPrivateFile, fetchPrivateFile, isPrivateFileUrl, openPrivateFile, toFileUrl,
} from "../../utils/privateFiles";

// Returns an address the browser can embed for an uploaded file.
const useEmbeddableUrl = (path) => {
    const [loaded, setLoaded] = useState({ path: null, url: "" });
    const isPrivate = isPrivateFileUrl(path);

    useEffect(() => {
        if (!isPrivate) return undefined;
        const controller = new AbortController();
        let objectUrl = "";
        fetchPrivateFile(path, controller.signal)
            .then((blob) => {
                if (controller.signal.aborted) return;
                objectUrl = URL.createObjectURL(blob);
                setLoaded({ path, url: objectUrl });
            })
            .catch(() => { /* the alt text or empty frame stays visible */ });
        return () => {
            controller.abort();
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [path, isPrivate]);

    if (!isPrivate) return toFileUrl(path);
    return loaded.path === path ? loaded.url : "";
};

export const PrivateImage = ({ src, alt, ...props }) => {
    const url = useEmbeddableUrl(src);
    return <img {...props} src={url || undefined} alt={alt} />;
};

export const PrivatePdfFrame = ({ src, title, ...props }) => {
    const url = useEmbeddableUrl(src);
    return <iframe {...props} src={url || undefined} title={title} />;
};

export const PrivateFileLink = ({ url, name, download = false, onClick, children, ...props }) => (
    <a
        {...props}
        href={toFileUrl(url)}
        download={download || undefined}
        target="_blank"
        rel="noreferrer"
        onClick={(event) => {
            onClick?.(event);
            if (!isPrivateFileUrl(url)) return;
            event.preventDefault();
            if (download) downloadPrivateFile(url, name);
            else openPrivateFile(url, name);
        }}
    >
        {children}
    </a>
);
