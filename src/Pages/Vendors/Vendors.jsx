import React, { useEffect, useState,useRef } from "react";
import "./Vendors.css";
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { MapPin, ChevronLeft, ChevronRight } from "lucide-react";

const getLogoUrl = (logo) => {
    if (!logo) return "";
    if (logo.startsWith("http://") || logo.startsWith("https://")) {
        return logo;
    }
    let cleanLogo = logo;
    if (cleanLogo.startsWith("public/")) {
        cleanLogo = cleanLogo.substring(7);
    }
    if (cleanLogo.startsWith("/storage/")) {
        cleanLogo = cleanLogo.substring(9);
    }
    const baseUrl = import.meta.env.VITE_IMAGE_API_URL || "";
    const formattedBase = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
    const formattedLogo = cleanLogo.startsWith("/") ? cleanLogo.substring(1) : cleanLogo;
    return `${formattedBase}${formattedLogo}`;
};

const formatVendorLocation = (state, country) => {
    let rawState = (state || "").trim();
    let rawCountry = (country || "India").trim();

    if (!rawState) {
        return rawCountry;
    }

    // Clean up trailing duplicate ', India' or ',India' if state string already ends with it
    rawState = rawState.replace(/,\s*India$/i, "").trim();

    // If rawState already includes "India" (e.g. "All Over India"), return it directly without appending country
    if (/india/i.test(rawState)) {
        return rawState;
    }

    return `${rawState}${rawCountry ? `, ${rawCountry}` : ""}`;
};

const getProjectUrl = (vendor) => {
    const url = vendor?.projectUrl || vendor?.project_url || vendor?.ProjectURL;
    if (!url || typeof url !== "string") return null;
    const trimmed = url.trim();
    if (!trimmed) return null;
    if (/^https?:\/\//i.test(trimmed)) {
        return trimmed;
    }
    return `https://${trimmed}`;
};

const VendorLogo = ({ vendor }) => {
    const [imgError, setImgError] = useState(false);
    const [loaded, setLoaded] = useState(false);

    if (!vendor.logo || imgError) {
        return (
            <div className="vendor-logo-fallback-char">
                {vendor.name?.charAt(0)}
            </div>
        );
    }

    return (
        <img
            src={getLogoUrl(vendor.logo)}
            alt={`${vendor.name} logo`}
            className={`vendor-logo-img ${loaded ? "loaded" : ""}`}
            onError={() => setImgError(true)}
            onLoad={() => setLoaded(true)}
            loading="lazy"
        />
    );
};

