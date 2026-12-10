import { Link } from 'react-router-dom';
import './InfoPages.css';

const About = () => (
  <main className="info-page">
    <section className="info-hero">
      <div className="container info-hero-inner">
        <p className="info-eyebrow">ABOUT CARTIFY</p>
        <h1>Thoughtful finds for everyday living.</h1>
        <p className="info-lead">
          Cartify makes it easier to discover useful, well-chosen products for the things you do every day.
          Browse at your own pace, save your favourites, and check out in just a few simple steps.
        </p>
        <Link className="info-primary-link" to="/products">
          Explore products
        </Link>
      </div>
    </section>

    <section className="container info-content">
      <div className="info-section-heading">
        <p className="info-eyebrow">A BETTER WAY TO SHOP</p>
        <h2>Made to keep shopping simple.</h2>
        <p>From finding the right item to following your order, the essentials are easy to reach.</p>
      </div>
      <div className="row g-3 info-card-grid">
        <article className="col-md-4">
          <div className="info-card">
            <span className="material-symbols-outlined">search</span>
            <h3>Discover with ease</h3>
            <p>Explore products and categories in one clear, straightforward store.</p>
          </div>
        </article>
        <article className="col-md-4">
          <div className="info-card">
            <span className="material-symbols-outlined">favorite</span>
            <h3>Keep your favourites</h3>
            <p>Save products to your wishlist and come back to them whenever you like.</p>
          </div>
        </article>
        <article className="col-md-4">
          <div className="info-card">
            <span className="material-symbols-outlined">local_shipping</span>
            <h3>Know what comes next</h3>
            <p>Review your order details and delivery progress from your account.</p>
          </div>
        </article>
      </div>
      <div className="info-bottom-note">
        <span className="material-symbols-outlined">shopping_bag</span>
        <p><strong>Good finds, made simple.</strong><br />That’s the Cartify idea: a friendly place to shop for everyday things.</p>
      </div>
    </section>
  </main>
);

export default About;
