const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "shared.js"), "utf8");
const shared = vm.createContext({});
vm.runInContext(source, shared);

test("generates expressions for single and multiple response questions", () => {
    assert.equal(shared.buildExpression({ id: "question-id" }), "body('Get_response_details')?['question-id']");
    assert.equal(
        shared.buildExpression({ id: "question-id", allowMultipleValues: true }),
        "join(body('Get_response_details')?['question-id'], ', ')"
    );
});

test("resolves branching targets and preserves unknown IDs", () => {
    const info = {
        Choices: [
            { Description: "Yes", BranchInfo: { TargetQuestionId: "known" } },
            { Description: "No", BranchInfo: { TargetQuestionId: "unknown" } }
        ],
        BranchInfo: { ToTheEnd: true }
    };
    const branches = shared.describeBranching(info, new Map([["known", "Next question"]]));

    assert.deepEqual(Array.from(branches, branch => ({ ...branch })), [
        { choice: "Yes", target: "Next question" },
        { choice: "No", target: "unknown" },
        { choice: "", target: "End of form" }
    ]);
});

test("handles malformed question metadata without displaying choices", () => {
    const info = shared.parseJsonSafe("{invalid");
    assert.equal(shared.describeChoices(info).length, 0);
    assert.equal(shared.describeBranching(info, new Map()).length, 0);
});
