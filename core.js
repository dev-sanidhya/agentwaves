function plan(tasks) {
  var byId = {}, problems = [];
  tasks.forEach(function (t) { byId[t.id] = t; t.files = t.files || []; t.deps = t.deps || []; });
  tasks.forEach(function (t) { t.deps.forEach(function (d) { if (!byId[d]) problems.push('"' + t.id + '" depends on "' + d + '", which does not exist.'); }); });
  var state = {}, order = [], cyc = false;
  function visit(id, path) {
    if (state[id] === 2) return;
    if (state[id] === 1) { cyc = true; problems.push('Dependency cycle: ' + path.concat(id).join(' -> ')); return; }
    state[id] = 1;
    (byId[id].deps || []).forEach(function (d) { if (byId[d]) visit(d, path.concat(id)); });
    state[id] = 2; order.push(id);
  }
  tasks.forEach(function (t) { visit(t.id, []); });
  if (cyc) return { waves: [], problems: problems, hot: [], speedup: 1 };
  var waveOf = {}, waves = [];
  order.forEach(function (id) {
    var t = byId[id], w = 0;
    t.deps.forEach(function (d) { if (byId[d]) w = Math.max(w, waveOf[d] + 1); });
    for (;; w++) {
      var wave = waves[w] || (waves[w] = []);
      var clash = wave.some(function (o) { return o.files.some(function (f) { return t.files.indexOf(f) > -1; }); });
      if (!clash) { wave.push(t); waveOf[id] = w; break; }
    }
  });
  var count = {}; tasks.forEach(function (t) { t.files.forEach(function (f) { count[f] = (count[f] || 0) + 1; }); });
  var hot = Object.keys(count).filter(function (f) { return count[f] > 1; }).sort(function (a, b) { return count[b] - count[a]; }).map(function (f) { return { file: f, tasks: count[f] }; });
  return { waves: waves.map(function (w) { return w.map(function (t) { return t.id; }); }), problems: problems, hot: hot, speedup: tasks.length / waves.length };
}
function run(inputs) {
  var tasks; try { tasks = JSON.parse(inputs[0]); } catch (e) { return { error: 'Tasks must be valid JSON: ' + e.message }; }
  if (!Array.isArray(tasks) || !tasks.length) return { error: 'Expected a non-empty JSON array of tasks.' };
  var p = plan(tasks), title = {}; tasks.forEach(function (t) { title[t.id] = t.title || ''; });
  if (!p.waves.length) return { items: p.problems.map(function (x) { return { sev: 'high', title: 'Cannot plan', text: x }; }) };
  var items = p.waves.map(function (w, i) { return { sev: 'ok', title: 'Wave ' + (i + 1) + ': ' + w.length + ' agent' + (w.length > 1 ? 's' : '') + ' in parallel', text: w.map(function (id) { return id + (title[id] ? ' - ' + title[id] : ''); }).join('\n') }; });
  p.problems.forEach(function (x) { items.push({ sev: 'medium', title: 'Check this', text: x }); });
  p.hot.forEach(function (h) { items.push({ sev: 'low', title: 'File hot spot: ' + h.file, text: h.tasks + ' tasks touch it, so they run in different waves.' }); });
  return { stats: [['tasks', tasks.length], ['waves', p.waves.length], ['parallel speedup', p.speedup.toFixed(1) + 'x'], ['hot files', p.hot.length]], items: items };
}
var SAMPLE_INPUTS = [JSON.stringify([
  { id: 'schema', title: 'Add orders table and migration', files: ['db/schema.sql'] },
  { id: 'api', title: 'Orders REST endpoints', files: ['api/orders.ts'], deps: ['schema'] },
  { id: 'ui-list', title: 'Orders list screen', files: ['ui/OrdersList.tsx'], deps: ['api'] },
  { id: 'ui-detail', title: 'Order detail screen', files: ['ui/OrderDetail.tsx', 'ui/router.ts'], deps: ['api'] },
  { id: 'ui-nav', title: 'Add Orders to the nav', files: ['ui/router.ts'], deps: ['api'] },
  { id: 'tests', title: 'End-to-end tests', files: ['e2e/orders.spec.ts'], deps: ['ui-list', 'ui-detail'] },
  { id: 'docs', title: 'Update README', files: ['README.md'] }
], null, 1)];
