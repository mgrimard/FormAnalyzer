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
        const form = await response.json();

        await chrome.storage.local.set({ formData: form });
        await chrome.tabs.create({ url: chrome.runtime.getURL("results.html") });
    } catch (e) {
        console.error("Forms Analyzer:", e);
    }
});