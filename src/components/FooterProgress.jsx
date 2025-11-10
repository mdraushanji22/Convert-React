export default function FooterProgress() {
  return (
    <div className="footer" id="footer">
      <div className="header-row">Beyond</div>
      <div className="header-row">Thinking</div>
      <div className="progress-indicator">
        <div className="progress-numbers">
          <span id="current-section">01</span>
          <span id="total-sections">10</span>
        </div>
        <div className="progress-fill" id="progress-fill"></div>
      </div>
    </div>
    
  )
}
