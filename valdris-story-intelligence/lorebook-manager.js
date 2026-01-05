(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const templates = {
    npcs: ({ name, profile }) =>
      `NPC: ${name}\nAppearance: ${profile?.appearance || "Unknown"}\nPersonality: ${profile?.personality || "Unknown"}\nRole: ${profile?.role || "Unknown"}`,
    locations: ({ name, profile }) =>
      `Location: ${name}\nType: ${profile?.type || "Unknown"}\nAtmosphere: ${profile?.atmosphere || "Unknown"}\nPOIs: ${profile?.pois?.join(", ") || "Unknown"}`,
    items: ({ name, profile }) =>
      `Item: ${name}\nType: ${profile?.type || "Unknown"}\nMaterial: ${profile?.material || "Unknown"}\nProperties: ${profile?.properties || "None"}`,
    factions: ({ name, profile }) =>
      `Faction: ${name}\nDescription: ${profile?.description || "Unknown"}\nAllegiance: ${profile?.allegiance || "Unknown"}`,
    quests: ({ name, profile }) =>
      `Quest: ${name}\nStatus: ${profile?.status || "Unknown"}\nDetails: ${profile?.details || "Unknown"}`
  };

  const buildKey = (entity) => {
    const aliases = entity.aliases || [];
    return [entity.name, ...aliases].join(", ");
  };

  const createEntry = (entity) => {
    const formatter = templates[entity.type] || ((ent) => `${ent.type}: ${ent.name}`);
    return {
      key: buildKey(entity),
      content: formatter(entity)
    };
  };

  const syncEntries = (state, database) => {
    const entries = {};
    Object.entries(database.state.entities).forEach(([type, map]) => {
      Object.values(map).forEach((entity) => {
        const entry = createEntry(entity);
        entries[entity.name.toLowerCase()] = {
          ...entry,
          type
        };
      });
    });
    state.lorebook.entries = entries;
    return entries;
  };

  ValdrisStory.LorebookManager = {
    templates,
    createEntry,
    syncEntries
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
