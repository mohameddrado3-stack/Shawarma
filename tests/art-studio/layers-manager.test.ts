import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LayersManager } from '../../src/games/art-studio/layers-manager';

function installFakeCanvasDocument(): void {
  vi.stubGlobal('document', {
    createElement: (tag: string) => {
      if (tag !== 'canvas') throw new Error(`Unexpected element: ${tag}`);
      return {
        width: 0,
        height: 0,
        getContext: () => ({ drawImage: vi.fn() })
      };
    }
  });
}

describe('Art Studio layers manager', () => {
  beforeEach(installFakeCanvasDocument);
  afterEach(() => vi.unstubAllGlobals());

  it('rejects invalid restore dimensions and malformed saved layers before decoding images', async () => {
    await expect(LayersManager.restore(5000, 600, [])).rejects.toThrow('مقاس لوحة الرسم المحفوظة غير صالح');
    const malformed = [{
      id: 'layer-1', name: '', visible: true, opacity: 1, bitmap: new Blob(['pixels'])
    }] as never;
    await expect(LayersManager.restore(800, 600, malformed)).rejects.toThrow('بيانات إحدى طبقات الرسمة المحفوظة غير صالحة');
  });

  it('starts with one active visible layer', () => {
    const manager = new LayersManager(800, 600);
    expect(manager.count).toBe(1);
    expect(manager.getLayers()).toEqual([
      expect.objectContaining({
        name: 'الطبقة 1',
        visible: true,
        opacity: 1,
        blendMode: 'source-over',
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

  it('duplicates the active layer above it and copies visibility and opacity', () => {
    const manager = new LayersManager(800, 600);
    const source = manager.activeLayer;
    manager.renameLayer(source.id, 'لون السماء');
    manager.setVisibility(source.id, false);
    manager.setOpacity(source.id, 0.35);
    manager.setBlendMode(source.id, 'multiply');

    const duplicate = manager.duplicateLayer();
    expect(manager.count).toBe(2);
    expect(duplicate.id).not.toBe(source.id);
    expect(duplicate.canvas).not.toBe(source.canvas);
    expect(manager.activeLayer.id).toBe(duplicate.id);
    expect(manager.getLayers().map(layer => layer.name)).toEqual([
      'لون السماء',
      'لون السماء - نسخة'
    ]);
    expect(manager.getLayers()[1]).toMatchObject({
      visible: false,
      opacity: 0.35,
      blendMode: 'multiply',
      active: true
    });
  });

  it('does not duplicate beyond the 12-layer limit', () => {
    const manager = new LayersManager(800, 600);
    for (let index = 1; index < 12; index++) manager.addLayer();
    expect(() => manager.duplicateLayer()).toThrow('وصلنا للحد الأقصى للطبقات: 12');
  });

  it('refuses merges that would change blend composition', () => {
    const manager = new LayersManager(800, 600);
    const lower = manager.activeLayer;
    manager.addLayer('فوق');
    expect(manager.mergeActiveDown()).toBe(true);
    manager.addLayer('طبقة شفافة');
    manager.setOpacity(lower.id, 0.5);
    expect(manager.mergeActiveDown()).toBe(false);
    expect(manager.count).toBe(2);
  });

  it('supports blend modes and rejects unknown modes', () => {
    const manager = new LayersManager(800, 600);
    const id = manager.activeLayer.id;
    expect(manager.setBlendMode(id, 'screen')).toBe(true);
    expect(manager.activeLayer.blendMode).toBe('screen');
    expect(manager.setBlendMode(id, 'invalid-mode')).toBe(false);
    expect(manager.activeLayer.blendMode).toBe('screen');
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