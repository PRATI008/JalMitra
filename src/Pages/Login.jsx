import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaTint } from "react-icons/fa";
import Swal from "sweetalert2";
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
      Swal.fire({
        icon: "warning",
        title: "Invalid Mobile",
        text: "Please enter a valid 10-digit mobile number.",
        confirmButtonColor: "#0A8FDA"
      });
      return;
    }

    if (isNewUser && !name.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Name Required",
        text: "Please enter your name to sign up.",
        confirmButtonColor: "#0A8FDA"
      });
      return;
    }

    setLoading(true);

    try {
      const payload = { mobile: mobile.trim() };
      if (name.trim()) payload.name = name.trim();

      const res = await api.login(payload);

      // Backend returns { success, data: user, message }
      const user = res?.data || res?.user || res;
      if (user && (user.mobile || user.name)) {
        localStorage.setItem("jalmitraUser", JSON.stringify(user));
        localStorage.setItem("jalmitraLogin", "true");

        const orderData = location.state?.orderData;
        const returnTo = location.state?.returnTo;

        if (returnTo && returnTo !== "/login") {
          if (orderData) {
            navigate(returnTo, { state: orderData, replace: true });
          } else {
            navigate(returnTo, { replace: true });
          }
          return;
        }

        Swal.fire({
          icon: "success",
          title: isNewUser ? "Account Created! 🎉" : "Welcome Back! 👋",
          text: `Hello, ${user.name || "Customer"}! Order fresh water now.`,
          confirmButtonColor: "#0A8FDA",
          timer: 1800,
          showConfirmButton: false
        }).then(() => navigate("/home", { replace: true }));
        return;
      }

      throw new Error("Login failed. Please try again.");
    } catch (err) {
      // Fallback: check localStorage
      const savedUser = localStorage.getItem("jalmitraUser");
      if (savedUser) {
        const user = JSON.parse(savedUser);
        if (mobile.trim() === user.mobile) {
          localStorage.setItem("jalmitraLogin", "true");
          const returnTo = location.state?.returnTo;
          if (returnTo && returnTo !== "/login") {
            navigate(returnTo, { replace: true });
            return;
          }
          navigate("/home", { replace: true });
          return;
        }
      }

      // If backend down, create local user
      if (isNewUser || !savedUser) {
        const newUser = {
          mobile: mobile.trim(),
          name: name.trim() || `Customer ${mobile.trim().slice(-4)}`,
          address: "",
          location: "Lucknow"
        };
        localStorage.setItem("jalmitraUser", JSON.stringify(newUser));
        localStorage.setItem("jalmitraLogin", "true");
        const returnTo = location.state?.returnTo;
        Swal.fire({
          icon: "success",
          title: "Welcome to JalMitra! 💧",
          text: `Hello, ${newUser.name}!`,
          confirmButtonColor: "#0A8FDA",
          timer: 1600,
          showConfirmButton: false
        }).then(() => navigate(returnTo || "/home", { replace: true }));
        return;
      }

      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text: err?.message || "Could not log in. Please try again.",
        confirmButtonColor: "#0A8FDA"
      });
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
