export function App() {
  return (
    <div className="shell">
      <header className="topbar">
        <a className="brand" href="./">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="26" height="26" />
          <span>Arancel</span>
        </a>
        <span className="muted small tagline">Simulador de pedimentos de importación</span>
      </header>
      <main className="principal">
        <p className="muted">En construcción.</p>
      </main>
    </div>
  );
}
