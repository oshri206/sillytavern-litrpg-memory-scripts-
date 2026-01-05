(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const groupBy = (list, key) => {
    return list.reduce((acc, item) => {
      const group = item[key] || "Unknown";
      acc[group] = acc[group] || [];
      acc[group].push(item);
      return acc;
    }, {});
  };

  const generateFullBible = (state, database, format = "markdown") => {
    const npcs = database.getAllEntities("npcs");
    const locations = database.getAllEntities("locations");
    const items = database.getAllEntities("items");
    const factions = database.getAllEntities("factions");
    const quests = database.getAllEntities("quests");

    const overview = {
      npcCount: npcs.length,
      locationCount: locations.length,
      itemCount: items.length,
      factionCount: factions.length,
      questCount: quests.length
    };

    const data = {
      overview,
      characters: groupBy(npcs, "importance"),
      locations: groupBy(locations, "type"),
      items,
      factions,
      relationships: state.relationships.edges,
      plots: Object.values(state.plots.threads),
      timeline: state.timeline.events
    };

    if (format === "json") {
      return JSON.stringify(data, null, 2);
    }

    return [
      "# Story Bible",
      "## Overview",
      `NPCs: ${overview.npcCount}, Locations: ${overview.locationCount}, Items: ${overview.itemCount}`,
      "## Characters",
      JSON.stringify(data.characters, null, 2),
      "## Locations",
      JSON.stringify(data.locations, null, 2),
      "## Items",
      JSON.stringify(items, null, 2),
      "## Factions",
      JSON.stringify(factions, null, 2),
      "## Relationships",
      JSON.stringify(state.relationships.edges, null, 2),
      "## Plots",
      JSON.stringify(Object.values(state.plots.threads), null, 2),
      "## Timeline",
      JSON.stringify(state.timeline.events, null, 2)
    ].join("\n");
  };

  ValdrisStory.StoryBible = {
    generateFullBible
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
