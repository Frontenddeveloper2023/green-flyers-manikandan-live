import React from "react";
import "./HowItWorks.css";
import { Link } from "react-router-dom";
import DynamicIcon from "../../components/DynamicIcon";
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { getCta1Prefix } from "../../utils/prefixHelper";

const HowItWorks = ({ steps, title, cta, loading }) => {
  return (
    <section className="how-it-works-section">
      <div className="container">
        <div className="section-header">
          {loading ? (
            <Skeleton width={400} height={40} />
          ) : (
            <h1 className="section-title">
              {title || "Reimagining Voluntary Travel Offsets using Gamification"}
            </h1>
          )}
        </div>

        <div className="steps-grid">
          {loading ? (
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="step-card">
                <div className="card-header">
                  <Skeleton circle width={50} height={50} />
                </div>
                <div className="card-body">
                  <Skeleton count={1} height={24} style={{ marginBottom: 10 }} />
                  <Skeleton count={2} />
                </div>
              </div>
            ))
          ) : (
            steps?.map((step, index) => {

              return (
                <div key={step.id} className="step-card" data-aos="fade-up" data-aos-delay={index * 100}>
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
                        width: `${((index + 1) / steps?.length) * 100}%`,
                        background: step.gradient,
                      }}
                    />
                  </div>
                </div>
              );
            })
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

