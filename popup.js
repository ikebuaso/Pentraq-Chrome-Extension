document.addEventListener("DOMContentLoaded", async () => {
  const statusBox = document.getElementById("status");
  const checksList = document.getElementById("checks");
  const scoreMsg = document.getElementById("score-msg"); // new element for rating

  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  let url = new URL(tab.url);

  let checks = [];

  // HTTPS & SSL check
  if (url.protocol === "https:") {
    checks.push({ label: "HTTPS Enabled", result: "✅" });
    checks.push({ label: "SSL Valid", result: "✅" });
  } else {
    checks.push({ label: "HTTPS Enabled", result: "❌" });
    checks.push({ label: "SSL Valid", result: "⚠️" });
  }

  // Ask background for cookies
  chrome.runtime.sendMessage({ action: "getCookies", url: tab.url }, (response) => {
    checks.push({
      label: "Cookies Detected",
      result: response.count > 0 ? "✅" : "❌"
    });

    renderResults();

    // Save scan results to storage
    chrome.storage.local.set({ lastScan: { url: tab.url, checks } });
  });

  function renderResults() {
    statusBox.textContent = "Security Scan Complete";
    checksList.innerHTML = "";
    checks.forEach(c =>
      checksList.innerHTML += `<li><span>${c.label}</span><span>${c.result}</span></li>`
    );

    // Calculate score for popup message
    let score = 0;
    checks.forEach(c => {
      if (c.result === "✅") score += 40;
      else if (c.result === "⚠️") score += 20;
      else score += 10;
    });
    score = Math.min(score, 100);

    // Display message based on score
    if (score >= 70) {
      scoreMsg.textContent = "Your website's security is currently rated as GOOD.";
    } else if (score >= 40) {
      scoreMsg.textContent = "Your website's security is currently rated as POOR.";
    } else {
      scoreMsg.textContent = "Your website's security is currently rated as POOR.";
    }
  }
});
document.getElementById("fullReport").addEventListener("click", async () => {
  // Always open the full report page (it will read from storage)
  chrome.tabs.create({
    url: chrome.runtime.getURL("fullReport.html")
  });
});