import { Link } from 'react-router-dom';
import './NotFound.css';
export default function NotFound() {
  return <main className="not-found-page container"><section className="not-found-copy"><div className="not-found-code" aria-hidden="true">404</div><h1>A little off the beaten path.</h1><p>This page has moved or no longer exists. Your next favourite is still waiting in the collection.</p><div className="not-found-actions"><Link className="btn btn-primary" to="/">Back to discovery</Link><Link className="not-found-support" to="/products">Explore the collection</Link></div></section><div className="not-found-art" aria-hidden="true"><span className="material-symbols-outlined">explore_off</span></div></main>;
}
