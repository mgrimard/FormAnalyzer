const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const background = fs.readFileSync(path.join(root, "background.js"), "utf8");
const results = fs.readFileSync(path.join(root, "results.js"), "utf8");

function setup(formUrl, { fetchError, response, setError, getError } = {}) {
    const data = {};
    const errors = [];
    const session = {
        async set(values) {
            if (setError) {
                const error = setError;
                setError = null;
                throw error;
            }
            Object.assign(data, values);
        },
        async get() {
            if (getError) throw getError;
            return { ...data };
        }
    };
    const elements = Object.fromEntries(
        ["status", "questions", "error-container"].map(id => [id, makeElement()])
    );
    const document = {
        getElementById(id) { return elements[id]; },
        createElement() { return makeElement(); }
    };
    let onClicked;
    let opened = 0;
    const chrome = {
        storage: { session },
        action: { onClicked: { addListener(listener) { onClicked = listener; } } },
        scripting: { async executeScript() { return [{ result: formUrl }]; } },
        runtime: { getURL(file) { return file; } },
        tabs: { async create() { opened++; } }
    };
    vm.runInNewContext(background, {
        chrome,
        console: { error(...args) { errors.push(args); } },
        fetch: async () => {
            if (fetchError) throw fetchError;
            return response || { ok: true, json: async () => ({ title: "Test form", questions: [] }) };
        }
    });
    return {
        data,
        errors,
        elements,
        async click() { await onClicked({ id: 1 }); },
        async render() { await vm.runInNewContext(results, { chrome, document }); },
        get opened() { return opened; }
    };
}

function makeElement() {
    return {
        textContent: "",
        children: [],
        appendChild(child) { this.children.push(child); }
    };
}

test("stores form data in session storage and renders it", async () => {
    const app = setup("https://forms.cloud.microsoft/form");
    await app.click();
    await app.render();

    assert.equal(app.data.formData.title, "Test form");
    assert.equal(app.data.error, null);
    assert.equal(app.elements.status.textContent, "Test form · 0 questions");
    assert.equal(app.opened, 1);
});

test("stores analysis errors in session storage and renders them", async () => {
    const app = setup(undefined);
    await app.click();
    await app.render();

    assert.equal(app.data.error, "Open a Microsoft Forms page first.");
    assert.equal(app.elements.status.textContent, "Failed to analyze form");
    assert.equal(app.elements["error-container"].children[0].children[1].textContent, app.data.error);
    assert.equal(app.opened, 1);
});

test("displays a failed form request", async () => {
    const app = setup("https://forms.cloud.microsoft/form", {
        fetchError: new Error("Network request failed")
    });
    await app.click();
    await app.render();

    assert.equal(app.data.error, "Network request failed");
    assert.equal(app.elements["error-container"].children[0].children[1].textContent, "Network request failed");
    assert.equal(app.errors.length, 1);
});

test("displays HTTP errors without treating the response as form data", async () => {
    let parsed = false;
    const app = setup("https://forms.cloud.microsoft/form", {
        response: {
            ok: false,
            status: 401,
            async json() {
                parsed = true;
                return { title: "Not a form" };
            }
        }
    });
    await app.click();
    await app.render();

    assert.equal(parsed, false);
    assert.equal(app.data.formData, undefined);
    assert.equal(app.data.error, "Forms request failed (HTTP 401).");
    assert.equal(app.elements.status.textContent, "Failed to analyze form");
    assert.equal(app.elements["error-container"].children[0].children[1].textContent, app.data.error);
});

test("displays a session storage quota failure if the error can be saved", async () => {
    const app = setup("https://forms.cloud.microsoft/form", {
        setError: new Error("QUOTA_BYTES exceeded")
    });
    await app.click();
    await app.render();

    assert.equal(app.data.formData, undefined);
    assert.equal(app.data.error, "Session storage quota exceeded. Reload the extension and try again.");
    assert.equal(app.elements["error-container"].children[0].children[1].textContent, app.data.error);
    assert.equal(app.errors.length, 2);
});

test("displays a session storage read failure", async () => {
    const app = setup(undefined, { getError: new Error("Storage unavailable") });
    await app.render();

    assert.equal(app.elements.status.textContent, "Error loading form");
    assert.equal(app.elements["error-container"].children[0].children[1].textContent, "Storage unavailable");
});
