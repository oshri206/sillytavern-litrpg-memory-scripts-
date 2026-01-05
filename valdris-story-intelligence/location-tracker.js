(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const ambiancePatterns = {
    sounds: /(echoing|whispering|clattering|silent|rumbling)\s(?:sounds|noise|air)/i,
    smells: /(scent|aroma|stench|fragrance)\s(?:of)?\s?([A-Za-z]+)/i,
    mood: /(eerie|warm|foreboding|cheerful|melancholic|tense)/i
  };

  const updateFromText = (text, database) => {
    const locations = database.getAllEntities("locations");
    locations.forEach((location) => {
      const profile = location.profile || { visits: 0, connections: [], pois: [] };
      const nameRegex = new RegExp(`\\b${location.name}\\b`, "i");
      if (!nameRegex.test(text)) return;

      profile.visits += 1;
      const soundsMatch = ambiancePatterns.sounds.exec(text);
      const smellsMatch = ambiancePatterns.smells.exec(text);
      const moodMatch = ambiancePatterns.mood.exec(text);
      profile.atmosphere = [
        soundsMatch ? soundsMatch[1] : "",
        smellsMatch ? `smell of ${smellsMatch[2]}` : "",
        moodMatch ? moodMatch[1] : ""
      ]
        .filter(Boolean)
        .join(", ");

      const connectionMatch = /\bfrom\s([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\b/i.exec(text);
      if (connectionMatch && !profile.connections.includes(connectionMatch[1])) {
        profile.connections.push(connectionMatch[1]);
      }

      const poiMatch = /\b(?:inn|market|temple|forge|dock|tower)\b/i.exec(text);
      if (poiMatch && !profile.pois.includes(poiMatch[0])) {
        profile.pois.push(poiMatch[0]);
      }

      database.updateEntity("locations", location.name, { profile });
    });
  };

  ValdrisStory.LocationTracker = {
    updateFromText
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
