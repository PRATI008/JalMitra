import React from "react";
import { useEffect } from "react";
import "../Pages/Splash.css"
import { useNavigate } from "react-router-dom"

function Splash() {
    const navigate = useNavigate();

    useEffect(() => {
        // Agar user already logged in hai to seedha home pe bhejo
        const isLoggedIn = localStorage.getItem("jalmitraLogin") === "true";
        const hasUser = localStorage.getItem("jalmitraUser");

        const dest = (isLoggedIn && hasUser) ? "/home" : "/welcome";
        const timer = setTimeout(() => {
            navigate(dest, { replace: true });
        }, 2500);

        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <>
            <div
                className="splash"
                onClick={() => {
                    const isLoggedIn = localStorage.getItem("jalmitraLogin") === "true";
                    const hasUser = localStorage.getItem("jalmitraUser");
                    navigate((isLoggedIn && hasUser) ? "/home" : "/welcome", { replace: true });
                }}
                style={{ cursor: "pointer" }}
            >
                <video
                    className="splash-video"
                    autoPlay
                    muted
                    loop
                    playsInline
                >
                    <source src="/spalash-bg.mp4" type="video/mp4" />
                </video>
                <div className="splash-overlay"></div>

                <div className="splash-content">
                    <img src="/logo.png" alt="JalMitra Logo" className="splash-logo" />
                    <div className="loading">
                    </div>
                </div>

            </div>
        </>
    )
}
export default Splash;
