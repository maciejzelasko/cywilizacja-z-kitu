import test from 'node:test';
import assert from 'node:assert/strict';
import {start} from '../server/index.js';

test('pokój łączy dwie osoby, trzeciej odmawia i sprząta po sobie', async () => {
  const srv = await start(0), url = `ws://127.0.0.1:${srv.http.address().port}/ws/`;
  const join = code => new Promise((ok, no) => { const ws = new WebSocket(url + code), q = [], w = []; ws.onmessage = e => { const m = JSON.parse(e.data); w.length ? w.shift()(m) : q.push(m); }; ws.onerror = no;
    ws.onopen = () => ok({ws, next: () => q.length ? Promise.resolve(q.shift()) : new Promise(r => w.push(r)), closed: new Promise(r => ws.onclose = r)}); });
  const a = await join('bcdfg'); assert.deepEqual(await a.next(), {t: 'join', side: 0, peer: false});
  const b = await join('bcdfg'); assert.deepEqual(await b.next(), {t: 'join', side: 1, peer: true}); assert.deepEqual(await a.next(), {t: 'peer', on: true});
  const c = await join('bcdfg'); assert.deepEqual(await c.next(), {t: 'full'}); await c.closed;
  a.ws.send('{"t":"pick","f":3}'); assert.deepEqual(await b.next(), {t: 'pick', f: 3});
  await (await join('bitwa')).closed; // zły kod
  b.ws.close(); assert.deepEqual(await a.next(), {t: 'peer', on: false});
  a.ws.close(); await a.closed; await new Promise(r => setTimeout(r, 50)); assert.equal(srv.rooms.size, 0);
  // powrót na swoje miejsce: ten sam klucz przejmuje je od starego połączenia, a po rozłączeniu obu liczy się prośba o stronę
  const d = await join('ghjkm?k=aaa'), e = await join('ghjkm?k=bbb'); await d.next(); await e.next(); await d.next();
  const e2 = await join('ghjkm?k=bbb'); assert.deepEqual(await e2.next(), {t: 'join', side: 1, peer: true}); assert.equal((await e.closed).code, 4001);
  assert.deepEqual(await d.next(), {t: 'peer', on: true}); d.ws.send('1'); assert.equal(await e2.next(), 1);
  d.ws.close(); e2.ws.close(); await d.closed; await e2.closed; await new Promise(r => setTimeout(r, 50)); assert.equal(srv.rooms.size, 0);
  const g = await join('ghjkm?k=bbb&s=1'); assert.deepEqual(await g.next(), {t: 'join', side: 1, peer: false}); g.ws.close(); await g.closed;
  srv.http.closeAllConnections(); srv.http.close();
});
