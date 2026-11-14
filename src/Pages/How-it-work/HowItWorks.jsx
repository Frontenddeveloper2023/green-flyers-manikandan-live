import React, { useState, useEffect, useRef } from "react";
import "./HowItWorks.css";
import { Link } from "react-router-dom";
import DynamicIcon from "../../components/DynamicIcon";
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getCta1Prefix } from "../../utils/prefixHelper";

const HowItWorks = ({ steps, title, cta, loading }) => {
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

  const safeSteps = Array.isArray(steps) ? steps : [];
  const maxIndex = Math.max(0, safeSteps.length - cardsToShow);

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [cardsToShow, maxIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  };

  // Drag / Touch Swipe Handlers (matching Section 3)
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

    const threshold = 50;
    if (dragOffset < -threshold) {
      handleNext();
    } else if (dragOffset > threshold) {
      handlePrev();
    }
    setDragOffset(0);

    setTimeout(() => {
      hasDraggedRef.current = false;
    }, 50);
  };

  const gapPx = 24;

  return (
    <section className="how-it-works-section">
      <div className="container">
        <div className="section-header" data-aos="fade-up">
          {loading ? (
            <Skeleton width={400} height={40} />
          ) : (
            <h1 className="section-title">
              {title || "Reimagining Voluntary Travel Offsets using Gamification"}
            </h1>
          )}
        </div>

        {/* Responsive Carousel matching Section 3 on mobile */}
        <div className="steps-carousel-wrapper">
          <div
            className="steps-slider-overflow"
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
              className="steps-slider-track"
              style={{
                transform: `translateX(calc(-${currentIndex} * (100% + ${gapPx}px) / ${cardsToShow} + ${dragOffset}px))`,
                transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)'
              }}
            >
              {loading ? (
                Array(4).fill(0).map((_, i) => (
                  <div
                    key={i}
                    className="step-card-slide"
                    style={{
                      flex: `0 0 calc((100% - ${(cardsToShow - 1) * gapPx}px) / ${cardsToShow})`,
                      maxWidth: `calc((100% - ${(cardsToShow - 1) * gapPx}px) / ${cardsToShow})`
                    }}
                  >
                    <div className="step-card">
                      <div className="card-header">
                        <Skeleton circle width={50} height={50} />
                      </div>
                      <div className="card-body">
                        <Skeleton count={1} height={24} style={{ marginBottom: 10 }} />
                        <Skeleton count={2} />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                safeSteps.map((step, index) => {
                  return (
                    <div
                      key={step.id || index}
                      className="step-card-slide"
                      style={{
                        flex: `0 0 calc((100% - ${(cardsToShow - 1) * gapPx}px) / ${cardsToShow})`,
                        maxWidth: `calc((100% - ${(cardsToShow - 1) * gapPx}px) / ${cardsToShow})`
                      }}
                      data-aos="fade-up"
                      data-aos-delay={index * 100}
                    >
                      <div className="step-card">
                        <div className="card-header">
                          <div className="step-icon" style={{ background: step.gradient }}>
                            <DynamicIcon name={step.icon} size={25} />
                          </div>
                          <div className="step-number">{String(index + 1).padStart(2, "0")}</div>
                        </div>

                        <div className="card-body">
                          <h3 className="step-title">{step.title}</h3>
                          <p className="step-description">{step.description || step.subtitle}</p>
                        </div>

                        <div className="card-footer">
                          <div
                            className="progress-bar"
                            style={{
                              width: `${((index + 1) / safeSteps.length) * 100}%`,
                              background: step.gradient,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Bottom Center Navigation Controls (Matching Section 3 Vendors exactly) */}
          {maxIndex > 0 && (
            <div className="vendors-bottom-nav">
              <button
                className="vendor-nav-arrow vendor-nav-arrow-prev"
                onClick={handlePrev}
                disabled={currentIndex === 0 || loading}
                aria-label="Previous step"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                className="vendor-nav-arrow vendor-nav-arrow-next"
                onClick={handleNext}
                disabled={currentIndex >= maxIndex || loading}
                aria-label="Next step"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>

      </div>
      {loading ? (
        <div className="full-width-cta">
          <div className="container">
            <Skeleton height={200} />
          </div>
        </div>
      ) : (
        cta && (
          <div className="full-width-cta" data-aos="fade-up">
            <div className="container">
              <div className="cta-content-green">
                <div className="cta-text">
                  <h1>{cta.title}</h1>
                  <p>{cta.description}</p>
                </div>
                <Link
                  to={`/${getCta1Prefix(cta?.button_name || cta?.button_text)}/login`}
                  className="cta-button-white text-decoration-none"
                >
                  {cta.button_name ||
                    cta.button_text ||
                    cta.buttonText ||
                    cta.btn_text ||
                    localStorage.getItem("cta1_button_name") ||
                    localStorage.getItem("cta1_button_text") ||
                    "Get Started Today"}
                </Link>
              </div>
            </div>
          </div>
        )
      )}
    </section>

  );
};

export default HowItWorks;

