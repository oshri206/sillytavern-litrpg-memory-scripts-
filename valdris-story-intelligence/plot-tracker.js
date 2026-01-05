(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const plotKeywords = /(quest|mission|mystery|romance|betrayal|prophecy)/i;

  const detectPlots = (text, state) => {
    const match = plotKeywords.exec(text);
    if (!match) return [];
    const nameMatch = /\b(?:quest|mission|mystery|romance)\s(?:to|of)\s([A-Za-z\s]+)/i.exec(text);
    const name = nameMatch ? nameMatch[1].trim() : match[0];
    const id = name.toLowerCase();
    const existing = state.plots.threads[id];
    const thread = {
      name,
      type: match[0].toLowerCase(),
      status: existing?.status || "active",
      priority: existing?.priority || "medium",
      involved: existing?.involved || [],
      stages: existing?.stages || []
    };
    state.plots.threads[id] = thread;
    return [thread];
  };

  const linkPlots = (state, plotA, plotB) => {
    const threadA = state.plots.threads[plotA.toLowerCase()];
    if (!threadA) return;
    threadA.related = threadA.related || [];
    if (!threadA.related.includes(plotB)) {
      threadA.related.push(plotB);
    }
  };

  ValdrisStory.PlotTracker = {
    detectPlots,
    linkPlots
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
