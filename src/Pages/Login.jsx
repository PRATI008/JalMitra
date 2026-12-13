import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaTint } from "react-icons/fa";
import { showError, showSuccess, showWarning } from "../utils/notify";
import api from "../services/api";
import "./CSS/Login.css";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [mobile, setMobile] = useState("");
  const [name, setName] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [loading, setLoading] = useState(false);

  // Agar already logged in hai to redirect kar do
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("jalmitraLogin") === "true";
    const hasUser = localStorage.getItem("jalmitraUser");
    if (isLoggedIn && hasUser) {
      const dest = location.state?.returnTo || "/home";
      navigate(dest, { replace: true });
    }
  }, [navigate, location.state]);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!mobile || mobile.trim().length !== 10) {
      showWarning("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (isNewUser && !name.trim()) {
      showWarning("Please enter your name to sign up.");
      return;
    }

    setLoading(true);

    try {
      const user = await api.login({
        mobile: mobile.trim(),
        ...(isNewUser ? { name: name.trim(), isSignup: true } : {}),
      });

      // A different customer on this phone must not see old orders
      let previous = null;
      try {
        previous = localStorage.getItem("jalmitraLastMobile");
      } catch {
        // storage unavailable
      }
      if (previous !== user.mobile) {
        ["jalmitraOrder", "jalmitraOrders", "jalmitraLocation"].forEach((key) => localStorage.removeItem(key));
      }
      localStorage.setItem("jalmitraLastMobile", user.mobile);
      localStorage.setItem("jalmitraUser", JSON.stringify(user));
      localStorage.setItem("jalmitraLogin", "true");

      showSuccess(`Hello, ${user.name || "Customer"}!`);
      const returnTo = location.state?.returnTo;
      navigate(returnTo && returnTo !== "/login" ? returnTo : "/home", {
        replace: true,
        state: location.state?.orderData,
      });
    } catch (err) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-logo">
          <img src="/logo.png" alt="JalMitra" style={{ height: "60px", objectFit: "contain" }} />
        </div>

        <h1>{isNewUser ? "Create Account" : "Welcome Back!"}</h1>

        <p className="login-text">
          {isNewUser
            ? "Sign up to order fresh water at your doorstep"
            : "Login to continue with JalMitra"}
        </p>

        <form onSubmit={handleLogin}>

          <label>Mobile Number *</label>
          <input
            type="tel"
            placeholder="Enter 10-digit mobile number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
            maxLength="10"
            required
          />

          {isNewUser && (
            <>
              <label>Full Name *</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Please wait..." : isNewUser ? "Sign Up" : "Login"}
          </button>

        </form>

        <div className="login-switch">
          {isNewUser ? (
            <span>
              Already have an account?{" "}
              <button type="button" onClick={() => setIsNewUser(false)}>Login</button>
            </span>
          ) : (
            <span>
              New to JalMitra?{" "}
              <button type="button" onClick={() => setIsNewUser(true)}>Sign Up</button>
            </span>
          )}
        </div>

        <p className="login-note" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
          <FaTint style={{ color: "#159bc5" }} /> Order fresh water from trusted local suppliers
        </p>

      </div>
    </div>
  );
};

export default Login;
