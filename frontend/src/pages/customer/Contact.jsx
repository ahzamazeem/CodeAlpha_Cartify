import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import './InfoPages.css';

const Contact = () => {
  const { token } = useAuth();
  const ordersPath = token ? '/my-orders' : '/login';
  const [submitted, setSubmitted] = useState(false);
  const handleSubmit = event => {
    event.preventDefault();
    setSubmitted(true);
    event.currentTarget.reset();
  };

  return (
    <main className="info-page">
      <section className="info-hero info-contact-hero">
        <div className="container info-hero-inner">
          <p className="info-eyebrow">CONTACT CARTIFY</p>
          <h1>How can we help?</h1>
          <p className="info-lead">
            Find the right place to get help with your shopping. You can review your orders,
            browse product details, or sign in to manage your saved items.
          </p>
        </div>
      </section>

      <section className="container info-content info-contact-content">
        <div className="info-section-heading">
          <p className="info-eyebrow">HELPFUL LINKS</p>
          <h2>Choose what you need help with.</h2>
          <p>These pages have the latest details for your Cartify account and shopping activity.</p>
        </div>
        <div className="row g-3 info-card-grid">
          <article className="col-md-4">
            <div className="info-card">
              <span className="material-symbols-outlined">receipt_long</span>
              <h3>Orders and delivery</h3>
              <p>Check your order status and delivery details from your order history.</p>
              <Link to={ordersPath}>{token ? 'View my orders' : 'Sign in to view orders'}</Link>
            </div>
          </article>
          <article className="col-md-4">
            <div className="info-card">
              <span className="material-symbols-outlined">inventory_2</span>
              <h3>Products and availability</h3>
              <p>See current product prices, descriptions, and stock information in the store.</p>
              <Link to="/products">Browse products</Link>
            </div>
          </article>
          <article className="col-md-4">
            <div className="info-card">
              <span className="material-symbols-outlined">person</span>
              <h3>Account and saved items</h3>
              <p>Sign in to open your wishlist and shopping cart from the top navigation.</p>
              <Link to={token ? '/wishlist' : '/login'}>{token ? 'Open my wishlist' : 'Sign in to your account'}</Link>
            </div>
          </article>
        </div>
        <section className="contact-form-panel" aria-labelledby="contact-form-title">
          <div className="contact-form-intro">
            <p className="info-eyebrow">WRITE TO US</p>
            <h2 id="contact-form-title">Let’s make your next order easier.</h2>
            <p>Have a question, suggestion, or need a little help? Send us a message and our team will get back to you.</p>
          </div>
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-form-grid">
              <label>Full name<input name="name" type="text" placeholder="Your name" required /></label>
              <label>Email address<input name="email" type="email" placeholder="you@example.com" required /></label>
              <label>Subject<select name="subject" defaultValue="general"><option value="general">General question</option><option value="order">Order support</option><option value="product">Product question</option><option value="feedback">Feedback</option></select></label>
              <label>Order number <span className="contact-optional">(optional)</span><input name="order" type="text" placeholder="e.g. CT-1042" /></label>
              <label className="contact-field-wide">Message<textarea name="message" rows="5" placeholder="How can we help?" required /></label>
            </div>
            <div className="contact-form-actions"><small>We usually reply within one business day.</small><button type="submit">Send message <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></button></div>
            {submitted && <p className="contact-form-success" role="status"><span className="material-symbols-outlined" aria-hidden="true">check_circle</span>Thanks—your message has been received.</p>}
          </form>
        </section>
        <p className="info-contact-note">For order-specific questions, check your order status and delivery details in My Orders.</p>
      </section>
    </main>
  );
};

export default Contact;
