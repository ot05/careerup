// Dark footer shown at the bottom of every page.

// Computed once when the app loads
const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const year = CURRENT_YEAR;

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p className="footer__logo">
          Career<span className="footer__logo-accent">Up</span>
        </p>
        <p className="footer__text">Internships, jobs and apprenticeships, with video interviews.</p>
        <p className="footer__text">© {year} CareerUp · University project</p>
      </div>
    </footer>
  );
}
