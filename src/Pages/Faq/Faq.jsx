import React, { useState } from "react";
import { Plus as FaPlus, Minus as FaMinus } from "lucide-react";
// import * as FaIcons from "react-icons/fa";
import "./Faq.css";
// import { getFAQ, getFAQVisual } from "../...../ReduxmanageHome"; // Removed
import DynamicIcon from "../../components/DynamicIcon";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const Faq = ({ faqData = [], visual, title, description, loading }) => {
  const [activeIndex, setActiveIndex] = useState(null);
  // const [faqData, setFaqData] = useState([]); // Removed
  // const [visual, setVisual] = useState(null); // Removed

  // useEffect(() => {
  //   fetchFaqData();
  // }, []);

  // const fetchFaqData = async () => {
  //   try {
  //     const [faqRes, visualRes] = await Promise.all([
  //       getFAQ(),
  //       getFAQVisual(),
  //     ]);

  //     if (faqRes?.status) {
  //       const activeFaqs = faqRes.data.data
  //         .filter(item => item.isActive === true || item.isActive === "true")
  //         .sort((a, b) => (a.order ?? a.id) - (b.order ?? b.id));

  //       setFaqData(activeFaqs);
  //     }

  //     if (visualRes?.status) {
  //       setVisual(visualRes.data.data);
  //     }
  //   } catch (error) {
  //     console.error("Failed to load FAQ data", error);
  //   } finally {
  //     onLoaded?.();
  //   }
  // };

  const faqHeaderTitle = title || "Frequently Asked Questions";
  const faqHeaderDescription =
    description ||
    "Get answers to common questions about carbon offsetting and sustainable travel";

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const formatStatValue = (value) => {
    const num = parseFloat(value);
    if (isNaN(num)) return value;
    if (num >= 1000000)
      return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M+";
    if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K+";
    return num;
  };

  return (
    <section className="faq-section">
      <div className="container">
        <div className="section-header" data-aos="fade-up">
          {loading ? (
            <Skeleton width={300} height={40} />
          ) : (
            <h2 className="section-title">{faqHeaderTitle}</h2>
          )}
          {loading ? (
            <Skeleton count={1} width={500} />
          ) : (
            <p className="section-subtitle">{faqHeaderDescription}</p>
          )}
        </div>

        <div className="flex flex-wrap -mx-3 items-start">
          {/* LEFT: Visual Section */}
          <div className="w-full md:w-[41.666667%] shrink-0 px-3" data-aos="fade-right">
            {loading ? (
              <Skeleton height={400} />
            ) : (
              visual && (
                <div className="faq-visual-side">
                  <div className="image-container">
                    <img
                      src={`${import.meta.env.VITE_IMAGE_API_URL}${visual.image}`}
                      alt="FAQ Visual"
                      className="faq-image"
                      loading="lazy"
                      width="500"
                      height="400"
                    />

                    {/* Floating Cards */}
                    {visual.floating_cards?.map((card, index) => {
                      return (
                        <div
                          key={index}
                          className={`floating-info floating-info-${index + 1}`}
                        >
                          <DynamicIcon name={card.icon} className="info-icon" />
                          <div className="info-text">
                            <strong>{card.title}</strong>
                            <span>{card.subtitle}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick Stats */}
                  <div className="quick-stats">
                    <div className="stat-card">
                      <div className="stat-value">
                        {formatStatValue(visual.totalUserCount)}
                      </div>
                      <div className="stat-label">
                        {visual.quick_stats?.[0]?.label}
                      </div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-value">
                        {formatStatValue(visual.totalOffsetTonnes)}
                      </div>
                      <div className="stat-label">
                        {visual.quick_stats?.[1]?.label}
                      </div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-value">
                        {formatStatValue(visual.totalTreesPlanted)}
                      </div>
                      <div className="stat-label">
                        {visual.quick_stats?.[2]?.label}
                      </div>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>

          {/* RIGHT: FAQ Accordion aligned with image-container */}
          <div className="w-full md:w-[58.333333%] shrink-0 px-3" data-aos="fade-left">
            <div className="faq-content-side faq-align-with-image">
              <div className="accordion-container">
                {loading ? (
                  Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <Skeleton
                        key={i}
                        height={60}
                        style={{ marginBottom: 15 }}
                      />
                    ))
                ) : (
                  <>
                    {faqData.map((faq, index) => (
                      <div
                        key={faq.id}
                        className={`accordion-item ${activeIndex === index ? "active" : ""}`}
                      >
                        <button
                          className="accordion-header"
                          onClick={() => toggleAccordion(index)}
                        >
                          <span className="accordion-question">
                            {faq.question}
                          </span>
                          <span className="accordion-icon">
                            {activeIndex === index ? <FaMinus /> : <FaPlus />}
                          </span>
                        </button>

                        <div className="accordion-content">
                          <div className="accordion-answer">
                            <p>{faq.answer}</p>
                          </div>
                        </div>
                      </div>
                    ))}

                    {faqData.length === 0 && (
                      <p className="text-muted">No FAQs available</p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Faq;
