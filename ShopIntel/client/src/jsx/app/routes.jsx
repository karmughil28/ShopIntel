import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import App from "./App.jsx";
import AuthGate from "../../components/common/AuthGate.jsx";
import LandingPage from "../pages/public/LandingPage.jsx";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public landing page */}
        <Route path="/" element={<LandingPage />} />

        {/* Authentication routes */}
        <Route
          path="/login"
          element={
            <AuthGate>
              <App />
            </AuthGate>
          }
        />

        <Route
          path="/register"
          element={
            <AuthGate>
              <App />
            </AuthGate>
          }
        />

        {/* Main application */}
        <Route
          path="/app"
          element={
            <AuthGate>
              <App />
            </AuthGate>
          }
        />

        {/* Unknown route */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
