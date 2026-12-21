// Data layer: each room is one JSON object in localStorage.
const Store = {
  key: code => `cartshare:${code}`,

  load(code) {
    try { return JSON.parse(localStorage.getItem(this.key(code))); }
    catch { return null; }
  },

  save(room) {
    localStorage.setItem(this.key(room.code), JSON.stringify(room));
  },

  create() {
    let code;
    do { code = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, 'X'); }
    while (this.load(code));
    const room = { code, items: [], log: [] };
    this.save(room);
    return room;
  },

  // Always re-read before changing, so another tab's edits are not overwritten.
  update(code, change, message) {
    const room = this.load(code);
    if (!room) return null;
    change(room);
    room.log.unshift({ time: Date.now(), message });
    room.log = room.log.slice(0, 50);
    this.save(room);
    return room;
  }
};
