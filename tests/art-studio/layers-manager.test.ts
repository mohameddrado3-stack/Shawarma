import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LayersManager } from '../../src/games/art-studio/layers-manager';

function installFakeCanvasDocument(): void {
  vi.stubGlobal('document', {
    createElement: (tag: string) => {
      if (tag !== 'canvas') throw new Error(`Unexpected element: ${tag}`);
      return {
        width: 0,
        height: 0,
        getContext: () => null
      };
    }
  });
}

describe('Art Studio layers manager', () => {
  beforeEach(installFakeCanvasDocument);
  afterEach(() => vi.unstubAllGlobals());

  it('starts with one active visible layer', () => {
    const manager = new LayersManager(800, 600);
    expect(manager.count).toBe(1);
    expect(manager.getLayers()).toEqual([
      expect.objectContaining({
        name: 'الطبقة 1',
        visible: true,
        opacity: 1,
        active: true
      })
    ]);
  });

  it('adds a layer above the active layer and selects it', () => {
    const manager = new LayersManager(800, 600);
    const added = manager.addLayer('تفاصيل');
    expect(manager.count).toBe(2);
    expect(manager.activeLayer.id).toBe(added.id);
    expect(manager.getLayers().map(layer => layer.name)).toEqual(['الطبقة 1', 'تفاصيل']);
  });

  it('enforces the 12-layer limit', () => {
    const manager = new LayersManager(800, 600);
    for (let index = 1; index < 12; index++) manager.addLayer();
    expect(manager.count).toBe(12);
    expect(() => manager.addLayer()).toThrow('وصلنا للحد الأقصى للطبقات: 12');
  });

  it('renames, hides and clamps layer opacity', () => {
    const manager = new LayersManager(800, 600);
    const layer = manager.activeLayer;
    expect(manager.renameLayer(layer.id, '  الخلفية  ')).toBe(true);
    expect(manager.renameLayer(layer.id, '   ')).toBe(false);
    expect(manager.setVisibility(layer.id, false)).toBe(true);
    expect(manager.setOpacity(layer.id, 1.5)).toBe(true);
    expect(manager.getLayers()[0]).toMatchObject({
      name: 'الخلفية',
      visible: false,
      opacity: 1,
      active: true
    });
  });

  it('reorders layers and does not allow deleting the final layer', () => {
    const manager = new LayersManager(800, 600);
    const firstId = manager.activeLayer.id;
    const second = manager.addLayer('الثانية');
    const third = manager.addLayer('الثالثة');

    expect(manager.moveLayer(third.id, 0)).toBe(true);
    expect(manager.getLayers().map(layer => layer.name)).toEqual(['الثالثة', 'الطبقة 1', 'الثانية']);
    expect(manager.removeLayer(third.id)).toBe(true);
    expect(manager.activeLayer.id).toBe(firstId);
    expect(manager.removeLayer(firstId)).toBe(true);
    expect(manager.removeLayer(second.id)).toBe(false);
    expect(manager.count).toBe(1);
  });
});