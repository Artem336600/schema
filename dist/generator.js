"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateSkeleton = generateSkeleton;
function generateSkeleton(options) {
    const { skills, weights, dbQuestions, maxQuestionsPerSkill = 3 } = options;
    const nodes = [];
    const edges = [];
    let yOffset = 0;
    const xCenter = 400;
    const Y_GAP = 150;
    const NODE_WIDTH = 200;
    const CONDITION_OFFSET = 200;
    // Helper to add node
    const addNode = (type, title, content, x, y, data = {}) => {
        const node = {
            id: `node-${nodes.length + 1}`,
            type,
            title,
            content,
            position: { x, y },
            data
        };
        nodes.push(node);
        return node;
    };
    // Helper to add edge
    const addEdge = (source, target, label) => {
        edges.push({
            id: `edge-${edges.length + 1}`,
            source,
            target,
            label
        });
    };
    // 1. Start Node
    let lastNode = addNode('instruction', 'Start', 'Interview Start', xCenter, yOffset);
    yOffset += Y_GAP;
    // 2. Select questions per skill
    for (const skill of skills) {
        const skillWeight = weights[skill.id] || 1;
        // Simple relevance scoring: check if question has the skill
        // In a real app, this might be more complex
        const relevantQuestions = dbQuestions
            .filter(q => q.skills.includes(skill.id))
            .map(q => ({
            question: q,
            score: q.difficulty * skillWeight // Example scoring
        }))
            .sort((a, b) => b.score - a.score) // Descending score
            .slice(0, maxQuestionsPerSkill);
        if (relevantQuestions.length === 0)
            continue;
        // Create a group/section header maybe? Or just add questions.
        // Let's add questions.
        for (const { question } of relevantQuestions) {
            const qNode = addNode('question', `Question: ${question.id}`, question.text, xCenter, yOffset, { linkedQuestionIds: [question.id] });
            addEdge(lastNode.id, qNode.id);
            yOffset += Y_GAP;
            lastNode = qNode;
            // Check branching
            if (question.checkpoints && question.checkpoints.length > 0) {
                // Add a condition node
                const condNode = addNode('condition', 'Check', 'Evaluate Answer', xCenter, yOffset);
                addEdge(lastNode.id, condNode.id);
                yOffset += Y_GAP;
                lastNode = condNode;
                // For simplicity in this linear skeleton, we'll just continue from one branch 
                // and leave others dangling or merge back. 
                // The instruction says: condition -> positive -> nextA, condition -> negative -> nextB.
                // For a linear "skeleton", maybe we just create placeholders?
                // Let's create a "Next Step" which the positive branch goes to.
                // The negative branch could go to a generic "end" or "review".
                // Actually, for a skeleton, let's keep it simple:
                // Condition -> (Positive) -> Next Question
                //           -> (Negative) -> [Optional: Remedial Instruction] -> Next Question (merge)
                // For now, just linking linear flow to the 'positive' outcome
                // And maybe a stub for negative.
            }
        }
    }
    // 3. End Node
    const endNode = addNode('instruction', 'End', 'Interview Complete', xCenter, yOffset);
    addEdge(lastNode.id, endNode.id);
    return { nodes, edges };
}
