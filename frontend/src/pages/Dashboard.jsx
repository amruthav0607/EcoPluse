
function Dashboard() {
  return (
    <div className="dashboard-page">

      <section className="dashboard-intro">
        <h2>Environmental Monitoring & Sustainability</h2>
        <p>
          EcoPulse is a computerised environmental monitoring
          system designed to collect, analyse and present
          environmental information.
        </p>
      </section>

      <section className="comparison-section">
        <h2>Normal vs Computerised Monitoring</h2>

        <div className="comparison-container">

          <div className="comparison-card normal-card">
            <h3>Normal Monitoring</h3>
            <ul>
              <li>Manual data collection</li>
              <li>Manual record maintenance</li>
              <li>Manual calculations</li>
              <li>Manual report preparation</li>
              <li>Time-consuming analysis</li>
            </ul>
          </div>

          <div className="comparison-card computer-card">
            <h3>Computerised Monitoring</h3>
            <ul>
              <li>Automatic data collection where supported</li>
              <li>Digital data storage</li>
              <li>Automated calculations</li>
              <li>Graphical data representation</li>
              <li>Faster analysis and reporting</li>
            </ul>
          </div>

        </div>
      </section>

      <section className="project-info">
        <h2>About EcoPulse</h2>
        <p>
          EcoPulse provides separate monitoring modules for
          air, water, weather, carbon, forests, waste, solar
          energy and ocean conditions.
        </p>
        <p>
          Each module presents information and analysis
          relevant to its selected environmental topic.
        </p>
      </section>

    </div>
  );
}

export default Dashboard;
