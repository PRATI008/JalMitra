import React, { useState, useEffect } from 'react';
import "../Pages/CSS/CustomerDetails.css";
import { FiArrowLeft } from "react-icons/fi";
import { MdMyLocation, MdSave } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { showError, showSuccess, showWarning } from "../utils/notify";
import api from "../services/api";
import { detectLocation } from "../utils/location";

const CustomerDetails = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [location, setLocation] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("jalmitraUser");
    if (saved) {
      try {
        const user = JSON.parse(saved);
        if (user.name) setName(user.name);
        if (user.mobile) setMobile(user.mobile);
        if (user.address) setAddress(user.address);
        if (user.location) setLocation(user.location);
      } catch (e) {}
    }
  }, []);

  const getCurrentLocation = async () => {
    try {
      const found = await detectLocation();
      setLocation(found.area);
      setAddress(found.address);
      showSuccess(`Location captured: ${found.area}`);
    } catch (err) {
      showError(err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || !mobile.trim()) {
      showWarning("Please enter your Name and Mobile Number.");
      return;
    }

    setSaving(true);
    const updatedUser = {
      name: name.trim(),
      mobile: mobile.trim(),
      address: address.trim(),
      location: location.trim()
    };

    try {
      await api.updateProfile(updatedUser.mobile, updatedUser);
      localStorage.setItem("jalmitraUser", JSON.stringify(updatedUser));
      localStorage.setItem("jalmitraLogin", "true");

      showSuccess("Your profile information has been updated successfully.");
      navigate("/my-profile");
    } catch (err) {
      showError(err.message || "Failed to save details.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="customer-page">
      <div className="customer-header">
        <button type="button" className="customer-back" onClick={() => navigate("/my-profile")}>
          <FiArrowLeft />
        </button>
        <h2>Customer Details</h2>
      </div>

      <div className="customer-form-outer">
        <div className="customer-card-header">
          <h2>My Profile Information</h2>
          <p>Fill in your valid delivery and contact details</p>
        </div>

        <form className="customer-form-inner" onSubmit={handleSave}>
          <div className="form-group">
            <label>Full Name *</label>
            <input 
              type="text" 
              placeholder="Enter your full name" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required 
            />
          </div>

          <div className="form-group">
            <label>Phone Number *</label>
            <input 
              type="tel" 
              placeholder="Enter 10-digit mobile number" 
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              required 
            />
          </div>

          <div className="form-group">
            <label>Address / Landmark</label>
            <textarea
              placeholder="House/Flat No., Street, Landmark"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Area / Location</label>
            <input 
              type="text"
              value={location}
              placeholder="e.g. Aliganj, Lucknow"
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <button type="button" className="location-btn" onClick={getCurrentLocation}>
            <MdMyLocation /> Use Current Location
          </button>

          <button type="submit" className="save-customer-btn" disabled={saving}>
            <MdSave /> {saving ? "Saving..." : "Save Details"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CustomerDetails;