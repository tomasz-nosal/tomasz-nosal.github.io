(() => {
  const install = document.getElementById('install-app');
  const fullscreen = document.getElementById('fullscreen-app');
  const hint = document.getElementById('app-hint');
  const status = document.getElementById('app-status');
  const installed = () => window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
  const report = (message, error) => {
    console.error(message, error);
    if (status) {
      status.textContent = message;
      status.hidden = false;
    }
  };
  let installPrompt;

  if (hint) hint.hidden = installed();
  window.addEventListener('beforeinstallprompt', event => {
    if (!install || installed()) return;
    event.preventDefault();
    installPrompt = event;
    install.hidden = false;
  });
  if (install) install.addEventListener('click', async () => {
    if (!installPrompt) return;
    const prompt = installPrompt;
    installPrompt = null;
    install.hidden = true;
    try {
      await prompt.prompt();
      await prompt.userChoice;
    } catch (error) {
      report('Nie udało się rozpocząć instalacji. Użyj menu przeglądarki, aby dodać aplikację.', error);
    }
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    if (install) install.hidden = true;
    if (hint) hint.hidden = true;
  });

  if (fullscreen && document.fullscreenEnabled) {
    fullscreen.hidden = installed();
    document.addEventListener('fullscreenchange', () => {
      fullscreen.textContent = document.fullscreenElement ? 'Wyjdź z pełnego ekranu' : 'Pełny ekran';
    });
    fullscreen.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch (error) {
        report('Przeglądarka nie pozwoliła włączyć pełnego ekranu. Dodaj stronę do ekranu głównego.', error);
      }
    });
  }

  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('/sw.js').catch(error => {
      report('Nie udało się przygotować trybu offline. Sprawdź połączenie i odśwież stronę.', error);
    });
  }
})();
