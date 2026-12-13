import React from "react";

function Footer() {
  return (
    <div>
      <footer className="footer-hw">
        <svg
          className="footer-wave"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            fill="#0B1220"
            d="M0,32 C240,70 480,0 720,18 C960,36 1200,70 1440,26 L1440,70 L0,70 Z"
          />
        </svg>
        <span className="footer-glow" />
        <span className="footer-glow-2" />
        <div className="container footer-top">
          <div className="row g-4">
            <div className="col-lg-6 col-md-6">
              <a className="hw-logo text-white" href="#home">
                <span className="hw-logo-mark">
                  <i className="bi bi-heart-fill" />
                </span>
                Awn
                <span className="dot" style={{ color: "var(--clr-primary)" }}>
                  عَوْن
                </span>
              </a>
              <p className="mt-3">
                Awn is a transparent, community-driven charity platform
                connecting generous donors with verified causes. We make giving
                simple, secure, and meaningful, ensuring every contribution
                helps create a real impact where it's needed most.
              </p>
              <div className="footer-social mt-3">
                <a href="#" aria-label="Facebook">
                  <i className="bi bi-facebook" />
                </a>
                <a href="#" aria-label="Twitter / X">
                  <i className="bi bi-twitter-x" />
                </a>
                <a href="#" aria-label="Instagram">
                  <i className="bi bi-instagram" />
                </a>
                <a href="#" aria-label="LinkedIn">
                  <i className="bi bi-linkedin" />
                </a>
                <a href="#" aria-label="YouTube">
                  <i className="bi bi-youtube" />
                </a>
              </div>
            </div>
            <div className="col-md-6 col-lg-6">
              <h6>Get In Touch</h6>
              <div className="footer-contact-item">
                <span className="ic">
                  <i className="bi bi-geo-alt-fill" />
                </span>
                <span>Cairo, Egypt</span>
              </div>
              <div className="footer-contact-item">
                <span className="ic">
                  <i className="bi bi-envelope-fill" />
                </span>
                <span>hello@awn.org</span>
              </div>
              <div className="footer-contact-item">
                <span className="ic">
                  <i className="bi bi-telephone-fill" />
                </span>
                <span>+(20) 1211667744</span>
              </div>
              <h6 className="mt-4">Newsletter</h6>
              <div className="newsletter-input">
                <input
                  type="email"
                  placeholder="Your email address"
                  aria-label="Email for newsletter"
                />
                <button type="button" aria-label="Subscribe">
                  <i className="bi bi-arrow-right" />
                </button>
              </div>
              <div className="newsletter-note">
                <i className="bi bi-shield-check" /> No spam. Unsubscribe
                anytime.
              </div>
            </div>
          </div>
          <div className="footer-divider" />
          <div className="footer-bottom text-center d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div>
                © 2026 Awn Foundation
                <a
                  href="https://www.templatemonster.com/authors/k29solutions/"
                  target="_blank"
                  rel="noopener noreferrer"
                ></a>
              </div>
              <div className="footer-bottom-links mt-2">
                <a href="privacy-policy.html">Privacy Policy</a>
                <a href="terms-of-service.html">Terms of Service</a>
                <a href="financial-reports.html">Financial Reports</a>
                <a href="faq.html">FAQs</a>
              </div>
            </div>
            <div className="text-md-end">
              <div>
                Made with <i className="bi bi-heart-fill text-primary-hw" /> for
                a better world.
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Footer;