const Vendors = ({ vendors = [], vendorContent, loading }) => {
    const title = vendorContent?.title || "";
    const description = vendorContent?.description || "";

    const [currentIndex, setCurrentIndex] = useState(0);
    const [cardsToShow, setCardsToShow] = useState(4);

    // Touch & Mouse Drag Swiping State
    const [dragOffset, setDragOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const startXRef = useRef(0);
    const isMouseDownRef = useRef(false);
    const hasDraggedRef = useRef(false);

    useEffect(() => {
        const updateCardsToShow = () => {
            if (window.innerWidth < 640) {
                setCardsToShow(1);
            } else if (window.innerWidth < 1024) {
                setCardsToShow(2);
            } else {
                setCardsToShow(4);
            }
        };
        updateCardsToShow();
        window.addEventListener("resize", updateCardsToShow);
        return () => window.removeEventListener("resize", updateCardsToShow);
    }, []);

    useEffect(() => {
        setCurrentIndex(0);
    }, [vendors]);

    const safeVendors = Array.isArray(vendors) ? vendors : [];
    const maxIndex = Math.max(0, safeVendors.length - cardsToShow);

    const handlePrev = () => {
        setCurrentIndex((prev) => Math.max(0, prev - 1));
    };

    const handleNext = () => {
        setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
    };

    // Drag / Touch Swipe Handlers
    const handleDragStart = (e) => {
        isMouseDownRef.current = true;
        setIsDragging(true);
        hasDraggedRef.current = false;
        startXRef.current = e.touches ? e.touches[0].clientX : e.clientX;
    };

    const handleDragMove = (e) => {
        if (!isMouseDownRef.current) return;
        const currentX = e.touches ? e.touches[0].clientX : e.clientX;
        const diff = currentX - startXRef.current;
        if (Math.abs(diff) > 6) {
            hasDraggedRef.current = true;
        }
        setDragOffset(diff);
    };

    const handleDragEnd = () => {
        if (!isMouseDownRef.current) return;
        isMouseDownRef.current = false;
        setIsDragging(false);

        const threshold = 50; // Drag threshold to trigger slide change
        if (dragOffset < -threshold) {
            handleNext();
        } else if (dragOffset > threshold) {
            handlePrev();
        }
        setDragOffset(0);

        // Reset hasDragged after any click event in current cycle
        setTimeout(() => {
            hasDraggedRef.current = false;
        }, 50);
    };

    const handleLinkClick = (e) => {
        if (hasDraggedRef.current) {
            e.preventDefault();
            e.stopPropagation();
        }
    };

    const gapPx = 24;

    return (
        <section className="vendors-section">
            <div className="container">
                <div className="section-header" data-aos="fade-up">
                    <h2 className="section-title">{title}</h2>
                    <p className="section-subtitle">{description}</p>
                </div>

                <div className="vendors-carousel-wrapper">
                    <div
                        className="vendors-slider-overflow"
                        onMouseDown={handleDragStart}
                        onMouseMove={handleDragMove}
                        onMouseUp={handleDragEnd}
                        onMouseLeave={handleDragEnd}
                        onTouchStart={handleDragStart}
                        onTouchMove={handleDragMove}
                        onTouchEnd={handleDragEnd}
                        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
                    >
                        <div
                            className="vendors-slider-track"
                            style={{
                                transform: `translateX(calc(-${currentIndex} * (100% + ${gapPx}px) / ${cardsToShow} + ${dragOffset}px))`,
                                transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)'
                            }}
                        >
                            {loading ? (
                                Array(4).fill(0).map((_, i) => (
                                    <div
                                        key={i}
                                        className="vendor-card-slide"
                                        style={{
                                            flex: `0 0 calc((100% - ${(cardsToShow - 1) * gapPx}px) / ${cardsToShow})`
                                        }}
                                    >
                                        <div className="vendor-card">
                                            <div className="vendor-card-header">
                                                <Skeleton circle width={60} height={60} />
                                                <Skeleton width={80} height={25} />
                                            </div>
                                            <div className="vendor-card-body">
                                                <Skeleton count={1} height={28} style={{ marginBottom: 10 }} />
                                                <Skeleton count={1} height={18} style={{ marginBottom: 15 }} />
                                                <Skeleton count={3} style={{ marginBottom: 5 }} />
                                            </div>
                                            <div className="vendor-projects-section">
                                                <Skeleton width={100} height={15} style={{ marginBottom: 10 }} />
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <Skeleton width={80} height={24} />
                                                </div>
                                            </div>
                                            <Skeleton height={45} style={{ borderRadius: '12px' }} />
                                        </div>
                                    </div>
                                ))
                            ) : (
                                safeVendors.map((vendor, index) => {
                                    const projectList = Array.isArray(vendor.projects)
                                        ? vendor.projects
                                        : typeof vendor.projects === "string"
                                            ? JSON.parse(vendor.projects || "[]")
                                            : [];
                                    const projectUrl = getProjectUrl(vendor);

                                    return (
                                        <div
                                            key={vendor.id || index}
                                            className="vendor-card-slide"
                                            style={{
                                                flex: `0 0 calc((100% - ${(cardsToShow - 1) * gapPx}px) / ${cardsToShow})`
                                            }}
                                        >
                                            <div className="vendor-card">
                                                {/* Centered Circular Logo Container */}
                                                {projectUrl ? (
                                                    <a
                                                        href={projectUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="vendor-logo-container vendor-logo-link"
                                                        onClick={handleLinkClick}
                                                        title={`Visit ${vendor.name}`}
                                                        aria-label={`Visit ${vendor.name} website`}
                                                    >
                                                        <VendorLogo vendor={vendor} />
                                                    </a>
                                                ) : (
                                                    <div className="vendor-logo-container">
                                                        <VendorLogo vendor={vendor} />
                                                    </div>
                                                )}

                                                {/* Centered Details */}
                                                <div className="vendor-card-body">
                                                    <h3 className="vendor-card-title">
                                                        {projectUrl ? (
                                                            <a
                                                                href={projectUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="vendor-title-link"
                                                                onClick={handleLinkClick}
                                                                title={`Visit ${vendor.name}`}
                                                            >
                                                                {vendor.name}
                                                            </a>
                                                        ) : (
                                                            vendor.name
                                                        )}
                                                    </h3>
                                                     <div className="vendor-location">
                                                        <MapPin size={16} color="#22c55e" className="vendor-location-icon" />
                                                        <span>
                                                            {formatVendorLocation(vendor.state, vendor.country)}
                                                        </span>
                                                    </div>
                                                    <div className="vendor-location-line"></div>
                                                    <p className="vendor-card-description">{vendor.description}</p>
                                                </div>

                                                {/* Product Types Section */}
                                                {projectList.length > 0 && (
                                                    <div className="vendor-projects-section">
                                                        <span className="vendor-projects-label">Project type</span>
                                                        <div className="vendor-project-tags">
                                                            {projectList.map((project, idx) => (
                                                                <span key={idx} className="vendor-project-tag">
                                                                    {project}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Bottom Center Navigation Controls */}
                    <div className="vendors-bottom-nav">
                        <button
                            className="vendor-nav-arrow vendor-nav-arrow-prev"
                            onClick={handlePrev}
                            disabled={currentIndex === 0 || loading || maxIndex === 0}
                            aria-label="Previous card"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <button
                            className="vendor-nav-arrow vendor-nav-arrow-next"
                            onClick={handleNext}
                            disabled={currentIndex >= maxIndex || loading || maxIndex === 0}
                            aria-label="Next card"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Vendors;
