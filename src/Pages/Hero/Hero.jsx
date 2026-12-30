import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import "./Hero.css";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import PlaneHeartImg from "../../assets/path/path2.png";
import PlaneLoopImg from "../../assets/path/path3.png";
// heroBg is now applied via CSS class 'hero-content-section-bg' for browser preload optimization

// Inline SVG components to prevent Rollup from hoisting massive react-icons packs statically
const FaTree = (props) => (
  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" {...props}>
    <path d="m12 19 7-7H5l7 7Z" fill="currentColor" opacity="0.1" />
    <path d="m12 19 7-7H5l7 7Z" />
    <path d="m12 12 5-5H7l5 5Z" fill="currentColor" opacity="0.15" />
    <path d="m12 12 5-5H7l5 5Z" />
    <path d="m12 5 3-3H9l3 3Z" fill="currentColor" opacity="0.2" />
    <path d="m12 5 3-3H9l3 3Z" />
    <path d="M12 19v3" />
  </svg>
);

const MdOutlineFlightTakeoff = (props) => (
  <svg stroke="currentColor" fill="none" strokeWidth="1.5" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.2em" width="1.2em" {...props}>
    <path d="M2 22h20" />
    <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L14 19v-5.5l8 2.5z" fill="currentColor" opacity="0.15" />
  </svg>
);

const GiPathDistance = (props) => (
  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.2em" width="1.2em" {...props}>
    <path d="m3 3 18 18" strokeDasharray="4" />
    <circle cx="3" cy="3" r="2.5" fill="currentColor" />
    <circle cx="21" cy="21" r="2.5" fill="currentColor" />
  </svg>
);

const MdOutlineCo2 = (props) => (
  <svg fill="currentColor" viewBox="0 0 24 24" height="1.2em" width="1.2em" {...props}>
    <path d="M8 9H6c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2v-2c0-1.1-.9-2-2-2zm0 4H6v-2h2v2zm6-4h-4v6h4v-2h-2v-1h2v-3zm6 2h-2v-1h2v-1h-3v4h2v1h-2v1h3v-3z" />
  </svg>
);

