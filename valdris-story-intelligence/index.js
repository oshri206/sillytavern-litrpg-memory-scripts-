(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const ensureSystems = () => {
    const state = ValdrisStory.StateManager.load();
    const database = new ValdrisStory.EntityDatabase(state);
    const inventory = new Set();

    const processMessage = (text) => {
      const detections = ValdrisStory.EntityDetector.detectEntities(text, database);
      ValdrisStory.NpcTracker.updateFromText(text, database);
      ValdrisStory.LocationTracker.updateFromText(text, database);
      ValdrisStory.ItemTracker.updateFromText(text, database, inventory);
      ValdrisStory.RelationshipWeb.inferFromText(text, state);
      ValdrisStory.PlotTracker.detectPlots(text, state);
      ValdrisStory.MemorySystem.addMoment(state, text.slice(0, 120), detections.map((d) => d.entity.name));
      ValdrisStory.LorebookManager.syncEntries(state, database);
      ValdrisStory.StateManager.save(state);
      updateUi(state, database, detections);
      return detections;
    };

    const getStoryContext = () => {
      const entitySummaries = [
        ...database.getAllEntities("npcs"),
        ...database.getAllEntities("locations"),
        ...database.getAllEntities("items")
      ]
        .slice(-10)
        .map((entity) => `${entity.type}: ${entity.name}`)
        .join(" | ");
      const relationshipInfo = state.relationships.edges
        .slice(-5)
        .map((edge) => `${edge.source} ${edge.type} ${edge.target}`)
        .join("; ");
      const plotStatus = Object.values(state.plots.threads)
        .slice(-3)
        .map((thread) => `${thread.name} (${thread.status})`)
        .join("; ");

      return [
        `Entities: ${entitySummaries}`,
        `Relationships: ${relationshipInfo}`,
        `Plots: ${plotStatus}`,
        ValdrisStory.MemorySystem.getMemoryContext(state)
      ].join("\n");
    };

    const initializeHooks = () => {
      if (typeof document === "undefined") return;
      document.addEventListener("message_received", (event) => {
        const text = event.detail?.text || event.detail?.message || "";
        if (text) processMessage(text);
      });
    };

    initializeHooks();
    updateUi(state, database, []);

    ValdrisStory.getStoryContext = getStoryContext;
    ValdrisStory.processMessage = processMessage;
    ValdrisStory.state = state;
    ValdrisStory.database = database;
    ValdrisStory.inventory = inventory;
  };

  const updateUi = (state, database, detections) => {
    if (typeof document === "undefined") return;
    let panel = document.getElementById("valdris-story-panel");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "valdris-story-panel";
      panel.innerHTML = `
        <div class="valdris-header">Valdris Story Intelligence</div>
        <div class="valdris-counts"></div>
        <div class="valdris-recent"></div>
        <div class="valdris-actions">
          <button class="valdris-btn" data-action="relationships">Relationship Web</button>
          <button class="valdris-btn" data-action="bible">Export Story Bible</button>
        </div>
      `;
      document.body.appendChild(panel);
      panel.addEventListener("click", (event) => {
        const action = event.target?.dataset?.action;
        if (action === "relationships") {
          console.log("Relationship network", ValdrisStory.RelationshipWeb.buildVisualizationData(state));
        }
        if (action === "bible") {
          const bible = ValdrisStory.StoryBible.generateFullBible(state, database, "markdown");
          console.log("Story Bible", bible);
        }
      });
    }

    const counts = panel.querySelector(".valdris-counts");
    const recent = panel.querySelector(".valdris-recent");
    counts.textContent = `NPCs: ${database.getAllEntities("npcs").length} | Locations: ${database.getAllEntities("locations").length} | Items: ${database.getAllEntities("items").length}`;

    const recentList = detections.slice(-state.settings.maxRecentEntities).map((d) => `${d.type}: ${d.entity.name}`);
    recent.textContent = recentList.length ? `Recent: ${recentList.join(", ")}` : "Recent: None";
  };

  ValdrisStory.init = ensureSystems;

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", ensureSystems);
    } else {
      ensureSystems();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
