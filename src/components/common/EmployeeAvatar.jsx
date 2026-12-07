import { useState } from "react";
import API from "../../services/api";

export const getAvatarUrl = (avatar) => {
    if (typeof avatar !== "string" || !avatar.trim()) {
        return null;
    }

    try {
        const base = new URL(
            API.defaults.baseURL,
            window.location.origin
        );

        const url = new URL(avatar.trim(), base.origin);

        if (
            url.origin !== base.origin ||
            !url.pathname.startsWith("/uploads/avatars/")
        ) {
            return null;
        }

        return url.href;

    } catch {
        return null;
    }
};

const EmployeeAvatar = ({
    avatar,
    name,
    size = 36,
    fallback = null,
}) => {
    const src = getAvatarUrl(avatar);

    const [failedSrc, setFailedSrc] = useState(null);

    if (!src || failedSrc === src) {
        return fallback;
    }

    return (
        <img
            src={src}
            alt={`${name || "Employee"} profile`}
            loading="lazy"
            decoding="async"
            onError={() => setFailedSrc(src)}
            style={{
                width: size,
                height: size,
                minWidth: size,
                borderRadius: "50%",
                objectFit: "cover",
                flexShrink: 0,
                display: "block",
                border: "1px solid var(--border, #e2e8f0)",
            }}
        />
    );
};

export default EmployeeAvatar;