import { useState } from "react";

const exampleEmail =
  "Your account will be blocked today. Verify your password immediately by visiting http://example.com";

function App() {
  const [emailText, setEmailText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAnalyze(event) {
    event.preventDefault();
    setError("");
    setResult(null);

    if (!emailText.trim()) {
      setError("Paste the email text before selecting Analyze.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ emailText })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to analyze this email.");
      }

      setResult(data.result);
    } catch (requestError) {
      setError(
        requestError.message ||
          "Could not connect to the server. Check that the Express server is running."
      );
    } finally {
      setLoading(false);
    }
  }

  function loadExample() {
    setEmailText(exampleEmail);
    setResult(null);
    setError("");
  }

  function clearForm() {
    setEmailText("");
    setResult(null);
    setError("");
  }

  const riskClass =
    result?.riskLevel === "High"
      ? "risk-high"
      : result?.riskLevel === "Needs attention"
      ? "risk-medium"
      : "risk-low";

  return (
    <div className="app-shell">
      <nav className="navbar navbar-expand-lg navbar-dark app-navbar">
        <div className="container">
          <a className="navbar-brand fw-bold" href="#">
            <span className="brand-mark">P</span> PhishCheck
          </a>
          <span className="navbar-text text-light small">
            Email awareness tool
          </span>
        </div>
      </nav>

      <main className="container main-content">
        <section className="hero text-center">
          <div className="eyebrow">THINK BEFORE YOU CLICK</div>
          <h1>Check an email for phishing warning signs</h1>
          <p className="hero-copy">
            Paste email text below. PhishCheck will highlight common warning
            signs, explain why they may matter, and suggest safer next steps.
          </p>
        </section>
        <div className="row g-3 feature-section mb-4">

  <div className="col-md-4">
    <div className="feature-card">
      <div className="feature-icon purple">🔗</div>
      <h5>Link Detection</h5>
      <p>Identify suspicious links in email messages.</p>
    </div>
  </div>

  <div className="col-md-4">
    <div className="feature-card">
      <div className="feature-icon blue">⚠️</div>
      <h5>Warning Signs</h5>
      <p>Find urgent messages and suspicious requests.</p>
    </div>
  </div>

  <div className="col-md-4">
    <div className="feature-card">
      <div className="feature-icon green">🛡️</div>
      <h5>Safety Tips</h5>
      <p>Get suggestions for safer email handling.</p>
    </div>
  </div>

</div>

        <div className="row justify-content-center">
          <div className="col-lg-9 col-xl-8">
            <section className="card checker-card shadow-sm">
              <div className="card-body p-4 p-md-5">
                <form onSubmit={handleAnalyze}>
                  <label htmlFor="emailText" className="form-label fw-semibold">
                    Email content
                  </label>
                  <textarea
                    id="emailText"
                    className="form-control email-input"
                    rows="8"
                    maxLength="20000"
                    placeholder="Paste the email text here..."
                    value={emailText}
                    onChange={(event) => setEmailText(event.target.value)}
                  />
                  <div className="d-flex justify-content-between mt-2">
                    <small className="text-secondary">
                      Do not paste passwords or other confidential information.
                    </small>
                    <small className="text-secondary">
                      {emailText.length}/20000
                    </small>
                  </div>

                  {error && (
                    <div className="alert alert-danger mt-3 mb-0" role="alert">
                      {error}
                    </div>
                  )}

                  <div className="d-flex flex-wrap gap-2 mt-4">
                    <button
                      className="btn btn-primary analyze-btn"
                      type="submit"
                      disabled={loading}
                    >
                      {loading ? "Analyzing..." : "Analyze Email"}
                    </button>
                    <button
                      className="btn btn-outline-secondary"
                      type="button"
                      onClick={loadExample}
                    >
                      Try example
                    </button>
                    <button
                      className="btn btn-light"
                      type="button"
                      onClick={clearForm}
                    >
                      Clear
                    </button>
                  </div>
                </form>
              </div>
            </section>

            {result && (
              <section className="card result-card shadow-sm mt-4">
                <div className="card-body p-4 p-md-5">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <div>
                      <div className="eyebrow">ANALYSIS SUMMARY</div>
                      <h2 className="h4 mb-1">Review your result</h2>
                    </div>
                    <span className={`risk-badge ${riskClass}`}>
                      {result.riskLevel}
                    </span>
                  </div>

                  <p className="text-secondary mt-3">
                    {result.warningCount} common warning sign(s) found by this
                    basic check.
                  </p>

                  <hr />

                  <h3 className="h5">Warning signs</h3>
                  {result.warnings.length === 0 ? (
                    <div className="alert alert-success">
                      No warning signs covered by this basic checker were
                      detected. This does not mean the email is safe.
                    </div>
                  ) : (
                    <div className="warning-list">
                      {result.warnings.map((warning, index) => (
                        <div className="warning-item" key={warning.title}>
                          <div className="warning-number">{index + 1}</div>
                          <div>
                            <h4 className="h6 mb-1">{warning.title}</h4>
                            <p className="mb-0 text-secondary">
                              {warning.explanation}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <h3 className="h5 mt-4">Safe next steps</h3>
                  <ul className="next-steps">
                    {result.nextSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>

                  <div className="disclaimer mt-4">
                    <strong>Important:</strong> {result.disclaimer}
                  </div>
                </div>
              </section>
            )}

            <div className="notice text-center mt-4">
              <span className="notice-icon">ⓘ</span>
              PhishCheck is an educational aid, not a security guarantee.
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center py-4">
        <small>© 2026 PhishCheck · Learn to recognize suspicious emails</small>
      </footer>
    </div>
  );
}

export default App;
