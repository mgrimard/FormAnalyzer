function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function renderError(errorMessage) {
    const container = document.getElementById("error-container");
    const alert = el("div", "alert error");
    
    const title = el("div", "alert-title");
    title.textContent = "Error";
    alert.appendChild(title);
    
    const message = el("div", "alert-message");
    message.textContent = errorMessage;
    alert.appendChild(message);
    
    container.appendChild(alert);
}

function renderList(label, items) {
    const section = el("div", "section");
    section.appendChild(el("div", "section-label", label));

    const ul = el("ul");
    items.forEach(item => ul.appendChild(el("li", null, item)));
    section.appendChild(ul);
    return section;
}

function renderBranching(branches) {
    const section = el("div", "section");
    section.appendChild(el("div", "section-label", "Branching"));

    const ul = el("ul");
    branches.forEach(b => {
        const li = el("li");
        if (b.choice) {
            li.appendChild(document.createTextNode(b.choice + " → "));
        }
        li.appendChild(el("span", "branch-target", b.target));
        ul.appendChild(li);
    });
    section.appendChild(ul);
    return section;
}

function renderCard(q, titleById, number) {
    const info = parseJsonSafe(q.questionInfo);
    const card = el("div", "card");

    const header = el("div", "card-header");
    header.appendChild(el("div", "question-title", `${number}. ${q.formsProRTQuestionTitle || q.title || ""}`));

    const badges = el("div");
    badges.appendChild(el("span", "badge", TYPE_LABELS[q.type] || q.type || ""));
    if (q.required) badges.appendChild(el("span", "badge required", "Required"));
    header.appendChild(badges);
    card.appendChild(header);

    const meta = describeInput(info, q.type);
    card.appendChild(el("div", "meta", `ID: ${q.id || ""}${meta ? " · " + meta : ""}`));

    const choices = describeChoices(info);
    if (choices.length) card.appendChild(renderList("Choices", choices));

    const branches = describeBranching(info, titleById);
    if (branches.length) card.appendChild(renderBranching(branches));

    const expr = el("div", "section");

    const labelRow = el("div", "label-row");
    labelRow.appendChild(el("div", "section-label", "Power Automate"));

    const expression = buildExpression(q);
    const copyBtn = el("button", "copy-btn", "Copy");
    copyBtn.addEventListener("click", async () => {
        await navigator.clipboard.writeText(expression);
        copyBtn.textContent = "Copied";
        copyBtn.classList.add("copied");
        setTimeout(() => {
            copyBtn.textContent = "Copy";
            copyBtn.classList.remove("copied");
        }, 1500);
    });
    labelRow.appendChild(copyBtn);
    expr.appendChild(labelRow);

    expr.appendChild(el("code", null, expression));
    card.appendChild(expr);

    return card;
}

async function render() {
    try {
        const { formData: form, error } = await chrome.storage.session.get(["formData", "error"]);
        const status = document.getElementById("status");
        const container = document.getElementById("questions");

        if (error) {
            renderError(error);
            status.textContent = "Failed to analyze form";
            return;
        }

        if (!form) {
            status.textContent = "No form data found. Click the Forms Analyzer icon on a Microsoft Forms page.";
            return;
        }

        const formId = form.trackingId || "";
        status.textContent = `${form.title || "Form"}${formId ? ` (${formId})` : ""} · ${(form.questions || []).length} questions`;

        const titleById = new Map(
            (form.questions || []).map(q => [q.id, q.formsProRTQuestionTitle || q.title || ""])
        );

        [...(form.questions || [])]
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .forEach((q, i) => container.appendChild(renderCard(q, titleById, i + 1)));
    } catch (e) {
        const errorMsg = e.message || "Failed to load form data";
        renderError(errorMsg);
        document.getElementById("status").textContent = "Error loading form";
    }
}

render().catch(e => {
    renderError(e.message || "An unexpected error occurred");
    document.getElementById("status").textContent = "Error";
});