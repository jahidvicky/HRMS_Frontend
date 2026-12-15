// NEW FILE — src/hooks/useTheme.js
import { useEffect, useState } from "react";
import { safeStorage } from "../utils/safeStorage";

export const useTheme = () => {
    const [theme, setTheme] = useState(
        () => safeStorage.getItem("theme") || "light"
    );

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        safeStorage.setItem("theme", theme);
    }, [theme]);

    const toggle = () => setTheme(t => (t === "light" ? "dark" : "light"));

    return { theme, toggle };
};
