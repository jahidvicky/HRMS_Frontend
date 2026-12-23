import API from "../services/api";

const REPORT_EVERY_MS = 30 * 60 * 1000;
let lastReport = null; // { userId, at, result: Promise }

export const isDesktopApp = () => Boolean(window.hrmsAgent?.isElectron?.());

const sendReport = async () => {
    const [version, info] = await Promise.all([
        window.hrmsAgent.getAppVersion?.() ?? null,
        window.hrmsAgent.getDeviceInfo?.().catch(() => null) ?? null,
    ]);
    const { data } = await API.post("/desktop-versions/report", {
        version,
        deviceUUID: info?.deviceUUID || "",
        hostname: info?.hostname || "",
        os: info?.os || "",
    });
    return data;
};

// Tells the server which desktop version this window belongs to, and returns
// whether a newer one is available. Version 1.0.0 cannot give its version
// number, so the server reads it from the browser name instead.
export const reportDesktopVersion = async (userId) => {
    if (!isDesktopApp() || !userId) return null;
    if (lastReport?.userId !== userId || Date.now() - lastReport.at > REPORT_EVERY_MS) {
        const report = { userId, at: Date.now() };
        report.result = sendReport().catch(() => {
            report.at = 0; // try again on the next page
            return null;
        });
        lastReport = report;
    }
    return lastReport.result;
};
