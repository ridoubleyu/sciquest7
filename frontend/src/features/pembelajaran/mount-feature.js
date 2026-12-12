/**
 * Mount a feature into the page-owned DOM tree and isolate its mount errors.
 */
export function mountFeature({
  root,
  feature,
  selector,
  cleanupFunctions,
  label = 'Bagian interaktif'
} = {}) {
  let container = null;
  let disposed = false;
  let featureCleanup = null;
  let errorPanel = null;

  function handleRetry(event) {
    if (!event.target.closest('[data-feature-mount-retry]')) return;
    attemptMount();
  }

  const clearErrorPanel = () => {
    errorPanel?.removeEventListener('click', handleRetry);
    errorPanel?.remove();
    errorPanel = null;
  };

  const showErrorPanel = (host = container || root) => {
    clearErrorPanel();
    if (!host?.append) return;
    errorPanel = document.createElement('div');
    errorPanel.className = 'sq-feature-mount-error';
    errorPanel.setAttribute('role', 'alert');
    const message = document.createElement('p');
    message.textContent = `${label} belum dapat dimuat. Materi lainnya tetap bisa dibaca.`;
    const retryButton = document.createElement('button');
    retryButton.type = 'button';
    retryButton.className = 'sq-btn-ghost';
    retryButton.dataset.featureMountRetry = '';
    retryButton.textContent = 'Coba lagi';
    errorPanel.append(message, retryButton);
    errorPanel.addEventListener('click', handleRetry);
    host.append(errorPanel);
  };

  const attemptMount = () => {
    if (disposed) return false;
    clearErrorPanel();

    try {
      container = root?.querySelector(selector) || null;
    } catch (error) {
      console.error(`[SciQuest 7] Selector fitur ${label} tidak valid: ${selector}`, error);
      showErrorPanel(root);
      return false;
    }

    if (!container) {
      console.error(`[SciQuest 7] Target DOM fitur ${label} tidak ditemukan: ${selector}`);
      showErrorPanel(root);
      return false;
    }

    if (!feature || typeof feature.mount !== 'function') {
      console.error(`[SciQuest 7] Fitur ${label} tidak menyediakan mount().`, feature);
      showErrorPanel();
      return false;
    }

    try {
      const cleanup = feature.mount({ container });
      featureCleanup = typeof cleanup === 'function' ? cleanup : null;
      return true;
    } catch (error) {
      console.error(`[SciQuest 7] Fitur ${label} gagal dipasang.`, error);
      showErrorPanel(container);
      return false;
    }
  };

  attemptMount();

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    clearErrorPanel();
    try {
      featureCleanup?.();
    } catch (error) {
      console.error(`[SciQuest 7] Cleanup fitur ${label} gagal.`, error);
    } finally {
      featureCleanup = null;
    }
  };

  if (Array.isArray(cleanupFunctions)) cleanupFunctions.push(cleanup);
  return cleanup;
}
