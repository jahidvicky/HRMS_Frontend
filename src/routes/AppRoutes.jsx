import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { isOnProbation, getProbationEndDate } from "../utils/probation";
import { AppSkeleton } from "../components/common/Skeleton";

// Auth
const Login = lazy(() => import("../pages/auth/Login"));
const ResetPassword = lazy(() => import("../pages/auth/ResetPassword"));

// Common
const HolidayCalendar = lazy(() => import("../components/common/HolidayCalendar"));
const OfficeMap = lazy(() => import("../officeMap/OfficeMap"));

// Employee pages
const EmployeeDashboard = lazy(() => import("../pages/employee/Dashboard"));
const Attendance = lazy(() => import("../pages/employee/Attendance"));
const Leave = lazy(() => import("../pages/employee/Leave"));
const Payroll = lazy(() => import("../pages/employee/Payroll"));
const Profile = lazy(() => import("../pages/employee/Profile"));
const Tasks = lazy(() => import("../pages/employee/Tasks"));
const Helpdesk = lazy(() => import("../pages/employee/Helpdesk"));
const Announcements = lazy(() => import("../pages/employee/Announcements"));
const MyAssets = lazy(() => import("../pages/employee/MyAssets"));
const SalesReports = lazy(() => import("../pages/employee/SalesReports"));
const DailyReports = lazy(() => import("../pages/employee/DailyReports"));

// TL pages
const TLDashboard = lazy(() => import("../pages/teamLeader/Tldashboard"));

// HR pages
const HRDashboard = lazy(() => import("../pages/hr/Dashboard"));
const Employees = lazy(() => import("../pages/hr/Employees"));
const LeaveApproval = lazy(() => import("../pages/hr/LeaveApproval"));
const PayrollMgmt = lazy(() => import("../pages/hr/PayrollMgmt"));
const PayrollSettings = lazy(() => import("../pages/hr/PayrollSettings"));
const HRHoliday = lazy(() => import("../pages/hr/Holiday"));
const AnnouncementsPage = lazy(() => import("../pages/hr/AnnouncementsPage"));
const AttendanceCorrectionRequest = lazy(() => import("../pages/employee/AttendanceCorrectionRequest"));
const AttendanceCorrectionApproval = lazy(() => import("../pages/hr/AttendanceCorrectionApproval"));
const HRHelpdesk = lazy(() => import("../pages/hr/HRHelpdesk"));
const TeamAttendance = lazy(() => import("../pages/teamLeader/TeamAttendance"));
const HRAttendanceOverview = lazy(() => import("../pages/hr/HRAttendanceOverview"));
const PublicProfile = lazy(() => import("../pages/employee/PublicProfile"));
const ScanLogsPage = lazy(() => import("../components/scanner/ScanLogsPage"));
const ManagerDashboard = lazy(() => import("../pages/manager/ManagerDashboard"));
const ManagerTasks = lazy(() => import("../pages/manager/ManagerTasks"));
const EmployeeLeaves = lazy(() => import("../pages/hr/EmployeeLeaves"));
const Celebrations = lazy(() => import("../components/common/Celebrations"));
const ManagerSalesReports = lazy(() => import("../pages/manager/ManagerSalesReports"));
const ManagerDailyReport = lazy(() => import("../pages/manager/ManagerDailyReport"));
const BDESalesReport = lazy(() => import("../pages/bde-bdm/BDESalesReport"));
const AssetManagement = lazy(() => import("../pages/hr/AssetManagement"));
const PolicyManagement = lazy(() => import("../pages/hr/PolicyManagement"));
const ActivityMonitor = lazy(() => import("../pages/hr/ActivityMonitor"));
const Policies = lazy(() => import("../pages/employee/Policies"));
const ArchivedEmployees = lazy(() => import("../pages/hr/ArchivedEmployees"));
const TerminatedEmployees = lazy(() => import("../pages/hr/TerminatedEmployees"));

//------------------------Advance Sales --------------------------------------//
const SalesIntelligence = lazy(() => import("../../pages/SalesIntelligence"));
const EmployeeHistory = lazy(() => import("../pages/hr/EmployeeHistory"));
const DesktopVersions = lazy(() => import("../pages/hr/DesktopVersions"));
const DeviceApprovals = lazy(() => import("../pages/hr/DeviceApprovals"));



//------------------------Super Admin --------------------------------------//

