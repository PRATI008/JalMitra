import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { FiArrowLeft } from "react-icons/fi";
import { FaMoneyBillWave, FaSnowflake, FaTint, FaCalendarAlt, FaClock, FaCheckCircle, FaRegCircle } from "react-icons/fa";
import { FaCreditCard, FaTruck } from "react-icons/fa6";

import Swal from "sweetalert2";
import api from "../services/api";

import "../Pages/CSS/MyPayment.css";


const MyPayment = () => {

  const navigate = useNavigate();
  const location = useLocation();

  // Payment page par SupplierDetails se jo data aaya hai
  const orderData = location.state;


  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [upiId, setUpiId] = useState("");
  const [placing, setPlacing] = useState(false);


  // ==========================================
  // ORDER DATA NAHI MILA
  // ==========================================

  if (!orderData) {

    return (

      <div className="payment-error">

        <h2>Order Details Not Found</h2>

        <button
          onClick={() => navigate("/home")}
        >
          Go to Home
        </button>

      </div>

    );

  }


  // ==========================================
  // ORDER DATA
  // ==========================================

  const {
    supplier,
    waterType,
    quantity,
    totalPrice,
    userDetails,

    // Pre Booking data
    deliveryType,
    bookingDate,
    bookingTime

  } = orderData;


  // ==========================================
  // ORDER PLACE FUNCTION
  // ==========================================

  const handleOrder = async () => {
    if (placing) return;

    if (paymentMethod === "online" && !upiId.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Enter UPI ID",
        text: "Please enter your UPI ID (e.g. name@upi) to complete online payment.",
        confirmButtonColor: "#159bc5"
      });
      return;
    }

    setPlacing(true);

    const newOrderPayload = {
      supplier,
      waterType,
      quantity,
      totalPrice,
      userDetails,
      paymentMethod,
      paymentStatus: paymentMethod === "online" ? "Paid" : "Pending",
      upiId: paymentMethod === "online" ? upiId.trim() : null,
      deliveryType: deliveryType || "now",
      bookingDate: deliveryType === "prebook" ? bookingDate : null,
      bookingTime: deliveryType === "prebook" ? bookingTime : null,
      status: "Placed",
      orderDate: new Date().toLocaleDateString("en-IN"),
      orderTime: new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    let placedOrder = null;
    try {
      placedOrder = await api.createOrder(newOrderPayload);
    } catch (err) {
      console.log("Backend order sync failed:", err);
      placedOrder = {
        ...newOrderPayload,
        orderId: `JM${Date.now().toString().slice(-8)}`
      };
    }

    localStorage.setItem("jalmitraOrder", JSON.stringify(placedOrder));

    if (userDetails) {
      try {
        const prevUser = JSON.parse(localStorage.getItem("jalmitraUser") || "{}");
        localStorage.setItem("jalmitraUser", JSON.stringify({ ...prevUser, ...userDetails }));
      } catch (e) {
        localStorage.setItem("jalmitraUser", JSON.stringify(userDetails));
      }
    }

    setPlacing(false);

    Swal.fire({
      icon: "success",
      title:
        deliveryType === "prebook"
          ? "Pre-Booking Successful!"
          : paymentMethod === "online"
            ? "Payment & Order Confirmed!"
            : "Order Placed!",
      text:
        deliveryType === "prebook"
          ? `Your water delivery is booked for ${bookingDate} at ${bookingTime}.`
          : `Order #${placedOrder.orderId} has been placed successfully.`,
      confirmButtonText: "OK",
      confirmButtonColor: "#159bc5",
      width: "340px",
      customClass: {
        popup: "jalmitra-alert",
        title: "jalmitra-alert-title",
        htmlContainer: "jalmitra-alert-text",
        confirmButton: "jalmitra-alert-button"
      }
    }).then(() => {
      navigate("/order-comfirmation", {
        state: placedOrder
      });
    });
  };


  // ==========================================
  // UI
  // ==========================================

  return (

    <>

      {/* =====================================
          HEADER
      ====================================== */}

      <div className="payment-header">

        <button
          onClick={() => navigate(-1)}
          className="payment-back-btn"
        >

          <FiArrowLeft />

        </button>


        <h2>
          Payment
        </h2>

      </div>



      <div className="payment-page">


        {/* =====================================
            ORDER SUMMARY
        ====================================== */}

        <div className="payment-section">

          <h3>
            Order Summary
          </h3>


          <div className="payment-summary">


            {/* Supplier */}

            <div className="summary-row">

              <span>
                Supplier
              </span>

              <strong>
                {supplier.name}
              </strong>

            </div>



            {/* Water Type */}

            <div className="summary-row">

              <span>
                Water Type
              </span>

              <strong style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>

                {waterType === "Cold"
                  ? <><FaSnowflake style={{ color: "#159bc5" }} /> Cold Water</>
                  : <><FaTint style={{ color: "#159bc5" }} /> Normal Water</>}

              </strong>

            </div>



            {/* Quantity */}

            <div className="summary-row">

              <span>
                Quantity
              </span>

              <strong>
                {quantity} × 20L
              </strong>

            </div>



            {/* Price */}

            <div className="summary-row">

              <span>
                Price
              </span>

              <strong>
                ₹{supplier.price} / 20L
              </strong>

            </div>



            {/* =================================
                DELIVERY TYPE
            ================================== */}

            <div className="summary-row">

              <span>
                Delivery Type
              </span>

              <strong style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>

                {deliveryType === "prebook"
                  ? <><FaCalendarAlt style={{ color: "#159bc5" }} /> Pre-Booked</>
                  : <><FaTruck style={{ color: "#159bc5" }} /> Deliver Now</>}

              </strong>

            </div>



            {/* =================================
                PRE BOOK DATE
            ================================== */}

            {deliveryType === "prebook" && (

              <>

                <div className="summary-row">

                  <span>
                    Delivery Date
                  </span>

                  <strong style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    <FaCalendarAlt style={{ color: "#159bc5" }} /> {bookingDate}
                  </strong>

                </div>



                <div className="summary-row">

                  <span>
                    Delivery Time
                  </span>

                  <strong style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                    <FaClock style={{ color: "#159bc5" }} /> {bookingTime}
                  </strong>

                </div>

              </>

            )}



            {/* =================================
                TOTAL
            ================================== */}

            <div className="summary-total">

              <span>
                Total Amount
              </span>

              <strong>
                ₹{totalPrice}
              </strong>

            </div>


          </div>

        </div>



        {/* =====================================
            DELIVERY DETAILS
        ====================================== */}

        <div className="payment-section">

          <h3>
            Delivery Details
          </h3>


          <div className="delivery-card">


            <h4>
              {userDetails?.name || "Customer"}
            </h4>


            <p>

              <strong>
                Mobile:
              </strong>{" "}

              {userDetails?.mobile ||
                "Not available"}

            </p>


            <p>

              <strong>
                Address:
              </strong>{" "}

              {userDetails?.address ||
                "Not available"}

            </p>


            <p>

              <strong>
                Location:
              </strong>{" "}

              {userDetails?.location ||
                "Not available"}

            </p>


            {/* Current Location */}

            {userDetails?.currentLocation && (

              <p>

                <strong>
                  Current Location:
                </strong>{" "}

                {userDetails.currentLocation}

              </p>

            )}

          </div>

        </div>



        {/* =====================================
            PAYMENT METHOD
        ====================================== */}

        <div className="payment-section">

          <h3>
            Select Payment Method
          </h3>



          {/* =================================
              CASH ON DELIVERY
          ================================== */}

          <button

            type="button"

            className={
              paymentMethod === "cod"
                ? "payment-method active"
                : "payment-method"
            }

            onClick={() =>
              setPaymentMethod("cod")
            }

          >

            <div className="payment-icon">

              <FaMoneyBillWave />

            </div>


            <div className="payment-method-info">

              <strong>
                Cash on Delivery
              </strong>

              <span>
                Pay when your water is delivered
              </span>

            </div>


            <div className="payment-radio">

              {paymentMethod === "cod"
                ? <FaCheckCircle style={{ color: "#159bc5" }} />
                : <FaRegCircle style={{ color: "#9aabb1" }} />}

            </div>

          </button>



          {/* =================================
              ONLINE PAYMENT
          ================================== */}

          <button

            type="button"

            className={
              paymentMethod === "online"
                ? "payment-method active"
                : "payment-method"
            }

            onClick={() =>
              setPaymentMethod("online")
            }

          >

            <div className="payment-icon">

              <FaCreditCard />

            </div>


            <div className="payment-method-info">

              <strong>
                Online Payment
              </strong>

              <span>
                UPI, Card or Net Banking
              </span>

            </div>


            <div className="payment-radio">

              {paymentMethod === "online"
                ? <FaCheckCircle style={{ color: "#159bc5" }} />
                : <FaRegCircle style={{ color: "#9aabb1" }} />}

            </div>

          </button>

          {paymentMethod === "online" && (
            <div style={{ marginTop: "12px", padding: "12px", background: "#f4fafd", borderRadius: "10px", border: "1px solid #d4ecf5" }}>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#164b63", marginBottom: "6px" }}>
                Enter UPI ID (GPay / PhonePe / Paytm) *
              </label>
              <input
                type="text"
                placeholder="e.g. rahul@okaxis"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid #cce3ec", outline: "none", fontSize: "13px" }}
              />
            </div>
          )}

        </div>



        {/* =====================================
            BOTTOM PAYMENT
        ====================================== */}

        <div className="payment-bottom">


          <div className="final-price">

            <span>
              Total Payable
            </span>

            <strong>
              ₹{totalPrice}
            </strong>

          </div>



          <button
            type="button"
            className="order-now-btn"
            onClick={handleOrder}
            disabled={placing}
          >
            {placing
              ? "Processing..."
              : deliveryType === "prebook"
                ? "Pre-Book Order"
                : paymentMethod === "online"
                  ? `Pay ₹${totalPrice} & Order`
                  : "Order Now"}
          </button>


        </div>


      </div>

    </>

  );

};


export default MyPayment;