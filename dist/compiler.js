"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.compile = compile;
function compile(visualModel) {
    const machineNodes = {};
    let startNodeId = '';
    // Helper to find outgoing edges for a node
    const getOutgoingEdges = (nodeId) => {
        return visualModel.edges.filter(e => e.source === nodeId);
    };
    // 1. Convert Nodes
    for (const vNode of visualModel.nodes) {
        let kind = 'instruction';
        // Map Visual Type to Machine Kind
        switch (vNode.type) {
            case 'question':
                kind = 'question';
                break;
            case 'instruction':
                kind = 'instruction';
                break; // or 'start'/'end' if we want specific kinds
            case 'condition':
                kind = 'branch';
                break;
            case 'group': continue; // Skip groups for machine model? Or treat as container? Assuming skip or flatten.
            default: kind = 'instruction';
        }
        // Check for Start/End by convention
        if (vNode.title?.toLowerCase() === 'start')
            kind = 'start';
        if (vNode.title?.toLowerCase() === 'end')
            kind = 'end';
        if (kind === 'start')
            startNodeId = vNode.id;
        const transitions = [];
        const edges = getOutgoingEdges(vNode.id);
        for (const edge of edges) {
            transitions.push({
                condition: edge.label, // e.g. "true", "false", "positive"
                targetNodeId: edge.target
            });
        }
        const mNode = {
            id: vNode.id,
            kind,
            transitions,
            question_id: vNode.data?.linkedQuestionIds?.[0], // Taking the first linked question
            // scoring: ... (could come from data)
        };
        machineNodes[mNode.id] = mNode;
    }
    if (!startNodeId && visualModel.nodes.length > 0) {
        // Fallback: use the first node
        startNodeId = visualModel.nodes[0].id;
    }
    return {
        nodes: machineNodes,
        startNodeId
    };
}
