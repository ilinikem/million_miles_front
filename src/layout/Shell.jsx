import { Link, NavLink } from "react-router-dom";
import styles from "./Shell.module.css";

export function Shell({ children }) {
  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}>
            <span className={styles.brandMark} aria-hidden />
            <span className={styles.brandText}>Каталог</span>
          </Link>
          <nav className={styles.nav} aria-label="Основное меню">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? styles.navLinkActive : styles.navLink
              }
            >
              Автомобили
            </NavLink>
          </nav>
        </div>
      </header>

      <main className={styles.main}>{children}</main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span className={styles.footerNote}>Каталог автомобилей</span>
        </div>
      </footer>
    </div>
  );
}
