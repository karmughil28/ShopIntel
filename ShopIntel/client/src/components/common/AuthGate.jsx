import { useAuth } from "../../context/AuthContext.jsx";
import AuthPage from "../../pages/AuthPage.jsx";

const AuthGate = ({ children }) => {
  const { user, authLoading, logout } = useAuth();

  if (authLoading) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h2>ShopIntel</h2>
        <p>Checking authentication...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  if (user.status === "pending") {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h2>Account Awaiting Approval</h2>
        <p>
          Your supplier or supermarket account is waiting for admin approval.
        </p>

        <button onClick={logout}>Logout</button>
      </div>
    );
  }

  return (
    <>
      <div
        style={{
          background: "#C7F464",
          color: "#171717",
          padding: "12px 24px",
          borderBottom: "3px solid #171717",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontWeight: "bold",
        }}
      >
        <span>
          {user.name} | {user.role}
        </span>

        <button
          onClick={logout}
          style={{
            background: "#171717",
            color: "#F2E6C9",
            border: "2px solid #171717",
            padding: "8px 16px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Logout
        </button>
      </div>

      {children}
    </>
  );
};

export default AuthGate;