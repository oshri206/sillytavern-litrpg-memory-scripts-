(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const STORAGE_KEY = "valdris_story_state";
  const defaultState = () => ({
    entities: {
      npcs: {},
      locations: {},
      items: {},
      factions: {},
      quests: {}
    },
    lorebook: {
      entries: {}
    },
    relationships: {
      edges: []
    },
    plots: {
      threads: {}
    },
    memory: {
      moments: [],
      facts: {},
      sessions: []
    },
    timeline: {
      events: [],
      eras: []
    },
    settings: {
      maxRecentEntities: 8
    }
  });

  const StateManager = {
    load() {
      if (typeof localStorage === "undefined") {
        return defaultState();
      }
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return defaultState();
      }
      try {
        const parsed = JSON.parse(raw);
        return { ...defaultState(), ...parsed };
      } catch (error) {
        console.warn("ValdrisStory: failed to parse state, resetting.", error);
        return defaultState();
      }
    },
    save(state) {
      if (typeof localStorage === "undefined") {
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },
    update(state, updater) {
      const next = updater(state);
      this.save(next);
      return next;
    }
  };

  ValdrisStory.StateManager = StateManager;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
