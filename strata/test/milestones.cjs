// The arcade milestones the browser page announces (web/shell.html): each at its
// moment, not before, and once. Runs the page's own block under Node.
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const page = fs.readFileSync(path.join(__dirname, '..', 'web', 'shell.html'), 'utf8');
const block = page.split('// BEGIN milestones')[1].split('// END milestones')[0];

function load(bench) {
  const sent = [];
  const window = { dispatchEvent: (e) => sent.push(e.detail), StrataBench: { requested: !!bench } };
  class CustomEvent { constructor(type, init) { assert.strictEqual(type, 'arcade:reached'); this.detail = init.detail; } }
  const api = new Function('window', 'StrataBench', 'CustomEvent', block + '; return { milestones, worldPressed };')(
    window, window.StrataBench, CustomEvent);
  return { sent, ...api };
}

const { sent, milestones, worldPressed } = load();
milestones({ pickX: -1, paused: false });
worldPressed(true);  // the world already open
assert.deepStrictEqual(sent, []);
milestones({ pickX: 3, paused: false });
assert.deepStrictEqual(sent.splice(0), ['picked-square']);
milestones({ pickX: 4, paused: true });
assert.deepStrictEqual(sent.splice(0), ['paused-world']);
worldPressed(false);
assert.deepStrictEqual(sent.splice(0), ['switched-world']);
milestones({ pickX: 4, paused: true });
worldPressed(false);
assert.deepStrictEqual(sent, []);

const bench = load(true);
bench.milestones({ pickX: 3, paused: true });
bench.worldPressed(false);
assert.deepStrictEqual(bench.sent, []);

console.log('ok   arcade milestones');
