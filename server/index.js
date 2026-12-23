// Serwer pokoi: łączy dwie osoby pod /ws/<kod> i przekazuje wiadomości między nimi. Niczego nie zapisuje.
// Klucz karty (?k=) pozwala wrócić na swoje miejsce po zerwaniu, a ?s= prosi o stronę, gdy rozłączyły się obie osoby.
import {createServer} from 'node:http';
import {WebSocketServer} from 'ws';

const ROOM = /^\/ws\/([bcdfghjkmnpqrstvwxz]{5})$/, MAX_ROOMS = 200, MAX_RATE = 60; // wiadomości na sekundę (gra wysyła ok. 10)

export function start(port) {
  const rooms = new Map(); // kod -> [gospodarz, gość]
  const http = createServer((req, res) => res.writeHead(req.url == '/ws/health' ? 200 : 404).end());
  const wss = new WebSocketServer({server: http, maxPayload: 4096});
  const tell = (ws, m) => ws?.readyState == 1 && ws.send(JSON.stringify(m));
  wss.on('connection', (ws, req) => {
    const url = URL.parse(req.url, 'http://x'), code = ROOM.exec(url?.pathname)?.[1], key = url?.searchParams.get('k'), want = url?.searchParams.get('s');
    ws.on('error', () => {}); // po błędzie zawsze przychodzi też close
    if (!code || !rooms.has(code) && rooms.size >= MAX_ROOMS) return ws.close();
    const room = rooms.get(code) ?? [null, null], back = key ? room.findIndex(w => w?.key === key) : -1;
    const side = back >= 0 ? back : /^[01]$/.test(want) && !room[want] ? +want : room.indexOf(null);
    if (side < 0) { tell(ws, {t: 'full'}); return ws.close(); }
    const old = room[side]; ws.key = key;
    room[side] = ws; rooms.set(code, room); old?.close(4001);
    const other = () => room[1 - side];
    tell(ws, {t: 'join', side, peer: !!other()}); tell(other(), {t: 'peer', on: true});
    ws.alive = true; ws.on('pong', () => ws.alive = true);
    let count = 0, since = Date.now();
    ws.on('message', (data, binary) => {
      if (Date.now() - since > 1000) { since = Date.now(); count = 0; }
      if (binary || ++count > MAX_RATE) return ws.close();
      if (room[side] !== ws) return; // miejsce przejęło nowsze połączenie
      if (other()?.readyState == 1) other().send(data.toString());
    });
    ws.on('close', () => { if (room[side] !== ws) return; room[side] = null; tell(other(), {t: 'peer', on: false}); if (!other()) rooms.delete(code); });
  });
  // zerwane połączenia nie zawsze się zamykają same
  const beat = setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 15000);
  http.on('close', () => clearInterval(beat));
  return new Promise(ok => http.listen(port, () => ok({http, wss, rooms})));
}

if (process.argv[1] == import.meta.filename) {
  const {http, wss} = await start(3000);
  process.on('SIGTERM', () => { for (const ws of wss.clients) ws.terminate(); http.close(() => process.exit(0)); });
}
