// O AVISO DE VENDA NOVA, NO APARELHO. Este arquivo roda com o Lider 10 fechado: recebe o aviso, mostra e abre o pedido no toque.
// ★ Ele NAO guarda pagina nenhuma e nao entra no caminho de pedido nenhum (sem `fetch`), de proposito: painel guardado no
//   aparelho seria versao velha aberta depois de um deploy.
'use strict';
const INICIO = new URL('./', self.location.href).href;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// Com o Lider 10 aberto o aviso sai do mesmo jeito. No Chrome do Android ele so toca e poe o icone no alto, sem descer o
// cartao, entao a tela que esta a vista tambem recebe a venda e a mostra (ela decide se precisa).
async function contarATelaAberta(a) {
  if (!a.titulo) return;
  const abas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const aba = abas.find((c) => c.url.startsWith(INICIO) && c.visibilityState === 'visible');
  if (aba) aba.postMessage({ tipo: 'lc-chegou', titulo: a.titulo, corpo: a.corpo || '', url: a.url || '', marca: a.marca || '' });
}

self.addEventListener('push', (e) => {
  let a = {};
  try { a = e.data.json(); } catch (_) {}
  // aviso sem texto tambem aparece: o navegador desliga quem recebe e nao mostra
  e.waitUntil(Promise.all([self.registration.showNotification(a.titulo || 'Lider 10', {
    body: a.corpo || 'Toque para abrir.', icon: INICIO + 'icone-192.png', badge: INICIO + 'aviso-96.png', lang: 'pt-BR',
    tag: a.marca || undefined, renotify: false, data: { url: a.url || INICIO },
  }), contarATelaAberta(a)]));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  let url = (e.notification.data || {}).url || INICIO;
  if (!url.startsWith(INICIO)) url = INICIO;
  e.waitUntil((async () => {
    const abas = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter((c) => c.url.startsWith(INICIO));
    const aba = abas.find((c) => c.focused) || abas.find((c) => c.visibilityState === 'visible') || abas[0];
    if (!aba) return self.clients.openWindow(url);
    // a aba ja aberta recebe o pedido sem recarregar: o que a pessoa estava fazendo nao se perde
    aba.postMessage({ tipo: 'lc-abrir', url });
    try { return await aba.focus(); } catch (_) { return self.clients.openWindow(url); }
  })());
});
