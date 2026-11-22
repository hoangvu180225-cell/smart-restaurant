import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function Hero({ onBookClick }) {
  return (
    <section className="hero-editorial-figma" id="home">
      <div className="hero-container-figma">
        {/* Left Column: Editorial Headline & Actions */}
        <div className="hero-left-col">
          <div className="hero-eyebrow">
            <span className="eyebrow-dash">—</span>
            <span className="eyebrow-text">SEASONAL DINING · TIMELESS HOSPITALITY</span>
          </div>

          <h1 className="hero-headline-figma">
            Culinary<br />
            Excellence,<br />
            Seamless<br />
            Hospitality.
          </h1>

          <p className="hero-description-figma">
            An intimate dining experience where seasonal ingredients, precise
            technique and warm service come together beautifully.
          </p>

          <div className="hero-actions-figma">
            <button onClick={onBookClick} className="btn-reserve-figma">
              <span>RESERVE YOUR TABLE</span>
              <ArrowRight size={15} />
            </button>
            <a href="#menu" className="btn-explore-menu">
              <span>Explore our menu</span>
              <ArrowRight size={15} />
            </a>
          </div>

          <div className="hero-divider-figma"></div>

          {/* Location & Dinner Schedule */}
          <div className="hero-meta-grid">
            <div className="meta-col">
              <span className="meta-title">LOCATION</span>
              <span className="meta-detail">18 Varenne Avenue, New York</span>
            </div>
            <div className="meta-col">
              <span className="meta-title">DINNER</span>
              <span className="meta-detail">Tuesday–Sunday, from 5:30 PM</span>
            </div>
          </div>
        </div>

        {/* Right Column: Editorial Photo Collage */}
        <div className="hero-right-collage">
          {/* Main Dining Room Tall Card */}
          <div className="collage-card collage-tall">
            <img 
              src="/assets/hero_ambience.jpg" 
              alt="Our Dining Room" 
              className="collage-img"
            />
            <div className="tall-card-overlay">
              <span className="overlay-subtitle">OUR DINING ROOM</span>
              <div className="overlay-divider"></div>
              <h3 className="overlay-title">Intimate. Elegant. Unhurried.</h3>
            </div>
          </div>

          {/* Right Dual Stack */}
          <div className="collage-stack">
            <div className="collage-card collage-top">
              <img 
                src="/assets/plated_seabass.jpg" 
                alt="Plated Dish" 
                className="collage-img"
              />
            </div>
            <div className="collage-card collage-bottom">
              <img 
                src="/assets/vip_dining.jpg" 
                alt="Dining Experience" 
                className="collage-img"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

