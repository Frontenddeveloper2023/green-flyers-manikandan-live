import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faNewspaper,
  faHammer,
  faArrowLeft,
  faLeaf,
  faPlaneDeparture,
  faBell,
} from "@fortawesome/free-solid-svg-icons";
import "./GreenSkies.css";

const GreenSkies = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = "Green Skies Newsroom | Green Flyers Club";
  }, []);

  return (
    <div className="greenskies-wrapper">
      <div className="greenskies-container">
        {/* Status Badge */}
        <div className="greenskies-badge">
          <span className="greenskies-pulse"></span>
          <FontAwesomeIcon icon={faHammer} className="me-1" />
          <span>Under Construction • Coming Soon</span>
        </div>

        {/* Heading */}
        <h1 className="greenskies-title">Green Skies Newsroom</h1>

        {/* Subtitle */}
        <p className="greenskies-subtitle">
          We are currently preparing an exclusive space dedicated to sustainable
          aviation news, carbon offset project stories, industry trends, and
          eco-travel updates from the Green Flyers Club community.
        </p>

        {/* Teaser Preview Cards */}
        <div className="greenskies-cards-grid">
          <div className="greenskies-card">
            <div className="greenskies-card-icon">
              <FontAwesomeIcon icon={faNewspaper} />
            </div>
            <h4>Aviation Insights</h4>
            <p>
              In-depth articles and thought leadership on sustainable aviation
              fuels, efficiency, and flight emissions reduction.
            </p>
          </div>

          <div className="greenskies-card">
            <div className="greenskies-card-icon">
              <FontAwesomeIcon icon={faLeaf} />
            </div>
            <h4>Sustainability Stories</h4>
            <p>
              Spotlights on verified carbon credit projects, reforestation
              drives, and real-world environmental impact reports.
            </p>
          </div>

          <div className="greenskies-card">
            <div className="greenskies-card-icon">
              <FontAwesomeIcon icon={faPlaneDeparture} />
            </div>
            <h4>Club Announcements</h4>
            <p>
              Be the first to hear about new airline integrations, vendor
              partnerships, and community green milestones.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="greenskies-actions">
          <Link to="/" className="greenskies-btn-primary">
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Back to Home</span>
          </Link>
          <Link to="/login" className="greenskies-btn-outline">
            <FontAwesomeIcon icon={faBell} />
            <span>Get Started / Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default GreenSkies;

