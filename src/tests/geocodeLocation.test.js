import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { geocodeLocation } from '../utils/geocodeLocation';

describe('geocodeLocation', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('повертає null, якщо локація порожня', async () => {
    const result = await geocodeLocation('');
    expect(result).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('повертає числові lat і lng для коректної відповіді Nominatim', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [{ lat: '50.4501', lon: '30.5234' }],
    });

    const result = await geocodeLocation('Київ, Україна');
    expect(result).toEqual({ lat: 50.4501, lng: 30.5234 });
  });

  it('повертає null, якщо API повернув порожній масив', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    });

    const result = await geocodeLocation('НевідомеМісто12345');
    expect(result).toBeNull();
  });

  it('повертає null при помилці мережі (не ламає збереження поста)', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    fetch.mockRejectedValueOnce(new Error('Network error'));

    const result = await geocodeLocation('Львів, Україна');
    expect(result).toBeNull();
  });
});