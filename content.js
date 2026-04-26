// content.js

// Function to get the current tab's URL
function getCurrentTabUrl(callback) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const currentTabUrl = tabs[0]?.url;
        callback(currentTabUrl);
    });
}

// Listen for messages from popup.js to retrieve URLs for comparison
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "getUrl") {
        getCurrentTabUrl((url) => {
            sendResponse({ url });
        });
        return true; // Keep the message channel open for async sendResponse
    }
});
