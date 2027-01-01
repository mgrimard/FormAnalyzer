async function safeSetStorage(data) {
    try {
        await chrome.storage.session.set(data);
    } catch (e) {
        console.error("Storage error:", e);
        
        const errorMsg = e.message.includes("QUOTA_BYTES")
            ? "Session storage quota exceeded. Reload the extension and try again."
            : "Failed to save form data: " + e.message;
        
        throw new Error(errorMsg);
    }
}

chrome.action.onClicked.addListener(async (tab) => {
    try {
        const [injection] = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => performance
                .getEntriesByType("resource")
                .find(r =>
                    r.name.includes("/light/forms(") &&
                    r.name.includes("questions($expand=choices)")
                )
                ?.name
        });

        const formUrl = injection?.result;
        if (!formUrl)
            throw new Error("Open a Microsoft Forms page first.");

        const response = await fetch(formUrl, { credentials: "include" });
        if (!response.ok)
            throw new Error(`Forms request failed (HTTP ${response.status}).`);

        const form = await response.json();

        await safeSetStorage({ formData: form, error: null });
        await chrome.tabs.create({ url: chrome.runtime.getURL("results.html") });
    } catch (e) {
        const errorMessage = e.message || String(e);
        console.error("Forms Analyzer:", e);
        
        try {
            await chrome.storage.session.set({ error: errorMessage });
        } catch (storageError) {
            console.error("Failed to store error:", storageError);
        }
        
        await chrome.tabs.create({ url: chrome.runtime.getURL("results.html") });
    }
});