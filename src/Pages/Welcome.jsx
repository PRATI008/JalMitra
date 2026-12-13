import React, { useEffect } from "react";
import "../Pages/Welcome.css";
import { NavLink, useNavigate } from "react-router-dom";
import { FaArrowRight, FaTint, FaTruck, FaShieldAlt, FaSnowflake } from "react-icons/fa";

const Welcome = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("jalmitraLogin") === "true";
    const hasUser = localStorage.getItem("jalmitraUser");
    if (isLoggedIn && hasUser) {
      navigate("/home", { replace: true });
    }
  }, [navigate]);

  return (
    <div className="welcome-page">
      <div className="welcome-bg-orb orb-top" />
      <div className="welcome-bg-orb orb-bottom" />

      <div className="welcome-content">
        <div className="welcome-screen">
          <div className="welcome-brand">
            <div className="welcome-water-icon">
              <FaTint />
            </div>
            <span className="welcome-brand-name">JalMitra</span>
          </div>

          <div className="welcome-hero" aria-hidden="true">
            <div className="welcome-hero-drop">
              <FaTint />
            </div>
          </div>

          <p className="welcome-small-text">PURE WATER AT YOUR DOORSTEP</p>

          <h1>
            Fresh Water for a
            <br />
            <span>Healthier Life</span>
          </h1>

          <p className="welcome-description">
            Find trusted water suppliers near you and order pure drinking water in just a few taps.
          </p>

          <div className="welcome-pills">
            <span><FaTruck /> Fast Delivery</span>
            <span><FaSnowflake /> Cold &amp; Normal</span>
            <span><FaShieldAlt /> Verified Quality</span>
          </div>

          <div className="welcome-footer">
            <NavLink to="/login" className="get-started-btn">
              <span>Get Started</span>
              <FaArrowRight className="back-icon" />
            </NavLink>

            <div className="welcome-bottom-text">
              <span>Clean Water</span>
              <i>•</i>
              <span>Healthy Life</span>
              <i>•</i>
              <span>Better Tomorrow</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
