
import {
  ArrowRight,
  Play,
  Bot,
  Ticket,
  Globe,
  Heart,
  MapPin,
} from "lucide-react";

import Navbar from "../components/Navbar";
import HowItWorks from "../components/HowItWorks";
import "../styles/HomePage.css";
import heroBg from "../assets/images/home-bg.png";
import museums from "../data/museums";

const BASE = import.meta.env.BASE_URL;

const features = [
  {
    icon: Bot,
    title: "Robot Guided Tour",
    text: "ATHAR walks with you, explains every artifact, and answers your questions in real time.",
  },
  {
    icon: Ticket,
    title: "Easy Ticket Booking",
    text: "Choose your date, time and ticket type in a few taps. Pay once, enter fast.",
  },
  {
    icon: Globe,
    title: "Multiple Languages",
    text: "Enjoy the tour in Arabic, English and more, with prices for Egyptians and visitors.",
  },
];

const featuredMuseums = [
  museums.find((museum) => museum.id === 2),
  museums.find((museum) => museum.id === 1),
  museums.find((museum) => museum.id === 3),
].filter(Boolean);

export default function HomePage() {
  return (
    <div className="home-page">
      <Navbar />

      <main className="home-hero">
        <div
          className="home-hero-image"
          style={{ backgroundImage: `url("${heroBg}")` }}
        />

        <div className="home-hero-content">
          <p className="home-eyebrow">
            EXPLORE · LEARN · EXPERIENCE
          </p>

          <h1>
            <span className="home-title-main">Discover</span>
            <span className="home-title-highlight">
              Egypt’s Timeless Treasures
            </span>
          </h1>

          <p className="home-description">
            Meet ATHAR, your intelligent robot guide. Explore
            Egypt’s greatest museums, book your tickets, and
            enjoy a smart, multilingual tour.
          </p>

          <div className="home-actions">
            <button
              className="home-primary-button"
              type="button"
              disabled
            >
              Meet ATHAR
              <ArrowRight size={19} />
            </button>

            <button
              className="home-secondary-button"
              type="button"
              disabled
            >
              <Play size={13} fill="currentColor" />
              Take a Virtual Tour
            </button>
          </div>
        </div>
      </main>

      <section className="home-features">
        <h2 className="home-heading">
          Why Visit with <span>ATHAR</span>
        </h2>

        <p className="home-subheading">
          A smarter way to experience Egypt’s heritage.
        </p>

        <div className="home-cards">
          {features.map(({ icon: Icon, title, text }) => (
            <article
              key={title}
              className="home-card home-card--feature"
            >
              <div className="home-card__icon">
                <Icon size={24} />
              </div>

              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>

        <h2 className="home-heading home-heading--second">
          Featured <span>Museums</span>
        </h2>

        <p className="home-subheading">
          Start with Egypt’s most visited places.
        </p>

        <div className="home-cards">
          {featuredMuseums.map((museum) => (
            <article
              key={museum.id}
              className="home-card home-card--museum"
            >
              <div
                className="home-card__image"
                style={{
                  backgroundImage: `url("${museum.image}")`,
                }}
              >
                <span className="home-card__tag">
                  <MapPin size={10} fill="currentColor" />
                  {museum.city}
                </span>

                <button
                  type="button"
                  className="home-card__heart"
                  aria-label="Save"
                >
                  <Heart size={22} />
                </button>
              </div>

              <h3>{museum.name}</h3>
              <p>{museum.description}</p>

              {museum.id === 1 ? (
                <a
                  href={`${BASE}?page=museum-details`}
                  className="home-card__link"
                >
                  View Details <ArrowRight size={14} />
                </a>
              ) : (
                <span
                  className="home-card__link"
                  style={{
                    cursor: "not-allowed",
                    opacity: 0.5,
                    pointerEvents: "none",
                  }}
                  aria-disabled="true"
                >
                  View Details <ArrowRight size={14} />
                </span>
              )}
            </article>
          ))}
        </div>

        <a
          href={`${BASE}?page=museums`}
          className="home-viewall"
        >
          View All Museums <ArrowRight size={18} />
        </a>
      </section>

      <HowItWorks />
    </div>
  );
}
