(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const EXCLUDE_WORDS = new Set([
    "the",
    "i",
    "we",
    "you",
    "he",
    "she",
    "they",
    "it",
    "a",
    "an",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december"
  ]);

  const patterns = {
    npcs: [
      /\b([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\s(?:said|asked|whispered|replied|muttered)\b/g,
      /\b(?:Captain|Lady|Lord|Master|Mistress|Sir)\s([A-Z][a-z]+)\b/g
    ],
    locations: [
      /\b(?:in|at|to|from)\s([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\b/g,
      /\b([A-Z][a-z]+\s(?:Forest|Keep|City|Village|Harbor|Cave|Temple|Inn|Tower))\b/g
    ],
    items: [
      /\b(?:the|a|an)\s([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\s(?:blade|sword|dagger|amulet|ring|shield|tome|staff)\b/g,
      /\b([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\s(?:artifact|relic)\b/g
    ],
    factions: [
      /\b(?:Order|Guild|Clan|House|Legion|Circle)\s(?:of\s)?([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\b/g,
      /\b([A-Z][a-z]+\s(?:Order|Guild|Clan|House|Legion|Circle))\b/g
    ],
    quests: [
      /\b(?:Quest|Mission|Task|Contract):\s([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\b/g,
      /\b(?:retrieve|escort|investigate|recover|slay)\s(?:the\s)?([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\b/g
    ]
  };

  const sanitize = (name) => name.replace(/[.,!?:;]$/g, "").trim();

  const isExcluded = (name) => {
    if (!name) return true;
    const lower = name.toLowerCase();
    return EXCLUDE_WORDS.has(lower) || lower.length < 2;
  };

  const tallyMentions = (text, name) => {
    const regex = new RegExp(`\\b${name.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}\\b`, "gi");
    const matches = text.match(regex);
    return matches ? matches.length : 1;
  };

  const calculateConfidence = (mentions) => {
    if (mentions >= 4) return 0.9;
    if (mentions >= 2) return 0.7;
    return 0.5;
  };

  const detectEntities = (text, database) => {
    const detections = [];
    Object.entries(patterns).forEach(([type, regs]) => {
      regs.forEach((regex) => {
        let match;
        while ((match = regex.exec(text)) !== null) {
          const rawName = match[1] || match[0];
          const name = sanitize(rawName);
          if (isExcluded(name)) continue;
          const mentions = tallyMentions(text, name);
          const confidence = calculateConfidence(mentions);
          const existing = database.getEntity(type, name);
          const entity = database.addEntity(type, {
            name,
            type,
            mentions: (existing?.mentions || 0) + mentions,
            confidence: Math.max(existing?.confidence || 0, confidence),
            lastSeen: new Date().toISOString()
          });
          detections.push({ type, entity });
        }
      });
    });

    return detections;
  };

  ValdrisStory.EntityDetector = {
    detectEntities
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
