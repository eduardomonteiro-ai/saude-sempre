/* Guarda os arquivos do app no aparelho, para abrir sem internet.
   Os dados de saúde não passam por aqui: ficam no IndexedDB.
   A cada publicação, mude VERSAO; é isso que faz os aparelhos baixarem a versão nova. */
'use strict';

const VERSAO = '0.11.0';
const CACHE = 'saude-sempre-' + VERSAO;
const ARQUIVOS = [
  './',
  'css/estilo.css',
  'js/dados.js',
  'js/exemplo.js',
  'js/app.js',
  'manifest.webmanifest',
  'icones/icone-192.png',
  'icones/icone-512.png',
  'icones/mascaravel-512.png',
  'icones/apple-180.png',
];
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);

self.addEventListener('install', e => {
  // 'reload' ignora o cache do navegador: a versão é instalada inteira ou não é instalada
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(nomes => Promise.all(nomes.filter(n => n.startsWith('saude-sempre-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const doCache = () => caches.open(CACHE).then(c =>
    c.match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true }));
  // Em desenvolvimento, a rede vem primeiro, para as mudanças aparecerem na hora
  e.respondWith(LOCAL
    ? fetch(request).catch(async () => await doCache() ?? Response.error())
    : doCache().then(r => r ?? fetch(request)));
});
