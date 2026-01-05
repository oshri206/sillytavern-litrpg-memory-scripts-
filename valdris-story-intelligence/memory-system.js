(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const addMoment = (state, summary, entities = []) => {
    state.memory.moments.push({
      summary,
      entities,
      timestamp: new Date().toISOString()
    });
  };

  const addFact = (state, category, fact) => {
    if (!state.memory.facts[category]) {
      state.memory.facts[category] = [];
    }
    state.memory.facts[category].push(fact);
  };

  const addSessionSummary = (state, summary) => {
    state.memory.sessions.push({
      summary,
      timestamp: new Date().toISOString()
    });
  };

  const getMemoryContext = (state) => {
    const recent = state.memory.moments.slice(-5).map((m) => `- ${m.summary}`);
    const facts = Object.entries(state.memory.facts)
      .map(([cat, list]) => `${cat}: ${list.slice(-3).join("; ")}`)
      .join("\n");
    return ["Recent Moments:", ...recent, "", "Key Facts:", facts].join("\n");
  };

  ValdrisStory.MemorySystem = {
    addMoment,
    addFact,
    addSessionSummary,
    getMemoryContext
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
