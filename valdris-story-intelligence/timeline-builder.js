(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  const ValdrisStory = root.ValdrisStory || (root.ValdrisStory = {});

  const addEvent = (state, event) => {
    const fullEvent = {
      ...event,
      timestamp: event.timestamp || new Date().toISOString()
    };
    state.timeline.events.push(fullEvent);
    return fullEvent;
  };

  const addEra = (state, era) => {
    state.timeline.eras.push(era);
  };

  const filterEvents = (state, { type, entity, range } = {}) => {
    return state.timeline.events.filter((event) => {
      if (type && event.type !== type) return false;
      if (entity && !(event.entities || []).includes(entity)) return false;
      if (range) {
        const time = new Date(event.timestamp).getTime();
        if (time < range.start || time > range.end) return false;
      }
      return true;
    });
  };

  const buildVisualTimeline = (state) => {
    return state.timeline.events.map((event) => ({
      label: event.title,
      time: event.timestamp,
      type: event.type
    }));
  };

  ValdrisStory.TimelineBuilder = {
    addEvent,
    addEra,
    filterEvents,
    buildVisualTimeline
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ValdrisStory;
  }
})();
