export function createSvgElement<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attributes: Record<string, string> = {}
): SVGElementTagNameMap[K] {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}

export function setSvgAttributes(
  element: SVGElement,
  attributes: Record<string, string>
): void {
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
}
