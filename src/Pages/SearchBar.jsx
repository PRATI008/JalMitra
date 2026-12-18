import React, { useState, useEffect } from 'react'
import "../Pages/CSS/SearchBar.css"
import { FaSearch, FaStar, FaSnowflake, FaTint } from "react-icons/fa";
import { MdLocationOn } from "react-icons/md";
import { useNavigate, NavLink, useSearchParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import Footer from '../Components/Footer';
import { api } from '../services/api';
import Skeleton from '../Components/Skeleton';
import "../Pages/Home.css";
import { detectLocation, getSavedLocation, sortByNearest } from '../utils/location';
import { showSuccess, showError } from '../utils/notify';

const SearchBar = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialSearch = searchParams.get("q") || "";
  const initialWater = searchParams.get("waterType") || "All";

  const [search, setSearch] = useState(initialSearch);
  const [waterType, setWaterType] = useState(initialWater);

  const [suppliers, setSuppliers] = useState(() => api.getCachedSuppliers());
  const [loading, setLoading] = useState(suppliers.length === 0);
  const [myLocation, setMyLocation] = useState(getSavedLocation);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    api.getSuppliers()
      .then((data) => {
        if (Array.isArray(data)) setSuppliers(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleCurrentLocation = async () => {
    setLocating(true);
    try {
      const found = await detectLocation();
      setMyLocation(found);
      setSearch("");
      showSuccess(`Showing suppliers near ${found.area}`);
    } catch (err) {
      showError(err.message);
    } finally {
      setLocating(false);
    }
  };

  const filteredSuppliers = suppliers.filter((supplier) => {
    const searchMatch =
      supplier.name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      supplier.location
        .toLowerCase()
        .includes(search.toLowerCase());

    const waterMatch =
      waterType === "All" ||
      supplier.water === waterType ||
      supplier.water === "Both";

    return searchMatch && waterMatch;
  }).sort((a, b) => b.rating - a.rating);

  const visibleSuppliers = myLocation
    ? sortByNearest(filteredSuppliers, myLocation)
    : filteredSuppliers;

  return (
    <>
      <div className="search-page">
        {/* TOP HEADER */}
        <div className="search-header">
          <button
            type="button"
            onClick={() => navigate("/home")}
            className="back-button"
            aria-label="Back"
          >
            <FiArrowLeft className="track-back" />
          </button>

          <h2>Search Suppliers</h2>
        </div>

        {/* SEARCH BAR */}
        <div className="search-input-box">
          <FaSearch />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by area or supplier name"
          />
        </div>

        <button type="button" className="use-location-btn" onClick={handleCurrentLocation} disabled={locating}>
          <MdLocationOn /> {locating ? "Fetching location..." : myLocation ? `Near ${myLocation.area}` : "Use current location"}
        </button>

        {/* FILTERS */}
        <div className="search-filters">
          <button
            className={waterType === "All" ? "filter-btn active" : "filter-btn"}
            onClick={() => setWaterType("All")}
          >
            All
          </button>

          <button
            className={waterType === "Cold" ? "filter-btn active" : "filter-btn"}
            onClick={() => setWaterType("Cold")}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <FaSnowflake /> Cold Water
          </button>

          <button
            className={waterType === "Normal" ? "filter-btn active" : "filter-btn"}
            onClick={() => setWaterType("Normal")}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <FaTint /> Normal Water
          </button>
        </div>

        {/* SUPPLIER COUNT */}
        <div className="result-title">
          <h3>Nearby Suppliers</h3>
          <span>{filteredSuppliers.length} found</span>
        </div>

        {/* SUPPLIER LIST */}
        <div className="search-supplier-list">
          {loading ? (
            <Skeleton count={4} />
          ) : visibleSuppliers.length === 0 ? (
            <div className="empty-result">
              <div><FaTint style={{ fontSize: "34px", color: "#159bc5" }} /></div>
              <h3>No Supplier Found</h3>
              <p>Try another area or water type.</p>
            </div>
          ) : (
            visibleSuppliers.map((supplier) => (
              <div className="search-supplier-card" key={supplier.id}>
                {/* IMAGE / ICON */}
                <div className="supplier-image">
                  <img
                    src={supplier.image || (supplier.water === "Cold" ? "/cold.png" : "/normal-water.png")}
                    alt={supplier.name}
                    onError={(e) => { e.target.src = supplier.water === "Cold" ? "/cold.png" : "/normal-water.png"; }}
                  />
                </div>

                {/* SUPPLIER INFORMATION */}
                <div className="search-supplier-info">
                  <div className="supplier-name-row">
                    <h3>{supplier.name}</h3>
                    {supplier.isAvailable === false ? (
                      <span style={{ fontSize: "10px", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: "#FEF2F2", color: "#B91C1C", border: "1px solid #FECACA" }}>
                        Unavailable
                      </span>
                    ) : (
                      <span className="supplier-rating">
                        <FaStar />
                        {supplier.rating}
                      </span>
                    )}
                  </div>
                  {supplier.isAvailable === false && (
                    <p style={{ margin: "4px 0", fontSize: "11px", color: "#B91C1C", fontWeight: 500 }}>
                      {supplier.unavailableMessage || "Currently unavailable — will resume supply soon."}
                    </p>
                  )}

                  <p className="supplier-location">
                    <MdLocationOn />
                    {supplier.distance}
                    {" • "}
                    {supplier.location}
                  </p>

                  <p className="supplier-water" style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                    {supplier.water === "Both"
                      ? <><FaSnowflake style={{ color: "#0a8fda" }} /> Cold + <FaTint style={{ color: "#0a8fda" }} /> Normal</>
                      : supplier.water === "Cold"
                        ? <><FaSnowflake style={{ color: "#0a8fda" }} /> Cold Water</>
                        : <><FaTint style={{ color: "#0a8fda" }} /> Normal Water</>
                    }
                  </p>

                  <p className="supplier-price">
                    ₹{supplier.price}
                    <span> / 20L</span>
                  </p>
                </div>

                {/* VIEW BUTTON */}
                <button
                  className="view-supplier-btn"
                  onClick={() => navigate(`/supplier/${supplier.id}`)}
                >
                  View
                </button>
              </div>
            ))
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default SearchBar;
