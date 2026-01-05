(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const checkConsistency = (state, database) => {
    const issues = [];
    const npcs = database.getAllEntities("npcs");
    npcs.forEach((npc) => {
      if (npc.status === "dead" && npc.mentions > 0) {
        issues.push({
          type: "dead_npc_present",
          message: `${npc.name} is marked dead but appears in recent text.`,
          suggestion: `Consider marking ${npc.name} as rumored or a flashback.`
        });
      }
      if (npc.profile?.appearance && npc.profile?.appearance.includes("blue eyes") && npc.profile?.appearance.includes("brown eyes")) {
        issues.push({
          type: "contradictory_description",
          message: `${npc.name} has conflicting eye colors.`,
          suggestion: `Pick the most recent description for ${npc.name}.`
        });
      }
    });

    const events = state.timeline.events;
    events.forEach((event, index) => {
      const next = events[index + 1];
      if (next && new Date(event.timestamp) > new Date(next.timestamp)) {
        issues.push({
          type: "timeline_causality",
          message: `Event order issue between ${event.title} and ${next.title}.`,
          suggestion: "Reorder events or correct timestamps."
        });
      }
    });

    const relationshipPairs = new Set();
    state.relationships.edges.forEach((edge) => {
      const key = `${edge.source}-${edge.target}`;
      if (relationshipPairs.has(key) && edge.type === "enmity") {
        issues.push({
          type: "relationship_contradiction",
          message: `${edge.source} has both friendship and enmity with ${edge.target}.`,
          suggestion: "Clarify the current relationship status."
        });
      }
      relationshipPairs.add(key);
    });

    return issues;
  };

  const generateReport = (issues) => {
    return issues.map((issue) => `- ${issue.message} (${issue.suggestion})`).join("\n");
  };

  ValdrisStory.ConflictResolver = {
    checkConsistency,
    generateReport
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
