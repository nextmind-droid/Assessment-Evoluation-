
import React, { useState } from "react";
import "./App.css";

import StudentDashboard from "./pages/StudentDashboard";
import FacultyDashboard from "./pages/FacultyDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ManageStudents from "./pages/ManageStudents";
import ManageFaculty from "./pages/ManageFaculty";
import ManageSubjects from "./pages/ManageSubjects";
import ManageAssignments from "./pages/ManageAssignments";
import MonitorSubmissions from "./pages/MonitorSubmissions";

function App() {
  const [role, setRole] = useState("");
  const [page, setPage] = useState("role");

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole);
    setPage("login");
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setPage("dashboard");
  };

  const handleLogout = () => {
    setPage("role");
    setRole("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();

    alert(
      "Password reset functionality will be connected to the backend."
    );
  };

  // ROLE-BASED DASHBOARDS
  if (page === "dashboard") {
    return (
      <div>
        {role === "Student" && (
          <StudentDashboard email={email} />
        )}

        {role === "Faculty" && (
          <FacultyDashboard email={email} />
        )}

        {role === "Admin" && (
          <AdminDashboard
            email={email}
            onManageStudents={() => setPage("manageStudents")}
            onManageFaculty={() => setPage("manageFaculty")}
            onManageSubjects={() => setPage("manageSubjects")}
            onManageAssignments={() => setPage("manageAssignments")}
            onMonitorSubmissions={() => setPage("monitorSubmissions")}
          />
        )}

        <button onClick={handleLogout} style={logoutStyle}>
          Logout
        </button>
      </div>
    );
  }

  // ADMIN MANAGEMENT PAGES
  if (
    page === "manageStudents" ||
    page === "manageFaculty" ||
    page === "manageSubjects" ||
    page === "manageAssignments" ||
    page === "monitorSubmissions"
  ) {
    return (
      <div>
        {page === "manageStudents" && <ManageStudents />}
        {page === "manageFaculty" && <ManageFaculty />}
        {page === "manageSubjects" && <ManageSubjects />}
        {page === "manageAssignments" && <ManageAssignments />}
        {page === "monitorSubmissions" && <MonitorSubmissions />}

        <button
          onClick={() => setPage("dashboard")}
          style={logoutStyle}
        >
          ← Back to Admin Dashboard
        </button>
      </div>
    );
  }

  // COMMON PAGE BACKGROUND
  const pageStyle = {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    background: "linear-gradient(135deg, #e0e7ff, #f3e8ff)",
    fontFamily: "'Poppins', 'Segoe UI', sans-serif"
  };

  const cardStyle = {
    background: "#ffffff",
    padding: "35px",
    borderRadius: "20px",
    width: "100%",
    maxWidth: "410px",
    boxShadow: "0 12px 35px rgba(79, 70, 229, 0.15)"
  };

  // SEPARATE ROLE SELECTION PAGE
  if (page === "role") {
    return (
      <div style={pageStyle}>
        <div style={cardStyle}>
          <h2 style={titleStyle}>
            Assignment Evaluation
          </h2>

          <p style={subtitleStyle}>
            Anonymous Assignment Evaluation System
          </p>

          <h3 style={{ color: "#1e293b", marginTop: "30px" }}>
            Select Your Role
          </h3>

          <p style={{ color: "#64748b", fontSize: "14px" }}>
            Please select your account type to continue.
          </p>

          <div style={{ marginTop: "25px" }}>
            <button
              onClick={() => handleRoleSelect("Student")}
              style={roleButtonStyle}
            >
              🎓 Student
              <span style={roleDescriptionStyle}>
                Access assignments and results
              </span>
            </button>

            <button
              onClick={() => handleRoleSelect("Faculty")}
              style={roleButtonStyle}
            >
              👨‍🏫 Faculty
              <span style={roleDescriptionStyle}>
                Manage and evaluate assignments
              </span>
            </button>

            <button
              onClick={() => handleRoleSelect("Admin")}
              style={roleButtonStyle}
            >
              🛡️ Admin
              <span style={roleDescriptionStyle}>
                Manage the entire system
              </span>
            </button>
          </div>

          <p style={footerStyle}>
            © 2026 Anonymous Assignment Evaluation System
          </p>
        </div>
      </div>
    );
  }

  // LOGIN AND FORGOT PASSWORD PAGE
  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h2 style={titleStyle}>
          Assignment Evaluation
        </h2>

        <p style={subtitleStyle}>
          Anonymous Assignment Evaluation System
        </p>

        {page === "login" ? (
          <>
            <h3 style={{ color: "#1e293b", marginTop: "25px" }}>
              Welcome Back!
            </h3>

            <p style={{ color: "#64748b", fontSize: "14px" }}>
              Login as {role} to continue.
            </p>

            <form onSubmit={handleLogin}>
              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                required
              />

              <label>Password</label>

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
                required
              />

              <div style={passwordOptionsStyle}>
                <label>
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={() =>
                      setShowPassword(!showPassword)
                    }
                  />
                  {" "}Show Password
                </label>

                <button
                  type="button"
                  onClick={() => setPage("forgot")}
                  style={linkStyle}
                >
                  Forgot Password?
                </button>
              </div>

              <button type="submit" style={buttonStyle}>
                Login
              </button>
            </form>

            <button
              onClick={() => {
                setPage("role");
                setPassword("");
                setEmail("");
              }}
              style={backButtonStyle}
            >
              ← Change Role
            </button>
          </>
        ) : (
          <>
            <h3 style={{ color: "#1e293b", marginTop: "25px" }}>
              Forgot Password?
            </h3>

            <p style={{ color: "#64748b", fontSize: "14px" }}>
              Enter your registered email address to reset your password.
            </p>

            <form onSubmit={handleForgotPassword}>
              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
                required
              />

              <button type="submit" style={buttonStyle}>
                Reset Password
              </button>
            </form>

            <button
              onClick={() => setPage("login")}
              style={backButtonStyle}
            >
              ← Back to Login
            </button>
          </>
        )}

        <p style={footerStyle}>
          © 2026 Anonymous Assignment Evaluation System
        </p>
      </div>
    </div>
  );
}

