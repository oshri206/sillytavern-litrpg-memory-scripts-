(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const normalize = (name) => name.trim().toLowerCase();

  class EntityDatabase {
    constructor(state) {
      this.state = state;
    }

    addEntity(type, entity) {
      const key = normalize(entity.name);
      if (!this.state.entities[type]) {
        this.state.entities[type] = {};
      }
      if (!this.state.entities[type][key]) {
        this.state.entities[type][key] = { ...entity, mentions: entity.mentions || 0 };
      } else {
        this.state.entities[type][key] = { ...this.state.entities[type][key], ...entity };
      }
      return this.state.entities[type][key];
    }

    getEntity(type, name) {
      return this.state.entities[type]?.[normalize(name)] || null;
    }

    getAllEntities(type) {
      return Object.values(this.state.entities[type] || {});
    }

    updateEntity(type, name, updates) {
      const existing = this.getEntity(type, name);
      if (!existing) return null;
      const next = { ...existing, ...updates };
      this.state.entities[type][normalize(name)] = next;
      return next;
    }

    findByName(name) {
      const key = normalize(name);
      const results = [];
      Object.entries(this.state.entities).forEach(([type, entries]) => {
        if (entries[key]) {
          results.push({ type, entity: entries[key] });
        }
      });
      return results;
    }

    search(query) {
      const q = normalize(query);
      const results = [];
      Object.entries(this.state.entities).forEach(([type, entries]) => {
        Object.values(entries).forEach((entity) => {
          if (normalize(entity.name).includes(q)) {
            results.push({ type, entity });
          }
        });
      });
      return results;
    }
  }

  ValdrisStory.EntityDatabase = EntityDatabase;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
