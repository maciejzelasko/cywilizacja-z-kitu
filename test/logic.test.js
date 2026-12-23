import test from 'node:test';
import assert from 'node:assert/strict';
import {G, setG, setCamp, newBattle, step, spawn, on, packBattle, unpackBattle, ai, dailyCamp} from '../src/logic.js';
import {CART_GOAL, FAC, HOLD_TIME, PERKS, KEYS, rand} from '../src/data.js';
import {Lockstep} from '../src/online.js';

const camp = o => ({me: 1, m: 0, diff: 1, perks: [], order: [2, 3, 4, 5, 6, 7, 8], ...o});
function battle(o) { let won = null; on.win = s => won = s; setCamp(camp(o)); newBattle(); return {run(sec, f) { for (let t = 0; t < sec && won == null; t += .05) { step(.05); f?.(); } return won; }}; }

test('piechota bez muru i wrogów zdobywa miasto', () => {
  const b = battle(); G.S[1].wall.hp = 0; G.S[1].gold = -1e9; spawn(0, 'inf');
  assert.equal(b.run(100), 0);
});
test('obrona: przetrwanie wygrywa dopiero po czasie', () => {
  const b = battle({m: 2}); G.S[1].gold = -1e9;
  assert.equal(G.goal, 'hold'); assert.equal(b.run(HOLD_TIME - 2), null); assert.equal(b.run(5), 0);
});
test('eskorta: wóz dojeżdża i wygrywa, a zniszczony przegrywa', () => {
  let b = battle({m: 4}); G.S[1].gold = -1e9;
  assert.equal(b.run(200), 0); assert.ok(G.units.find(u => u.k == 'cart').x >= CART_GOAL);
  b = battle({m: 4}); G.units.find(u => u.k == 'cart').hp = 0; assert.equal(b.run(1), 1);
});
test('wydarzenie działa tylko w swojej misji', () => {
  battle({m: 1, ev: {m: 1, id: 2, pick: 0}}); assert.equal(G.units.length, 3);
  battle({m: 2, ev: {m: 1, id: 2, pick: 0}}); assert.equal(G.units.length, 0);
});
test('zapis bitwy odtwarza stan i gra toczy się dalej', () => {
  const b = battle({m: 1}); b.run(70, () => ai(0, 1)); const units = G.units.length, gold = G.S[0].gold, txt = packBattle();
  setG(null); const s = unpackBattle(txt); assert.ok(s); setCamp(s.camp); setG(s.G);
  assert.equal(G.units.length, units); assert.equal(G.S[0].gold, gold); G.drop = {i: 0, x: 1200, t: 3, name: 'x', col: '#fff', sign: '$'}; b.run(20);
  for (const bad of ['', '{}', 'null', txt.replace('"v":1', '"v":9'), txt.replace(/"k":"\w+"/, '"k":"czolg"')]) assert.equal(unpackBattle(bad), null);
});
test('gra sieciowa: obie strony liczą to samo mimo opóźnień, a rozjazd jest wykrywany', async () => {
  setCamp(camp({mode: 'duel', me: 3, order: [5], scene: 1})); on.win = () => {};
  const fails = [], wire = [], peers = [0, 1].map(i => ({G: null, l: new Lockstep(i, 1234, {send: m => wire.push({to: 1 - i, at: now + 1 + Math.random() * 12 | 0, m: JSON.stringify(m)}), pause: p => G.paused = p, fail: e => fails.push(e)})}));
  let now = 0; const as = (p, f) => { setG(p.G); f(p.l); p.G = G; };
  peers.forEach(p => as(p, l => l.start()));
  const tickAll = frames => { for (const end = now + frames; now < end; now++) {
    for (let i = 0; i < wire.length;) wire[i].at <= now ? as(peers[wire[i].to], l => l.receive(JSON.parse(wire.splice(i, 1)[0].m))) : i++; // kolejność jak w jednym połączeniu nie jest tu potrzebna: tury mają numery
    peers.forEach((p, i) => as(p, l => { if (Math.random() < .05) l.cmd('spawn', KEYS[Math.random() * 4 | 0]); if (Math.random() < .01) l.cmd('arty', 900 + 600 * Math.random()); if (Math.random() < .005) l.cmd('hold'); l.advance(i ? 1 / 60 : 1 / 45); }));
  } };
  tickAll(6000); assert.deepEqual(fails, []); assert.ok(peers[0].l.tick > 3000); assert.ok(peers[0].G.st.sent[0] > 5);
  peers[0].G.S[0].gold += 50; tickAll(200); await 0; assert.ok(fails.length > 0);
  assert.notEqual(rand(), rand());
});
test('gra sieciowa: zerwanie dosyła brakujące tury, a odświeżona strona odtwarza całą bitwę', async () => {
  setCamp(camp({mode: 'duel', me: 3, order: [5], scene: 1})); on.win = () => {};
  const fails = [], peers = []; let up = true;
  const as = (p, f) => { setG(p.G); f(p.l); p.G = G; }, make = i => ({G: null, l: new Lockstep(i, 77, {send: m => up && peers[1 - i].in.push(JSON.stringify(m)), pause: p => G.paused = p, fail: e => fails.push(e)}), in: []});
  peers.push(make(0), make(1)); peers.forEach(p => as(p, l => l.start()));
  const run = frames => { while (frames--) for (const p of peers) as(p, l => { for (const m of p.in.splice(0)) l.receive(JSON.parse(m)); if (Math.random() < .05) l.cmd('spawn', KEYS[Math.random() * 4 | 0]); if (Math.random() < .01) l.cmd('hold'); l.advance(1 / 60); }); };
  const hello = () => peers.forEach((p, i) => assert.ok(p.l.resend(peers[1 - i].l.got + 1)));
  run(2000); up = false; run(200); const stuck = peers[0].l.tick; run(100); assert.equal(peers[0].l.tick, stuck); assert.ok(peers[0].l.wait > 1);
  up = true; hello(); run(1000); assert.ok(peers[0].l.tick > stuck + 800);
  // odświeżenie strony 1 w chwili, gdy ostatnie wiadomości przepadły
  up = false; run(50); peers.forEach(p => p.in = []); const {parts, ...h} = JSON.parse(JSON.stringify(peers[0].l.history()));
  assert.ok(parts.every(p => JSON.stringify(p).length < 4000)); const at = peers[0].l.tick; peers[1] = make(1);
  up = true; as(peers[1], l => { l.start(); l.replay({...h, log: parts.flat()}); }); assert.ok(peers[1].l.tick >= at); assert.equal(peers[1].l.wait, 0);
  hello(); run(1500); await 0; assert.deepEqual(fails, []); assert.ok(peers[0].l.tick > at + 1200);
  // teraz odświeża druga strona, z historii już raz odtworzonej
  const h2 = peers[1].l.history(); peers[0] = make(0); as(peers[0], l => { l.start(); l.replay({...h2, log: h2.parts.flat()}); }); hello(); run(1000); await 0; assert.deepEqual(fails, []); assert.ok(peers[1].l.tick > at + 2000);
});
test('bitwa dnia: ta sama dla wszystkich w danym dniu, zawsze poprawna i różna między dniami', () => {
  const seen = new Set();
  for (let i = 0; i < 366; i++) { const day = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), c = dailyCamp(day);
    assert.deepEqual(c, dailyCamp(day)); assert.ok(c.me > 0 && FAC[c.me] && c.order[0] > 0 && FAC[c.order[0]] && c.me != c.order[0]); assert.ok(c.perks.every(p => PERKS[p]) && c.perks[0] != c.perks[1]);
    seen.add([c.me, c.order[0], c.scene].join()); }
  assert.ok(seen.size > 150);
});
