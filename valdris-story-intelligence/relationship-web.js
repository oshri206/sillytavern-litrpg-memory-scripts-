(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const relationshipPatterns = [
    { type: "family", regex: /\b([A-Z][a-z]+)'s\s(father|mother|brother|sister|son|daughter)\b/i },
    { type: "romantic", regex: /\b([A-Z][a-z]+)\s(loves|admires)\s([A-Z][a-z]+)\b/i },
    { type: "friendship", regex: /\b([A-Z][a-z]+)\s(friend|ally)\s([A-Z][a-z]+)\b/i },
    { type: "rivalry", regex: /\b([A-Z][a-z]+)\s(rival|nemesis)\s([A-Z][a-z]+)\b/i },
    { type: "employment", regex: /\b([A-Z][a-z]+)\s(works for|serves)\s([A-Z][a-z]+)\b/i },
    { type: "mentorship", regex: /\b([A-Z][a-z]+)\s(mentor|student)\s([A-Z][a-z]+)\b/i },
    { type: "allegiance", regex: /\b([A-Z][a-z]+)\s(sworn to|pledged to)\s([A-Z][a-z]+)\b/i },
    { type: "membership", regex: /\b([A-Z][a-z]+)\s(member of)\s([A-Z][a-z]+)\b/i }
  ];

  const addRelationship = (state, source, target, type, descriptor) => {
    state.relationships.edges.push({ source, target, type, descriptor });
  };

  const inferFromText = (text, state) => {
    relationshipPatterns.forEach((pattern) => {
      const match = pattern.regex.exec(text);
      if (!match) return;
      const source = match[1];
      const target = match[3] || match[2];
      addRelationship(state, source, target, pattern.type, match[0]);
    });
  };

  const getRelationshipChain = (state, start, end) => {
    const visited = new Set();
    const queue = [[start, [start]]];
    while (queue.length) {
      const [current, path] = queue.shift();
      if (current === end) return path;
      if (visited.has(current)) continue;
      visited.add(current);
      const neighbors = state.relationships.edges
        .filter((edge) => edge.source === current)
        .map((edge) => edge.target);
      neighbors.forEach((neighbor) => queue.push([neighbor, [...path, neighbor]]));
    }
    return [];
  };

  const getRelationshipNetwork = (state, focus) => {
    return state.relationships.edges.filter(
      (edge) => edge.source === focus || edge.target === focus
    );
  };

  const buildVisualizationData = (state) => {
    const nodes = new Map();
    const links = state.relationships.edges.map((edge) => {
      nodes.set(edge.source, { id: edge.source });
      nodes.set(edge.target, { id: edge.target });
      return { source: edge.source, target: edge.target, type: edge.type };
    });
    return { nodes: Array.from(nodes.values()), links };
  };

  ValdrisStory.RelationshipWeb = {
    inferFromText,
    addRelationship,
    getRelationshipChain,
    getRelationshipNetwork,
    buildVisualizationData
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
