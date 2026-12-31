// Merge private fields by stable ID, never by position. The public data remains
// usable on its own and edits to a browser's saved notebook take priority.
export function withLocalDetails(journey, details) {
  if (!details) return journey;
  function merge(items, overrides) {
    return items.map(item => {
      const fields = overrides?.[item.id];
      if (!fields) return item;
      const result = { ...item, ...fields };
      for (const [field, value] of Object.entries(fields)) if (value === null) delete result[field];
      return result;
    });
  }
  return {
    ...journey,
    dayEvents: Object.fromEntries(Object.entries(journey.dayEvents).map(([date, events]) => [date, merge(events, details.events)])),
    transportRecords: merge(journey.transportRecords, details.transport),
    stayRecords: merge(journey.stayRecords, details.stays),
  };
}