const SuperAdminDashboard = lazy(() => import("../pages/superAdmin/SuperAdminDashboard"));



// ─────────────────────────────────────────────
//  Protected route
// ─────────────────────────────────────────────
const Protected = ({ children, allowedRoles, allowedDesignations }) => {
    const { user } = useContext(AuthContext);
    if (!user) return <Navigate to="/login" replace />;

    // allowedRoles not passed → any authenticated user can access
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Redirect to their correct home
        if (user.role === "hr") return <Navigate to="/hr" replace />;
        if (user.role === "tl") return <Navigate to="/tl" replace />;
        if (user.role === "manager") return <Navigate to="/manager" replace />;
        if (user.role === "superadmin") return <Navigate to="/superadmin" replace />;
        return <Navigate to="/employee" replace />;
    }

    if (
        allowedDesignations &&
        !allowedDesignations.includes(user.designation)
    ) {
        return <Navigate to="/employee" replace />;
    }

    return children;
};

// ─────────────────────────────────────────────
//  Probation guard — blocks /leave routes
// ─────────────────────────────────────────────
const ProbationGuard = ({ children }) => {
    const { user } = useContext(AuthContext);

    if (user && isOnProbation(user.joiningDate)) {
        const home =
            user.role === "hr" ? "/hr" :
                user.role === "tl" ? "/tl" :
                    user.role === "manager" ? "/manager" :
                        user.role === "superadmin" ? "/superadmin" : "/employee";
        return (
            <Navigate
                to={home}
                replace
                state={{
                    probationBlocked: true,
                    probationEndDate: getProbationEndDate(user.joiningDate),
                }}
            />
        );
    }

    return children;
};

// ─────────────────────────────────────────────
//  Root redirect based on role
// ─────────────────────────────────────────────

