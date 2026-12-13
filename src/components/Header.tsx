import { Link, NavLink } from 'react-router-dom'
import { holidayPromoNote, isHolidayPromoActive } from '../data/products'

export function Header() {
  return (
    <header className="site-header">
      {isHolidayPromoActive ? (
        <div className="holiday-ribbon">
          <span aria-hidden="true">🎄</span>
          <Link to="/boutique">{holidayPromoNote}</Link>
          <span aria-hidden="true">🎁</span>
        </div>
      ) : null}
      <div className="container header-inner">
        <Link className="brand" to="/" aria-label="Accueil Onction">
          <img src="/images/branding/logo-transparent.png" alt="Logo Onction" className="brand-logo" />
        </Link>

        <nav className="main-nav" aria-label="Navigation principale">
          <NavLink to="/">Accueil</NavLink>
          <NavLink to="/boutique">Boutique</NavLink>
          <NavLink to="/commande">Commande</NavLink>
        </nav>

        <Link className="button button-primary header-btn" to="/boutique">
          Découvrir la collection
        </Link>
      </div>
    </header>
  )
}
