const TYPE_LABELS = {
    "Question.TextField": "Text",
    "Question.Choice": "Choice",
    "Question.Rating": "Rating",
    "Question.Date": "Date",
    "Question.FileUpload": "File upload"
};

function parseJsonSafe(text) {
    try {
        return JSON.parse(text || "{}");
    } catch {
        return {};
    }
}

function describeInput(info, type) {
    if (info.IsNumber) return "Number";
    if (info.Multiline) return "Multiline text";
    if (type === "Question.TextField") return "Single-line text";
    if (type === "Question.Choice") return info.ChoiceType === 2 ? "Multiple choice" : "Single choice";
    return "";
}

function describeChoices(info) {
    return (info.Choices || [])
        .map(c => c.FormsProDisplayRTText || c.Description || "")
        .filter(Boolean);
}

function describeBranching(info, titleById) {
    const parts = (info.Choices || [])
        .filter(c => c.BranchInfo?.TargetQuestionId)
        .map(c => ({
            choice: c.FormsProDisplayRTText || c.Description,
            target: titleById.get(c.BranchInfo.TargetQuestionId) || c.BranchInfo.TargetQuestionId
        }));

    if (info.BranchInfo?.ToTheEnd)
        parts.push({ choice: "", target: "End of form" });

    return parts;
}

function buildExpression(q) {
    const base = `body('Get_response_details')?['${q.id || ''}']`;
    return q.allowMultipleValues
        ? `join(${base}, ', ')`
        : base;
}