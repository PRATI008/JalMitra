import React, { useState, useEffect } from 'react';
import "../Components/CSS/Header.css";
import { IoMdNotificationsOutline, IoMdClose } from "react-icons/io";
import { FaRegUserCircle, FaCheckDouble } from "react-icons/fa";
import { NavLink, useNavigate } from 'react-router-dom';
import api from '../services/api';

const Header = () => {
  const navigate = useNavigate();
  const [showNotif, setShowNotif] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    let isMounted = true;
    api.getNotifications()
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setNotifications(data);
        }
      })
      .catch(() => {});
    return () => { isMounted = false; };
  }, [showNotif]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkAllRead = async () => {
    await api.markAllNotificationsRead();
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  return (
    <>
      <div className="header-outer">
        <NavLink to="/home" className="header-logo-link">
          <img src="/logo-bg.png" alt="JalMitra" />
        </NavLink>
        <div className="header-icons">
          <button 
            type="button" 
            className="notif-btn" 
            onClick={() => setShowNotif(!showNotif)}
            aria-label="Notifications"
          >
            <IoMdNotificationsOutline />
            {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
          </button>
          <NavLink to='/my-profile' className='profile-icon' aria-label="Profile">
            <FaRegUserCircle />
          </NavLink>
        </div>
      </div>

      {/* Notifications Drawer / Modal */}
      {showNotif && (
        <div className="notif-overlay" onClick={() => setShowNotif(false)}>
          <div className="notif-card" onClick={(e) => e.stopPropagation()}>
            <div className="notif-card-header">
              <div className="notif-card-title">
                <h3>Notifications</h3>
                {unreadCount > 0 && <span className="notif-pill">{unreadCount} new</span>}
              </div>
              <div className="notif-card-actions">
                {unreadCount > 0 && (
                  <button type="button" className="notif-read-btn" onClick={handleMarkAllRead}>
                    <FaCheckDouble /> Read all
                  </button>
                )}
                <button type="button" className="notif-close-btn" onClick={() => setShowNotif(false)}>
                  <IoMdClose />
                </button>
              </div>
            </div>

            <div className="notif-list">
              {notifications.length === 0 ? (
                <div className="notif-empty">
                  <p>No notifications yet</p>
                </div>
              ) : (
                notifications.map((item) => (
                  <div 
                    key={item.id} 
                    className={`notif-item ${!item.isRead ? 'unread' : ''}`}
                    onClick={() => {
                      setShowNotif(false);
                      if (item.orderId) {
                        navigate('/track-order', { state: { orderId: item.orderId } });
                      }
                    }}
                  >
                    <div className="notif-dot-wrap">
                      <span className={`notif-dot ${!item.isRead ? 'active' : ''}`}></span>
                    </div>
                    <div className="notif-body">
                      <h4>{item.title}</h4>
                      <p>{item.message}</p>
                      <span className="notif-time">{item.time}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