const Hero = ({ slides = [], loading }) => {
  // const [slides, setSlides] = useState([]); // Removed
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  // const [loading, setLoading] = useState(true); // Removed

  // 🔹 Fetch carousel from API - REMOVED
  /*
    useEffect(() => {
        const fetchCarousel = async () => {
            try {
                setLoading(true);
                const res = await getCarousel();

                const slidesFromApi = res.data.data
                    // ✅ only active slides
                    .filter(slide => slide.isActive === "true")
                    // ✅ sort by order ASC
                    .sort((a, b) => a.order - b.order);

                setSlides(slidesFromApi);
            } catch (err) {
                console.error("Carousel fetch failed", err);
            } finally {
                onLoaded?.();
                setLoading(false);
            }
        };

        fetchCarousel();
    }, []);
    */

  // 🔹 Auto play
  useEffect(() => {
    if (!isAutoPlaying || slides.length === 0) return;

    const timer = setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 20000);

    return () => clearTimeout(timer);
  }, [isAutoPlaying, currentSlide, slides.length]);

  if (loading) {
    return (
      <div className="hero-modern-wrapper">
        <section
          className="hero-content-section"
          style={{ height: "100vh", display: "flex", alignItems: "center" }}
        >
          <div className="container">
            <div className="flex flex-wrap -mx-3 items-center">
              <div className="w-full min-[992px]:w-1/2 shrink-0 px-3">
                <Skeleton
                  count={1}
                  height={60}
                  style={{ marginBottom: "20px" }}
                />
                <Skeleton count={2} height={20} />
                <Skeleton
                  count={1}
                  width={150}
                  height={40}
                  style={{ marginTop: "30px" }}
                />
              </div>
              <div className="w-full min-[992px]:w-1/2 shrink-0 px-3">
                <Skeleton height={400} />
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (!slides || slides.length === 0) {
    return null; // Or some empty state
  }

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div className="hero-modern-wrapper">
      {/* Hero Content */}
      <section
        className="hero-content-section hero-content-section-bg"
      >
        {/* Animated Background */}
        <div className="hero-animated-bg">
          <div className="floating-shapes">
            {/* <img src={BrushImg} alt="Green Brush" className="shape shape-brush" /> */}
            <img
              src={PlaneHeartImg}
              alt="Plane Heart Path"
              className="shape shape-plane-heart"
              loading="eager"
              width="200"
              height="200"
            />
            <img
              src={PlaneLoopImg}
              alt="Plane Loop Path"
              className="shape shape-plane-loop"
              loading="eager"
              width="200"
              height="200"
            />
          </div>
        </div>

        <div className="hero-slider-container container">
          {slides.map((slide, index) => (
            <div
              key={slide.id}
              className={`hero-slide ${index === currentSlide ? "active" : ""}`}
            >
              <div className="flex flex-wrap mx-0 min-[992px]:-mx-3 items-center h-full">
                {/* Text Content - Left Side */}
                <div className="w-full min-[992px]:w-1/2 shrink-0 px-0 min-[992px]:px-3 mt-4">
                  <div className="hero-text-content">
                    <h1 className="hero-title">{slide.title}</h1>
                    <p className="hero-subtitle mb-4 whitespace-pre-line">
                      {slide.subtitle}
                    </p>
                  </div>
                </div>

                {/* Image Content - Right Side */}
                <div className="w-full min-[992px]:w-1/2 shrink-0 px-0 min-[992px]:px-3">
                  <div className="hero-image-section lg:!pr-5">
                    <div className="hero-image-container">
                      <div
                        className="hero-image-wrapper"
                        style={{ borderColor: `var(--color-primary)` }}
                      >
                        {slide.image &&
                          String(slide.image).match(/\.(mp4|webm|ogg)$/i) ? (
                          <video
                            src={`${import.meta.env.VITE_IMAGE_API_URL}${slide.image}`}
                            className="hero-main-image max-w-full h-auto"
                            autoPlay
                            loop
                            muted
                            playsInline
                            // Preload first video
                            preload={index === 0 ? "auto" : "none"}
                            width="600"
                            height="400"
                          />
                        ) : (
                          <img
                            src={`${import.meta.env.VITE_IMAGE_API_URL}${slide.image}`}
                            alt={slide.title}
                            className="hero-main-image max-w-full h-auto"
                            loading={index === 0 ? "eager" : "lazy"}
                            fetchPriority={index === 0 ? "high" : "auto"}
                            decoding="sync"
                            width="600"
                            height="400"
                          />
                        )}
                      </div>


                      {slide.id === 1 && (
                        <div className="hero-floating-stats">
                          <div className="floating-stat stat-1">
                            {/* <div className="stat-icon">🌍</div> */}
                            <div className="stat-content">
                              <div className="stat-value start-value-1">2</div>
                              {/* <div className="stat-label">Travelers</div> */}
                            </div>
                          </div>
                          <div className="floating-stat stat-2">
                            <div className="stat-content">
                              <div className="stat-value start-value-2">5</div>
                            </div>
                          </div>
                          <div className="floating-stat stat-3">
                            <div className="stat-content">
                              <div className="stat-value start-value-3">4</div>
                            </div>
                          </div>
                          <div className="floating-stat stat-4">
                            <div className="stat-content">
                              <div className="stat-value start-value-4">8</div>
                            </div>
                          </div>
                        </div>
                      )}


                      {slide.id === 3 && (
                        <div className="hero-floating-stats">
                          <div className="floating-stat flight-1">
                            {/* <div className="stat-icon">🌍</div> */}
                            <div className="stat-content">
                              {/* <div className="stat-value start-value-1">20</div> */}

                              <ul className="path-ul">
                                <li>
                                  <div className="flex gap-1.5 text-black">
                                    <MdOutlineFlightTakeoff size={20} />
                                    <div className="stat-label">HYD → DEL</div>
                                  </div>
                                </li>

                                <li>
                                  <div className="flex gap-1.5 text-black">
                                    <GiPathDistance size={20} />
                                    <div className="stat-label">780 Miles</div>
                                  </div>
                                </li>

                                <li>
                                  <div className="flex gap-1.5 text-black">
                                    <MdOutlineCo2 size={22} />
                                    <div className="stat-label">100 kg CO₂</div>
                                  </div>
                                </li>
                              </ul>
                            </div>
                          </div>

                          <div className="floating-stat flight-2">
                            <ul className="path-ul">
                              <li>
                                <div className="flex gap-1.5 text-black">
                                  <MdOutlineFlightTakeoff size={20} />
                                  <div className="stat-label">MAA → CCU</div>
                                </div>
                              </li>

                              <li>
                                <div className="flex gap-1.5 text-black">
                                  <GiPathDistance size={20} />
                                  <div className="stat-label">1385 Miles</div>
                                </div>
                              </li>

                              <li>
                                <div className="flex gap-1.5 text-black">
                                  <MdOutlineCo2 size={20} />
                                  <div className="stat-label">237 kg CO₂</div>
                                </div>
                              </li>

                              <li>
                                <div className="flex gap-1.5 text-black">
                                  <FaTree size={20} className="blink-tree" />
                                  <div className="stat-label">
                                    Trees Planted 86
                                  </div>
                                </div>
                              </li>
                            </ul>
                          </div>

                          <div className="floating-stat flight-3">
                            <div className="stat-content">
                              <ul className="path-ul">
                                <li>
                                  <div className="flex gap-1.5 text-black">
                                    <MdOutlineFlightTakeoff size={20} />
                                    <div className="stat-label">BLR → BOM</div>
                                  </div>
                                </li>

                                <li>
                                  <div className="flex gap-1.5 text-black">
                                    <GiPathDistance size={20} />
                                    <div className="stat-label">517 Miles</div>
                                  </div>
                                </li>

                                <li>
                                  <div className="flex gap-1.5 text-black">
                                    <MdOutlineCo2 size={20} />
                                    <div className="stat-label">190 kg CO₂</div>
                                  </div>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Desktop Fixed Bottom Navigation Arrows */}
          <div className="hero-desktop-fixed-controls desktop-only-controls">
            <button className="hero-nav-btn" onClick={prevSlide} aria-label="Previous slide">
              <FontAwesomeIcon icon={faArrowLeft} />
            </button>
            <button className="hero-nav-btn" onClick={nextSlide} aria-label="Next slide">
              <FontAwesomeIcon icon={faArrowRight} />
            </button>
          </div>

          {/* Mobile Fixed Bottom Navigation Arrows */}
          <div className="hero-nav-controls mobile-only-controls">
            <button className="hero-nav-btn" onClick={prevSlide} aria-label="Previous slide">
              <FontAwesomeIcon icon={faArrowLeft} />
            </button>
            <button className="hero-nav-btn" onClick={nextSlide} aria-label="Next slide">
              <FontAwesomeIcon icon={faArrowRight} />
            </button>
          </div>
        </div>

        {/* Navigation Controls */}
      </section>
    </div>
  );
};

export default Hero;
