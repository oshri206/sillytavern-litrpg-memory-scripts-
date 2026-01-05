(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const patterns = {
    material: /(iron|steel|silver|gold|obsidian|wooden)/i,
    condition: /(pristine|worn|cracked|gleaming|rusted)/i,
    magical: /(enchanted|glowing|cursed|blessed|runed)/i,
    effect: /(heals|burns|freezes|reveals|shields)/i
  };

  const updateFromText = (text, database, inventory) => {
    const items = database.getAllEntities("items");
    items.forEach((item) => {
      const profile = item.profile || { ownership: [] };
      const nameRegex = new RegExp(`\\b${item.name}\\b`, "i");
      if (!nameRegex.test(text)) return;

      const materialMatch = patterns.material.exec(text);
      const conditionMatch = patterns.condition.exec(text);
      const magicalMatch = patterns.magical.exec(text);
      const effectMatch = patterns.effect.exec(text);

      if (materialMatch) profile.material = materialMatch[1];
      if (conditionMatch) profile.condition = conditionMatch[1];
      if (magicalMatch) profile.properties = magicalMatch[1];
      if (effectMatch) profile.effects = effectMatch[1];

      database.updateEntity("items", item.name, { profile });

      if (/\b(picks up|takes|obtains)\b/i.test(text)) {
        inventory.add(item.name);
      }
      if (/\b(drops|loses|gives away)\b/i.test(text)) {
        inventory.delete(item.name);
      }
    });
  };

  ValdrisStory.ItemTracker = {
    updateFromText
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
