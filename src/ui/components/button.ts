export type ButtonTone = 'primary' | 'secondary' | 'quiet';

export function createButton(
  label: string,
  tone: ButtonTone,
  onClick: () => void,
  accessibleLabel = label
): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `${tone}-button`;
  button.textContent = label;
  button.setAttribute('aria-label', accessibleLabel);
  button.addEventListener('click', onClick);
  return button;
}