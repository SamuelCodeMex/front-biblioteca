export const Footer = () => {
  return (
    <footer className="bg-white border-top py-4 mt-auto">
      <div className="container text-center">
        <div className="row">
          <div className="col-sm-12">
            <div className="copyright-box">
              <p className="copyright mb-1 text-muted">
                <strong>Samuel Orozco Cuevas</strong> &copy; {new Date().getFullYear()}
              </p>
              <p className="text-secondary small mb-0">
                Contacto: <span className="text-primary">programainline@gmail.com</span>
              </p>
              <p className="text-secondary small mb-0">
                <span className="text-primary"><a 
            href="https://portafolio-samuel-orozco-01.netlify.app" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary">Portafolio</a>
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};