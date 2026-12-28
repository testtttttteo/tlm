// Si se publicó una versión más nueva que esta página, la abre. La partida ya está guardada en el dispositivo.
(() => {
  const VERSION = '__VERSION__';
  const revisar = async () => {
    try {
      const r = await fetch('version.txt?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
      const nueva = (await r.text()).trim(), url = new URL(location.href);
      if (!/^[0-9a-f]{10}$/.test(nueva) || nueva === VERSION || url.searchParams.get('v') === nueva) return;
      url.searchParams.set('v', nueva); location.replace(url);
    } catch { /* sin conexión: se juega con la guardada */ }
  };
  revisar();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) revisar(); });
})();
