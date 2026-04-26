document.addEventListener("DOMContentLoaded", () => {
    // Fetch open tabs and display them for comparison
    chrome.tabs.query({ currentWindow: true }, (tabs) => {
        const tabsContainer = document.getElementById("tabs-container");

        // Display tabs as checkboxes
        tabs.forEach((tab, index) => {
            const tabDiv = document.createElement("div");
            tabDiv.className = "tab-selection";
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.value = tab.url;
            checkbox.id = `tab-${index}`;
            checkbox.className = "tab-checkbox";

            const label = document.createElement("label");
            label.htmlFor = `tab-${index}`;
            label.innerText = tab.title;

            tabDiv.appendChild(checkbox);
            tabDiv.appendChild(label);
            tabsContainer.appendChild(tabDiv);
        });

        // Monitor checkbox selection and enable button when exactly two tabs are selected
        document.querySelectorAll(".tab-checkbox").forEach((checkbox) => {
            checkbox.addEventListener("change", updateButtonState);
        });
    });

    // Summarization Button
    document.getElementById("summarize-btn").addEventListener("click", async () => {
        document.getElementById("summarization-response").innerText = "Summarizing...";
        const url = await getCurrentTabUrl();
        const response = await sendRequest("http://127.0.0.1:5000/summarize", { url });
        document.getElementById("summarization-response").innerText = response.summary || "Error in summarizing.";
    });

    // Comparison Button
    document.getElementById("compare-button").addEventListener("click", async () => {
        const selectedUrls = Array.from(document.querySelectorAll(".tab-checkbox:checked")).map(cb => cb.value);

        // Ensure only two tabs are selected
        if (selectedUrls.length === 2) {
            try {
                const response = await fetch("http://127.0.0.1:5000/compare", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ url1: selectedUrls[0], url2: selectedUrls[1] })
                });

                const result = await response.json();
                if (result.comparison) {
                    document.getElementById("comparison-result").innerText = result.comparison;
                } else {
                    document.getElementById("comparison-result").innerText = "Error: " + result.error;
                }
            } catch (error) {
                document.getElementById("comparison-result").innerText = "Failed to fetch comparison: " + error;
            }
        } else {
            alert("Please select exactly two tabs.");
        }
    });

    // Query Button
    document.getElementById("query-btn").addEventListener("click", async () => {
        const query = document.getElementById("query-input").value;
        if (query) {
            const url = await getCurrentTabUrl();
            const response = await sendRequest("http://127.0.0.1:5000/query", { url, query });
            document.getElementById("query-response").innerText = response.answer || "Error in fetching answer.";
        } else {
            document.getElementById("query-response").innerText = "Please provide a query.";
        }
    });
});

// Helper functions
async function sendRequest(url, data) {
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        const responseData = await response.json();
        return responseData;
    } catch (error) {
        console.error("Request failed:", error);
        return { error: "Request failed." };
    }
}

async function getCurrentTabUrl() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab.url;
}

function updateButtonState() {
    const selectedCheckboxes = document.querySelectorAll(".tab-checkbox:checked").length;
    const compareButton = document.getElementById("compare-button");
    compareButton.disabled = selectedCheckboxes !== 2;  // Only enable when exactly two tabs are selected
}
