// background.js
chrome.action.onClicked.addListener((tab) => {
  chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: getActiveTabURL,
  });
});

function getActiveTabURL() {
  chrome.runtime.sendMessage({ url: window.location.href });
}
