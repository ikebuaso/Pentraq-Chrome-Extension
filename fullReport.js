document.addEventListener("DOMContentLoaded", () => {
  const content = document.getElementById("full-report-content");
  const scoreBox = document.getElementById("score");

  // Read last scan from storage
  chrome.storage.local.get("lastScan", ({ lastScan }) => {
    if (!lastScan || !lastScan.checks) {
      content.innerHTML = "<p>No scan data available. Please run the popup scan first.</p>";
      return;
    }

    const checks = lastScan.checks;

    // Calculate security score
    let score = 0;
    checks.forEach(c => {
      if (c.result === "✅") score += 40;    // strong positive
      else if (c.result === "⚠️") score += 20; // warning
      else score += 10;                      // fail
    });

    // Optional: cap at 100
    score = Math.min(score, 100);

    // Render score
    scoreBox.textContent = `Security Score: ${score}/100`;

    // Render each check
    content.innerHTML = "";
    checks.forEach(c => {
      const div = document.createElement("div");
      div.className = "event-card";

      let colorClass;
      if (c.result === "✅") colorClass = "check-pass";
      else if (c.result === "⚠️") colorClass = "check-warn";
      else colorClass = "check-fail";

      div.innerHTML = `<strong>${c.label}:</strong> <span class="${colorClass}">${c.result}</span>`;
      content.appendChild(div);
    });
  });
});
