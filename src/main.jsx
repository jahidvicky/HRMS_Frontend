import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from "./context/AuthContext.jsx";
import { BrowserRouter } from 'react-router-dom';
import { NotificationDotProvider } from "./components/common/NotificationDot.jsx";
import AppErrorBoundary from "./components/common/AppErrorBoundary.jsx";

// 🔥 ADD THESE
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <NotificationDotProvider>
          <AppErrorBoundary><App /></AppErrorBoundary>

          {/* 🔔 GLOBAL TOAST CONTAINER */}
          <ToastContainer
            position="top-right"
            autoClose={4000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            pauseOnHover
            draggable
            theme="colored"
          />
        </NotificationDotProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
)
