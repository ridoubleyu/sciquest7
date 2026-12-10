export function setupCounter(element, options = {}) {
  if (!(element instanceof HTMLElement)) {
    return () => {};
  }

  const initialValue = Number.isFinite(Number(options.initialCount))
    ? Math.max(0, Math.floor(Number(options.initialCount)))
    : 0;
  const prefix =
    typeof options.prefix === 'string' && options.prefix.trim()
      ? options.prefix.trim()
      : 'Hitungan';

  let counter = initialValue;

  if (!element.hasAttribute('aria-live')) {
    element.setAttribute('aria-live', 'polite');
  }

  const setCounter = (count) => {
    const nextCount = Number.isFinite(Number(count)) ? Math.max(0, Math.floor(Number(count))) : 0;
    counter = nextCount;
    element.textContent = `${prefix}: ${counter}`;
  };

  const handleClick = () => {
    setCounter(counter + 1);
  };

  element.addEventListener('click', handleClick);
  setCounter(counter);

  return () => {
    element.removeEventListener('click', handleClick);
  };
}