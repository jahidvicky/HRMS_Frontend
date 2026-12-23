import { safeStorage } from "../../utils/safeStorage";

const times = (count) => Array.from({ length: count }, (_, index) => index);

/** One grey placeholder block. A span, so it is also valid inside <p> and headings. */
export const Skeleton = ({ width = "100%", height = 14, radius = 6, style }) => (
    <span className="skl" aria-hidden="true" style={{ width, height, borderRadius: radius, ...style }} />
);

/** Stands in for a number on a stat card. It is sized in em, so it follows the card's font. */
export const SkeletonValue = () => (
    <span className="skl skl-value" role="status" aria-label="Loading" />
);

const Loading = ({ children, className, style }) => (
    <div role="status" aria-label="Loading" className={className} style={style}>{children}</div>
);

export const TableSkeleton = ({ rows = 6, columns = 5 }) => (
    <Loading className="skl-table">
        {times(rows + 1).map((row) => (
            <div key={row} className="skl-table-row" style={{ gridTemplateColumns: `1.6fr repeat(${columns - 1}, 1fr)` }}>
                {times(columns).map((column) => (
                    <Skeleton key={column} height={row === 0 ? 10 : 14} width={row === 0 ? "50%" : column === 0 ? "85%" : "65%"} />
                ))}
            </div>
        ))}
    </Loading>
);

export const ListSkeleton = ({ rows = 4, avatar = true }) => (
    <Loading className="skl-list">
        {times(rows).map((row) => (
            <div key={row} className="skl-list-row">
                {avatar && <Skeleton width={40} height={40} radius={10} style={{ flexShrink: 0 }} />}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <Skeleton width="45%" />
                    <Skeleton width="75%" height={12} style={{ marginTop: 9 }} />
                </div>
                <Skeleton width={64} height={22} style={{ flexShrink: 0 }} />
            </div>
        ))}
    </Loading>
);

export const FormSkeleton = ({ fields = 6 }) => (
    <Loading className="skl-form">
        {times(fields).map((field) => (
            <div key={field}>
                <Skeleton width="35%" height={11} />
                <Skeleton height={38} radius={8} style={{ marginTop: 8 }} />
            </div>
        ))}
    </Loading>
);

export const CardsSkeleton = ({ count = 4 }) => (
    <Loading className="skl-cards">
        {times(count).map((card) => (
            <div key={card} className="skl-card">
                <Skeleton width="55%" height={11} />
                <Skeleton width="35%" height={28} style={{ marginTop: 12 }} />
            </div>
        ))}
    </Loading>
);

/** Page content: title, stat cards and a list. */
export const PageSkeleton = ({ cards = 4, rows = 5 }) => (
    <div>
        <div style={{ marginBottom: 24 }}>
            <Skeleton width={220} height={24} />
            <Skeleton width={300} height={12} style={{ marginTop: 10, maxWidth: "80%" }} />
        </div>
        {cards > 0 && <CardsSkeleton count={cards} />}
        <div className="skl-card"><ListSkeleton rows={rows} /></div>
    </div>
);

/** Whole screen, shown while the session is checked or the code of a page is loading. */
export const AppSkeleton = () => {
    const path = window.location.pathname;

    // Screens without the sidebar: sign-in, password reset and the public profile (/employee/<ID with digits>).
    if (/^\/(login|reset-password)?$/.test(path) || /^\/employee\/[^/]*\d/.test(path) || !safeStorage.getItem("token")) {
        return (
            <div className="skl-screen">
                <div className="skl-card" style={{ width: "100%", maxWidth: 400 }}>
                    <Skeleton width="60%" height={24} style={{ marginBottom: 24 }} />
                    <FormSkeleton fields={2} />
                </div>
            </div>
        );
    }

    const collapsed = safeStorage.getItem("sidebar-collapsed") === "true";
    return (
        <div>
            <div className={`sidebar ${collapsed ? "sidebar-collapsed" : ""}`} style={{ padding: 16, gap: 18, overflow: "hidden" }}>
                <Skeleton height={32} style={{ marginBottom: 12 }} />
                {times(9).map((item) => <Skeleton key={item} height={18} />)}
            </div>
            <div className={`topnav ${collapsed ? "nav-collapsed" : ""}`}>
                <Skeleton width={140} height={18} />
                <Skeleton width={36} height={36} radius="50%" />
            </div>
            <main className={`layout-main ${collapsed ? "main-collapsed" : ""}`}><PageSkeleton /></main>
        </div>
    );
};
