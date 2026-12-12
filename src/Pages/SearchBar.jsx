import React, { useState, useEffect } from 'react'
import "../Pages/CSS/SearchBar.css"
import { FaSearch, FaStar, FaSnowflake, FaTint } from "react-icons/fa";
import { MdLocationOn } from "react-icons/md";
import { useNavigate, NavLink, useSearchParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import Footer from '../Components/Footer';
import { api } from '../services/api';

const SearchBar = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialSearch = searchParams.get("q") || "";
  const initialWater = searchParams.get("waterType") || "All";

  const [search, setSearch] = useState(initialSearch);
  const [waterType, setWaterType] = useState(initialWater);

  const defaultSuppliers = [
    {
      id: 1,
      name: "Mishra Water Supply",
      location: "Aliganj, Lucknow",
      distance: "1.3 km",
      water: "Both",
      price: 35,
      rating: 4.5
    },
    {
      id: 2,
      name: "Fresh Drop Water",
      location: "Gomti Nagar, Lucknow",
      distance: "2.5 km",
      water: "Normal",
      price: 25,
      rating: 4.8
    },
    {
      id: 3,
      name: "Aqua Pure",
      location: "Hazratganj, Lucknow",
      distance: "3.1 km",
      water: "Cold",
      price: 35,
      rating: 4.7
    },
    {
      id: 4,
      name: "Sky Water Services",
      location: "Indira Nagar, Lucknow",
      distance: "4.2 km",
      water: "Both",
      price: 30,
      rating: 4.6
    }
  ];

  const [suppliers, setSuppliers] = useState(defaultSuppliers);

  useEffect(() => {
    api.getSuppliers().then(data => {
      if (data && data.length > 0) {
        setSuppliers(data);
      }
    }).catch(() => {});
  }, []);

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
          {filteredSuppliers.length === 0 ? (
            <div className="empty-result">
              <div><FaTint style={{ fontSize: "34px", color: "#159bc5" }} /></div>
              <h3>No Supplier Found</h3>
              <p>Try another area or water type.</p>
            </div>
          ) : (
            filteredSuppliers.map((supplier) => (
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
                    <span className="supplier-rating">
                      <FaStar />
                      {supplier.rating}
                    </span>
                  </div>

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
