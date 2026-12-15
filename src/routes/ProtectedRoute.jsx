import { Navigate } from "react-router-dom";
import { safeStorage } from "../utils/safeStorage";

const ProtectedRoute = ({ children }) => {
    const token = safeStorage.getItem("token");

    if (!token) {
        return <Navigate to="/" />;
    }

    return children;
};

export default ProtectedRoute;