// ─────────────────────────────────────────────
//  Root redirect based on role
// ─────────────────────────────────────────────
const RoleRedirect = () => {
    const { user } = useContext(AuthContext);
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    if (user.role === "hr") return <Navigate to="/hr" replace />;
    if (user.role === "tl") return <Navigate to="/tl" replace />;
    if (user.role === "manager") return <Navigate to="/manager" replace />;
    if (user.role === "superadmin") return <Navigate to="/superadmin" replace />;
    return <Navigate to="/employee" replace />;
};
const AppRoutes = () => (
    <Suspense fallback={<AppSkeleton />}>
    <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/" element={<RoleRedirect />} />
        <Route path="/employee/:employeeId" element={<PublicProfile />} />

        {/* ── EMPLOYEE ROUTES ── */}
        <Route path="/employee" element={<Protected allowedRoles={["employee"]}><EmployeeDashboard /></Protected>} />
        <Route path="/employee/attendance" element={<Protected><Attendance /></Protected>} />
        <Route path="/employee/leave" element={<Protected allowedRoles={["employee"]}><ProbationGuard><Leave /></ProbationGuard></Protected>} />
        <Route path="/employee/payroll" element={<Protected allowedRoles={["employee"]}><Payroll /></Protected>} />
        <Route path="/employee/profile" element={<Protected allowedRoles={["employee"]}><Profile /></Protected>} />
        <Route path="/employee/tasks" element={<Protected allowedRoles={["employee"]}><Tasks /></Protected>} />
        <Route path="/employee/helpdesk" element={<Protected allowedRoles={["employee"]}><Helpdesk /></Protected>} />
        <Route path="/employee/announcements" element={<Protected allowedRoles={["employee"]}><Announcements /></Protected>} />
        <Route path="/employee/holidays" element={<Protected allowedRoles={["employee"]}><HolidayCalendar /></Protected>} />
        <Route path="/employee/attendance-correction" element={<Protected allowedRoles={["employee"]}><AttendanceCorrectionRequest /></Protected>} />
        <Route path="/employee/daily-report" element={<Protected allowedRoles={["employee"]}><DailyReports /></Protected>} />
        <Route path="/employee/assets" element={<Protected allowedRoles={["employee"]}><MyAssets /></Protected>} />
        <Route path="/employee/policies" element={<Protected allowedRoles={["employee"]}><Policies /></Protected>} />
        <Route path="/employee/office-map" element={<Protected allowedRoles={["employee"]}><OfficeMap /></Protected>} />
        <Route path="/sales-intelligence"
            element={<Protected allowedRoles={["employee"]}><SalesIntelligence /></Protected>} />

        {/* Sales Report Route */}
        <Route path="/employee/sales-reports"
            element={<Protected allowedRoles={["employee"]}
                allowedDepartment={["Sales"]}>
                <SalesReports />
            </Protected>} />


        {/* ── TL ROUTES ── */}
        {/* Dashboard */}
        <Route path="/tl" element={<Protected allowedRoles={["tl"]}><TLDashboard /></Protected>} />

        {/* Personal (reusing same components as employee – TL is also an employee) */}
        <Route path="/tl/team-attendance" element={<Protected allowedRoles={["tl"]}><TeamAttendance /></Protected>} />
        <Route path="/tl/leave" element={<Protected allowedRoles={["tl"]}><ProbationGuard><Leave /></ProbationGuard></Protected>} />
        <Route path="/tl/payroll" element={<Protected allowedRoles={["tl"]}><Payroll /></Protected>} />
        <Route path="/tl/profile" element={<Protected allowedRoles={["tl"]}><Profile /></Protected>} />
        <Route path="/tl/tasks" element={<Protected allowedRoles={["tl"]}><Tasks /></Protected>} />
        <Route path="/tl/helpdesk" element={<Protected allowedRoles={["tl"]}><Helpdesk /></Protected>} />
        <Route path="/tl/announcements" element={<Protected allowedRoles={["tl"]}><Announcements /></Protected>} />
        <Route path="/tl/holidays" element={<Protected allowedRoles={["tl"]}><HolidayCalendar /></Protected>} />
        <Route path="/tl/attendance-correction" element={<Protected allowedRoles={["tl"]}><AttendanceCorrectionRequest /></Protected>} />
        <Route path="/tl/assets" element={<Protected allowedRoles={["tl"]}><MyAssets /></Protected>} />
        <Route path="/tl/policies" element={<Protected allowedRoles={["tl"]}><Policies /></Protected>} />
        <Route path="/tl/office-map" element={<Protected allowedRoles={["tl"]}><OfficeMap /></Protected>} />

        {/* Team management – reuse HR components (they already handle role-based filtering on backend) */}
        <Route path="/tl/team" element={<Protected allowedRoles={["tl"]}><Employees /></Protected>} />
        <Route path="/tl/daily-report" element={<Protected allowedRoles={["tl"]}><DailyReports /></Protected>} />
        <Route path="/tl/leave-approval" element={<Protected allowedRoles={["tl"]}><LeaveApproval /></Protected>} />
        <Route path="/tl/attendance" element={<Protected allowedRoles={["tl"]}><Attendance /></Protected>} />
        <Route path="/tl/employee-history/:id" element={<Protected allowedRoles={["tl"]}><EmployeeHistory /></Protected>} />

        {/* Sales Report Route */}
        <Route path="/tl/sales-reports"
            element={<Protected allowedRoles={["tl"]}
                allowedDepartment={["Sales"]}>
                <SalesReports />
            </Protected>} />

        {/* BDE - BDM  */}

        <Route
            path="/sales-reports"
            element={
                <Protected
                    allowedRoles={["employee"]}
                    allowedDesignations={[
                        "Business Development Executive",
                        "Business Development Manager"
                    ]}
                >
                    <BDESalesReport />
                </Protected>
            }
        />


        {/* ── HR ROUTES ── */}
        <Route path="/hr" element={<Protected allowedRoles={["hr"]}><HRDashboard /></Protected>} />
        <Route path="/hr/profile" element={<Protected allowedRoles={["hr"]}><Profile /></Protected>} />
        <Route path="/hr/employees" element={<Protected allowedRoles={["hr"]}><Employees /></Protected>} />
        <Route path="/hr/leave-approval" element={<Protected allowedRoles={["hr"]}><LeaveApproval /></Protected>} />
        <Route path="/hr/payroll-management" element={<Protected allowedRoles={["hr"]}><PayrollMgmt /></Protected>} />
        <Route path="/hr/payroll-settings" element={<Protected allowedRoles={["hr", "manager", "superadmin"]}><PayrollSettings /></Protected>} />
        <Route path="/hr/holidays" element={<Protected allowedRoles={["hr"]}><HRHoliday /></Protected>} />
        <Route path="/hr/announcements" element={<Protected allowedRoles={["hr"]}><AnnouncementsPage /></Protected>} />
        <Route path="/hr/correction-requests" element={<Protected allowedRoles={["hr"]}><AttendanceCorrectionApproval /></Protected>} />
        <Route path="/hr/helpdesk" element={<Protected allowedRoles={["hr"]}><HRHelpdesk /></Protected>} />
        <Route path="/hr-attendance" element={<Protected allowedRoles={["hr"]}><HRAttendanceOverview /></Protected>} />
        <Route path="/hr/scan-logs" element={<Protected allowedRoles={["hr"]}><ScanLogsPage /></Protected>} />
        <Route path="/hr/employee-leave" element={<Protected allowedRoles={["hr"]}><EmployeeLeaves /></Protected>} />
        <Route path="/hr/upcoming-events" element={<Protected allowedRoles={["hr"]}><Celebrations /></Protected>} />
        <Route path="/hr/assets" element={<Protected allowedRoles={["hr"]}><AssetManagement /></Protected>} />
        <Route path="/hr/policies" element={<Protected allowedRoles={["hr"]}><PolicyManagement /></Protected>} />
        <Route path="/hr/office-map" element={<Protected allowedRoles={["hr"]}><OfficeMap /></Protected>} />
        <Route path="/hr/activity-monitor" element={<Protected allowedRoles={["hr"]}><ActivityMonitor /></Protected>} />
        <Route path="/hr/desktop-versions" element={<Protected allowedRoles={["hr"]}><DesktopVersions /></Protected>} />
        <Route path="/hr/archived-employees" element={<Protected allowedRoles={["hr"]}><ArchivedEmployees /></Protected>} />
        <Route path="/hr/terminated-employees" element={<Protected allowedRoles={["hr"]}><TerminatedEmployees /></Protected>} />
        <Route path="/hr/employee-history/:id" element={<Protected allowedRoles={["hr"]}><EmployeeHistory /></Protected>} />
        <Route path="/hr/sales-intelligence"
            element={<Protected allowedRoles={["hr"]}><SalesIntelligence /></Protected>} />
        <Route path="/hr/device-approvals"
            element={<Protected allowedRoles={["hr"]}><DeviceApprovals /></Protected>} />

        {/* Manager Routes */}
        <Route path="/manager" element={<Protected allowedRoles={["manager"]}><ManagerDashboard /></Protected>} />
        <Route path="/manager/profile" element={<Protected allowedRoles={["manager"]}><Profile /></Protected>} />
        <Route path="/manager-employees" element={<Protected allowedRoles={["manager"]}><Employees /></Protected>} />
        <Route path="/manager-leave-approval" element={<Protected allowedRoles={["manager"]}><LeaveApproval /></Protected>} />
        <Route path="/manager-payroll-management" element={<Protected allowedRoles={["manager"]}><PayrollMgmt /></Protected>} />
        <Route path="/manager-holidays" element={<Protected allowedRoles={["manager"]}><HRHoliday /></Protected>} />
        <Route path="/manager-announcements" element={<Protected allowedRoles={["manager"]}><AnnouncementsPage /></Protected>} />
        <Route path="/manager-correction-requests" element={<Protected allowedRoles={["manager"]}><AttendanceCorrectionApproval /></Protected>} />
        <Route path="/manager-helpdesk" element={<Protected allowedRoles={["manager"]}><HRHelpdesk /></Protected>} />
        <Route path="/manager-attendance" element={<Protected allowedRoles={["manager"]}><HRAttendanceOverview /></Protected>} />
        <Route path="/manager-scan-logs" element={<Protected allowedRoles={["manager"]}><ScanLogsPage /></Protected>} />
        <Route path="/manager-view-task" element={<Protected allowedRoles={["manager"]}><ManagerTasks /></Protected>} />
        <Route path="/manager/upcoming-events" element={<Protected allowedRoles={["manager"]}><Celebrations /></Protected>} />
        <Route path="/manager-sales-reports" element={<Protected allowedRoles={["manager"]}><ManagerSalesReports /></Protected>} />
        <Route path="/manager-daily-report" element={<Protected allowedRoles={["manager"]}><ManagerDailyReport /></Protected>} />
        <Route path="/manager-assets" element={<Protected allowedRoles={["manager"]}><AssetManagement /></Protected>} />
        <Route path="/manager-policies" element={<Protected allowedRoles={["manager"]}><PolicyManagement /></Protected>} />
        <Route path="/manager/office-map" element={<Protected allowedRoles={["manager"]}><OfficeMap /></Protected>} />
        <Route path="/manager-activity-monitor" element={<Protected allowedRoles={["manager"]}><ActivityMonitor /></Protected>} />
        <Route path="/manager/desktop-versions" element={<Protected allowedRoles={["manager"]}><DesktopVersions /></Protected>} />
        <Route path="/manager/archived-employees" element={<Protected allowedRoles={["manager"]}><ArchivedEmployees /></Protected>} />
        <Route path="/manager/terminated-employees" element={<Protected allowedRoles={["manager"]}><TerminatedEmployees /></Protected>} />
        <Route path="/manager/employee-history/:id" element={<Protected allowedRoles={["manager"]}><EmployeeHistory /></Protected>} />
        <Route path="/manager-sales-intelligence"
            element={<Protected allowedRoles={["manager"]}><SalesIntelligence /></Protected>} />


            

             {/* Super Admin Routes */}
        <Route path="/superadmin" element={<Protected allowedRoles={["superadmin"]}><SuperAdminDashboard /></Protected>} />
                <Route path="/superadmin/profile" element={<Protected allowedRoles={["superadmin"]}><Profile /></Protected>} />
      // NEW
<Route path="/superadmin-employees" element={<Protected allowedRoles={["superadmin"]}><Employees /></Protected>} />
<Route path="/superadmin-leave-approval" element={<Protected allowedRoles={["superadmin"]}><LeaveApproval /></Protected>} />
<Route path="/superadmin-payroll-management" element={<Protected allowedRoles={["superadmin"]}><PayrollMgmt /></Protected>} />
<Route path="/superadmin-holidays" element={<Protected allowedRoles={["superadmin"]}><HRHoliday /></Protected>} />
<Route path="/superadmin-announcements" element={<Protected allowedRoles={["superadmin"]}><AnnouncementsPage /></Protected>} />
<Route path="/superadmin-correction-requests" element={<Protected allowedRoles={["superadmin"]}><AttendanceCorrectionApproval /></Protected>} />
<Route path="/superadmin-helpdesk" element={<Protected allowedRoles={["superadmin"]}><HRHelpdesk /></Protected>} />
<Route path="/superadmin-attendance" element={<Protected allowedRoles={["superadmin"]}><HRAttendanceOverview /></Protected>} />
<Route path="/superadmin-scan-logs" element={<Protected allowedRoles={["superadmin"]}><ScanLogsPage /></Protected>} />
        <Route path="/superadmin-view-task" element={<Protected allowedRoles={["superadmin"]}><ManagerTasks /></Protected>} />
        <Route path="/superadmin/upcoming-events" element={<Protected allowedRoles={["superadmin"]}><Celebrations /></Protected>} />
        <Route path="/superadmin-sales-reports" element={<Protected allowedRoles={["superadmin"]}><ManagerSalesReports /></Protected>} />
        <Route path="/superadmin-daily-report" element={<Protected allowedRoles={["superadmin"]}><ManagerDailyReport /></Protected>} />
        <Route path="/superadmin-assets" element={<Protected allowedRoles={["superadmin"]}><AssetManagement /></Protected>} />
        <Route path="/superadmin-policies" element={<Protected allowedRoles={["superadmin"]}><PolicyManagement /></Protected>} />
        <Route path="/superadmin/office-map" element={<Protected allowedRoles={["superadmin"]}><OfficeMap /></Protected>} />
        <Route path="/superadmin-activity-monitor" element={<Protected allowedRoles={["superadmin"]}><ActivityMonitor /></Protected>} />
        <Route path="/superadmin/desktop-versions" element={<Protected allowedRoles={["superadmin"]}><DesktopVersions /></Protected>} />
        <Route path="/superadmin/archived-employees" element={<Protected allowedRoles={["superadmin"]}><ArchivedEmployees /></Protected>} />
        <Route path="/superadmin/terminated-employees" element={<Protected allowedRoles={["superadmin"]}><TerminatedEmployees /></Protected>} />
        <Route path="/superadmin/employee-history/:id" element={<Protected allowedRoles={["superadmin"]}><EmployeeHistory /></Protected>} />
        <Route path="/superadmin-sales-intelligence"
            element={<Protected allowedRoles={["superadmin"]}><SalesIntelligence /></Protected>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
    </Suspense>
);

export default AppRoutes;
