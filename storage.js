// Keeps everything in this browser's own storage. Nothing is sent anywhere.
// store.doc(path).set/delete and store.collection(path).onSnapshot are what index.html uses.
{
const PRE = 'habit-tracker:', watchers = [];
const depth = p => p.split('/').length;
const read = c => {
  const docs = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k.startsWith(PRE + c + '/') || depth(k) !== depth(c) + 1) continue;
    try { const v = JSON.parse(localStorage.getItem(k)); if (v) docs.push({ id: k.split('/').pop(), data: () => v }) } catch (e) {}
  }
  return { docs };
};
const tell = () => watchers.forEach(([c, f]) => f(read(c)));
addEventListener('storage', tell); // another tab changed something
self.store = {
  doc: p => ({
    set: async v => { localStorage.setItem(PRE + p, JSON.stringify(v)); navigator.storage?.persist?.().catch(() => {}) },
    delete: async () => localStorage.removeItem(PRE + p)
  }),
  collection: c => ({ onSnapshot: f => { watchers.push([c, f]); f(read(c)) } })
};
}
