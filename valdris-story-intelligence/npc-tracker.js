(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const patterns = {
    appearance: /(\b[A-Z][a-z]+\b).*?(tall|short|lithe|muscular|stocky|gaunt).*?(blonde|black|brown|red|silver)\s(hair)/i,
    eyes: /(\b[A-Z][a-z]+\b).*?(blue|green|brown|hazel|gray)\s(eyes)/i,
    race: /(\b[A-Z][a-z]+\b).*?(elf|human|dwarf|orc|tiefling|gnome)/i,
    age: /(\b[A-Z][a-z]+\b).*?(young|middle-aged|elderly|ancient)/i,
    personality: /(\b[A-Z][a-z]+\b).*?(kind|ruthless|sarcastic|cheerful|stoic|cautious)/i,
    role: /(\b[A-Z][a-z]+\b).*?(captain|merchant|priest|hunter|mage|smith)/i,
    faction: /(\b[A-Z][a-z]+\b).*?\bmember of\s([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)/i,
    relationship: /(\b[A-Z][a-z]+\b).*?\b(friend|rival|mentor|brother|sister|father|mother)\b\s(?:of)?\s?(\b[A-Z][a-z]+\b)/i
  };

  const ensureProfile = (entity) => {
    if (!entity.profile) {
      entity.profile = {
        appearance: "",
        personality: "",
        role: "",
        faction: "",
        relationships: []
      };
    }
    return entity.profile;
  };

  const updateFromText = (text, database) => {
    const npcs = database.getAllEntities("npcs");
    npcs.forEach((npc) => {
      const profile = ensureProfile(npc);
      const nameRegex = new RegExp(`\\b${npc.name}\\b`, "i");
      if (!nameRegex.test(text)) return;

      const appearanceMatch = patterns.appearance.exec(text);
      if (appearanceMatch) {
        profile.appearance = `${appearanceMatch[2]} build, ${appearanceMatch[3]} ${appearanceMatch[4]}`;
      }
      const eyesMatch = patterns.eyes.exec(text);
      if (eyesMatch) {
        profile.appearance = `${profile.appearance} ${eyesMatch[2]} ${eyesMatch[3]}`.trim();
      }
      const raceMatch = patterns.race.exec(text);
      if (raceMatch) {
        profile.appearance = `${profile.appearance} ${raceMatch[2]}`.trim();
      }
      const ageMatch = patterns.age.exec(text);
      if (ageMatch) {
        profile.appearance = `${profile.appearance} ${ageMatch[2]}`.trim();
      }
      const personalityMatch = patterns.personality.exec(text);
      if (personalityMatch) {
        profile.personality = personalityMatch[2];
      }
      const roleMatch = patterns.role.exec(text);
      if (roleMatch) {
        profile.role = roleMatch[2];
      }
      const factionMatch = patterns.faction.exec(text);
      if (factionMatch) {
        profile.faction = factionMatch[2];
      }
      const relationshipMatch = patterns.relationship.exec(text);
      if (relationshipMatch) {
        profile.relationships.push({
          type: relationshipMatch[2],
          target: relationshipMatch[3]
        });
      }

      database.updateEntity("npcs", npc.name, { profile });
    });
  };

  const generateProfileSummary = (npc) => {
    const profile = npc.profile || {};
    return `${npc.name}: ${profile.appearance || "No appearance"}. ${profile.personality || "No personality"}. Role: ${profile.role || "Unknown"}.`;
  };

  const generateDetailedProfile = (npc) => {
    const profile = npc.profile || {};
    const relationships = (profile.relationships || [])
      .map((rel) => `${rel.type} of ${rel.target}`)
      .join(", ");
    return [
      `Name: ${npc.name}`,
      `Appearance: ${profile.appearance || "Unknown"}`,
      `Personality: ${profile.personality || "Unknown"}`,
      `Role: ${profile.role || "Unknown"}`,
      `Faction: ${profile.faction || "Unknown"}`,
      `Relationships: ${relationships || "Unknown"}`
    ].join("\n");
  };

  ValdrisStory.NpcTracker = {
    updateFromText,
    generateProfileSummary,
    generateDetailedProfile
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