// STYLES

const titleStyle = {
  color: "#4338ca",
  textAlign: "center",
  marginBottom: "8px"
};

const subtitleStyle = {
  textAlign: "center",
  color: "#64748b",
  fontSize: "13px"
};

const inputStyle = {
  width: "100%",
  padding: "12px",
  marginTop: "8px",
  marginBottom: "18px",
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  boxSizing: "border-box",
  fontSize: "14px",
  outlineColor: "#6366f1"
};

const buttonStyle = {
  width: "100%",
  padding: "13px",
  marginTop: "20px",
  background: "#4f46e5",
  color: "white",
  border: "none",
  borderRadius: "8px",
  fontSize: "15px",
  fontWeight: "600",
  cursor: "pointer"
};

const roleButtonStyle = {
  width: "100%",
  display: "block",
  textAlign: "left",
  padding: "17px",
  margin: "12px 0",
  background: "#f5f3ff",
  color: "#4338ca",
  border: "1px solid #ddd6fe",
  borderRadius: "10px",
  fontSize: "16px",
  fontWeight: "bold",
  cursor: "pointer"
};

const roleDescriptionStyle = {
  display: "block",
  fontSize: "12px",
  fontWeight: "normal",
  color: "#64748b",
  marginTop: "6px"
};

const passwordOptionsStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginTop: "5px",
  fontSize: "13px",
  gap: "10px"
};

const linkStyle = {
  background: "none",
  border: "none",
  color: "#4f46e5",
  cursor: "pointer",
  fontSize: "13px",
  margin: 0,
  padding: 0
};

const backButtonStyle = {
  width: "100%",
  padding: "11px",
  marginTop: "12px",
  background: "#e0e7ff",
  color: "#4338ca",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer"
};

const footerStyle = {
  textAlign: "center",
  color: "#94a3b8",
  fontSize: "12px",
  marginTop: "25px"
};

const logoutStyle = {
  padding: "10px 20px",
  margin: "20px",
  background: "#4f46e5",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer"
};

export default App;
