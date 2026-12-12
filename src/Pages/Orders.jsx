import React, { useEffect, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { FaBoxOpen, FaTruck } from "react-icons/fa";
import { FiArrowLeft } from "react-icons/fi";
import { MdLocationOn } from "react-icons/md";
import Swal from "sweetalert2";
import "./CSS/Orders.css";
import Footer from "../Components/Footer";
import api from "../services/api";

const Order = () => {

  const navigate = useNavigate();

  const [orders, setOrders] = useState(() => {
    try {
      const list = JSON.parse(localStorage.getItem("jalmitraOrders") || "[]");
      if (Array.isArray(list) && list.length > 0) return list;
      const savedOrder = localStorage.getItem("jalmitraOrder");
      return savedOrder ? [JSON.parse(savedOrder)] : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    let active = true;
    const user = JSON.parse(localStorage.getItem("jalmitraUser") || "{}");
    const params = user.mobile ? { mobile: user.mobile } : {};
    api.getOrders(params)
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setOrders(data);
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const handleCancelOrder = async (orderId) => {
    const result = await Swal.fire({
      title: "Cancel Order?",
      text: "Are you sure you want to cancel this water order?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e65b63",
      cancelButtonColor: "#71869A",
      confirmButtonText: "Yes, Cancel Order"
    });

    if (result.isConfirmed) {
      try {
        await api.cancelOrder(orderId, "Cancelled by customer");
        setOrders(prev => prev.map(o => o.orderId === orderId ? { ...o, status: "Cancelled" } : o));
        Swal.fire({
          icon: "success",
          title: "Order Cancelled",
          text: "Your order has been cancelled.",
          confirmButtonColor: "#159bc5",
          timer: 1500,
          showConfirmButton: false
        });
      } catch (err) {
        Swal.fire({
          icon: "error",
          title: "Cancel Failed",
          text: err.message || "Failed to cancel order",
          confirmButtonColor: "#159bc5"
        });
      }
    }
  };

  // Agar order nahi hai
  if (!orders || orders.length === 0) {

    return (
      <>
        <div className="order-header">

          <NavLink to="/home">
            <FiArrowLeft className="order-back" />
          </NavLink>

          <h2>My Orders</h2>

        </div>


        <div className="order-page">

          <div className="empty-order">

            <div className="empty-order-icon">
              <FaBoxOpen />
            </div>

            <h2>No Orders Yet</h2>

            <p>
              You haven't placed any water order yet.
            </p>

            <button
              onClick={() => navigate("/search-bar")}
            >
              Find Water
            </button>

          </div>

        </div>

        <Footer />
      </>
    );
  }


  return (
    <>

      <div className="order-page">

        {/* Header */}

        <div className="order-header">

          <NavLink to="/home">
            <FiArrowLeft className="order-back" />
          </NavLink>

          <h2>My Orders</h2>

        </div>

        {orders.map((order, idx) => (
          <div className="order-card" key={order.orderId || idx}>

            {/* Order Top */}

            <div className="order-card-top">

              <div>

                <span>Order ID</span>

                <strong>
                  {order.orderId}
                </strong>

              </div>


              <div className={`order-status status-${(order.status || 'placed').toLowerCase().replace(/\s+/g, '-')}`}>

                {order.status}

              </div>

            </div>



            {/* Supplier */}

            <div className="order-supplier">

              <h3>
                {order.supplier?.name || "Water Supplier"}
              </h3>

              <p>

                <MdLocationOn />

                {order.supplier?.location || "Lucknow"}

              </p>

            </div>



            {/* Water Details */}

            <div className="order-details">


              <div>

                <span>Water Type</span>

                <strong>

                  {order.waterType === "Cold"
                    ? "Cold Water"
                    : "Normal Water"}

                </strong>

              </div>



              <div>

                <span>Quantity</span>

                <strong>

                  {order.quantity} × 20L

                </strong>

              </div>



              <div>

                <span>Total Amount</span>

                <strong className="order-total">

                  ₹{order.totalPrice}

                </strong>

              </div>


            </div>



            {/* Delivery Type */}

            <div className="order-delivery-type">

              <span>Delivery Type</span>


              {order.deliveryType === "prebook" ? (

                <strong className="prebook-badge">

                  Pre-Booked

                </strong>

              ) : (

                <strong className="now-badge" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>

                  <FaTruck /> Deliver Now

                </strong>

              )}

            </div>



            {/* Pre Booking Details */}

            {order.deliveryType === "prebook" && (

              <div className="prebook-details">


                <div>

                  <span>Delivery Date</span>

                  <strong>

                     {order.bookingDate}

                  </strong>

                </div>


                <div>

                  <span>Delivery Time</span>

                  <strong>

                    ⏰ {order.bookingTime}

                  </strong>

                </div>


              </div>

            )}



            {/* Track Order */}

            <button

              className="order-track-btn"

              onClick={() => {

                navigate("/track-order", {
                  state: order
                });

              }}

            >

              <FaTruck />

              Track Order

            </button>



            {/* View Details */}

            <button

              className="order-details-btn"

              onClick={() => {

                navigate("/order-comfirmation", {
                  state: order
                });

              }}

            >

              View Order Details

            </button>

            {/* Cancel Button */}
            {order.status !== "Delivered" && order.status !== "Cancelled" && (
              <button
                type="button"
                className="order-cancel-btn"
                onClick={() => handleCancelOrder(order.orderId)}
              >
                Cancel Order
              </button>
            )}

          </div>
        ))}

      </div>


      <Footer />

    </>
  );
};

export default Order;