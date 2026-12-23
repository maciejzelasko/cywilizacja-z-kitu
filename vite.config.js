// w trybie dev pokoje gry sieciowej obsługuje osobny proces: npm run rooms
export default {server: {proxy: {'/ws': {target: 'ws://127.0.0.1:3000', ws: true}}}, build: {assetsInlineLimit: 0}};
