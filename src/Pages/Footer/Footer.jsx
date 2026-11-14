import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-left">
          <Link to="/blog" className="footer-link">
            Newsroom
          </Link>
          <span className="separator">|</span>
          <Link to="/TermsOfService" className="footer-link" target="_blank"
            rel="noopener noreferrer">
            Terms of Service
          </Link>
          <span className="separator">|</span>
          <Link to="/privacyPolicy" className="footer-link" target="_blank"
            rel="noopener noreferrer">
            Privacy Policy
          </Link>
        </div>

        <div className="footer-right">
          <p className="copyright">© {currentYear} Green Flyers Club. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;