// PublicLayout.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import Header from "../Pages/Header/Header";
import Footer from "../Pages/Footer/Footer";

const PublicLayout = () => {
  return (
    <>
      <Header />
      <div className="public-layout-main">
        <Outlet />
      </div>
      <Footer />
    </>
  );
};

export default PublicLayout;
