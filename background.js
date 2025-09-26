chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "getCookies") {
    chrome.cookies.getAll({ url: msg.url }, (cookies) => {
      sendResponse({ count: cookies.length });
    });
    return true; // keep channel open for async response
  }
});