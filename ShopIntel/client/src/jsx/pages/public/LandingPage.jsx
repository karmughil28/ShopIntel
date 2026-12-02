import "../../../css/pages/landing.css";

function LandingPage() {
  return (
    <div className="landing-page">
      <header className="landing-header">
        <a href="/" className="landing-logo">
          <span className="logo-mark">S</span>
          ShopIntel
        </a>

        <nav className="landing-nav">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#marketplace">Marketplace</a>
        </nav>

        <div className="landing-header-actions">
          <a href="/login" className="landing-login">
            Login
          </a>
          <a href="/login" className="landing-button landing-button-small">
            Get Started
          </a>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-hero-content">
            <span className="landing-eyebrow">
              BUSINESS INTELLIGENCE FOR EVERYONE
            </span>

            <h1>
              Make smarter
              <br />
              business decisions
              <br />
              <span>with real market insights.</span>
            </h1>

            <p>
              Discover profitable business opportunities, understand customer
              behaviour, and connect with suppliers — all in one platform.
            </p>

            <div className="landing-hero-actions">
              <a href="/login" className="landing-button">
                Explore ShopIntel <span>→</span>
              </a>
              <a href="#features" className="landing-secondary-button">
                Discover features
              </a>
            </div>

            <div className="landing-trust-note">
              Built for entrepreneurs, retailers and growing businesses.
            </div>
          </div>

          <div className="landing-hero-visual">
            <div className="market-card">
              <div className="market-card-header">
                <div>
                  <span className="market-label">MARKET OVERVIEW</span>
                  <h3>Business Insights</h3>
                </div>
                <span className="market-status">Live insights</span>
              </div>

              <div className="market-highlight">
                <span>Demand opportunity</span>
                <strong>Growing market</strong>
                <small>Explore local product demand</small>
              </div>

              <div className="market-bars">
                <div className="market-bar-row">
                  <span>Customer demand</span>
                  <div className="market-bar">
                    <span style={{ width: "82%" }} />
                  </div>
                </div>

                <div className="market-bar-row">
                  <span>Market potential</span>
                  <div className="market-bar">
                    <span style={{ width: "68%" }} />
                  </div>
                </div>

                <div className="market-bar-row">
                  <span>Supplier availability</span>
                  <div className="market-bar">
                    <span style={{ width: "74%" }} />
                  </div>
                </div>
              </div>

              <div className="market-card-footer">
                <span>Market intelligence</span>
                <span className="market-footer-icon">↗</span>
              </div>
            </div>

            <div className="landing-floating-note">
              <span className="floating-note-icon">↗</span>
              <div>
                <strong>Find your next opportunity</strong>
                <small>Data-driven business decisions</small>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-features" id="features">
          <div className="landing-section-heading">
            <span className="landing-eyebrow">ONE PLATFORM. MORE POSSIBILITIES.</span>
            <h2>Everything you need to grow.</h2>
            <p>
              From finding the right product to understanding your customers,
              ShopIntel helps turn business data into actionable decisions.
            </p>
          </div>

          <div className="landing-feature-grid">
            <article className="landing-feature-card">
              <span className="feature-number">01</span>
              <div className="feature-icon">⌕</div>
              <h3>Market Intelligence</h3>
              <p>
                Explore district-level opportunities and identify products
                with promising market demand.
              </p>
            </article>

            <article className="landing-feature-card">
              <span className="feature-number">02</span>
              <div className="feature-icon">▤</div>
              <h3>Business Guidance</h3>
              <p>
                Understand startup costs, pricing, profit estimates and
                practical steps to start a business.
              </p>
            </article>

            <article className="landing-feature-card">
              <span className="feature-number">03</span>
              <div className="feature-icon">↔</div>
              <h3>Wholesale Marketplace</h3>
              <p>
                Discover suppliers and compare products for your retail
                or business requirements.
              </p>
            </article>

            <article className="landing-feature-card">
              <span className="feature-number">04</span>
              <div className="feature-icon">▥</div>
              <h3>Customer Analytics</h3>
              <p>
                Learn customer buying patterns using segmentation,
                RFM analysis and product associations.
              </p>
            </article>
          </div>
        </section>

        <section className="landing-how" id="how-it-works">
          <div>
            <span className="landing-eyebrow">A SMARTER WAY TO START</span>
            <h2>From an idea to a business plan.</h2>
          </div>

          <div className="landing-steps">
            <div className="landing-step">
              <span>01</span>
              <h3>Explore</h3>
              <p>Discover products and local market opportunities.</p>
            </div>

            <div className="landing-step">
              <span>02</span>
              <h3>Analyse</h3>
              <p>Review demand, investment and estimated profitability.</p>
            </div>

            <div className="landing-step">
              <span>03</span>
              <h3>Connect</h3>
              <p>Find suppliers and take the next step with confidence.</p>
            </div>
          </div>
        </section>

        <section className="landing-marketplace" id="marketplace">
          <div>
            <span className="landing-eyebrow">SHOPINTEL MARKETPLACE</span>
            <h2>Find products. Connect with suppliers. Grow your business.</h2>
            <p>
              A smarter way for retailers and suppliers to discover
              business opportunities.
            </p>
          </div>

          <a href="/login" className="landing-button landing-marketplace-button">
            Explore Marketplace <span>→</span>
          </a>
        </section>
      </main>

      <footer className="landing-footer">
        <a href="/" className="landing-logo">
          <span className="logo-mark">S</span>
          ShopIntel
        </a>

        <p>Business intelligence for better decisions.</p>
        <span>© {new Date().getFullYear()} ShopIntel</span>
      </footer>
    </div>
  );
}

export default LandingPage;
