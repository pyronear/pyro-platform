import { describe, expect, it } from 'vitest';

import { EMPTY_FORM, parseNumber, toNewCamera } from './cameraForm';

const VALID = {
  ...EMPTY_FORM,
  brand: 'hikvision' as const,
  name: 'monte-morello',
  address: ' 192.168.1.50 ',
  lat: '43,85',
  lon: '11.24',
  elevation: '900',
  fov: '60',
  poses: [{ key: 0, preset: '0', azimuth: '360' }],
};

describe('cameraForm', () => {
  it('reads numbers with a decimal comma and rejects text', () => {
    expect(parseNumber('43,85')).toBe(43.85);
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('nord')).toBeNull();
  });

  it('builds a fixed camera, with 360 degrees meaning north', () => {
    expect(toNewCamera(VALID)).toMatchObject({
      indirizzo: '192.168.1.50',
      lat: 43.85,
      pose: [{ preset: 0, azimut: 0 }],
    });
  });

  it('rejects incomplete or invalid forms', () => {
    expect(toNewCamera(EMPTY_FORM)).toBeNull();
    expect(toNewCamera({ ...VALID, brand: 'auto' })).toBeNull();
    expect(toNewCamera({ ...VALID, name: 'monte morello' })).toBeNull();
    expect(toNewCamera({ ...VALID, elevation: '0' })).toBeNull();
    expect(
      toNewCamera({ ...VALID, poses: [{ key: 0, preset: '0', azimuth: '' }] })
    ).toBeNull();
  });

  it('rejects repeated presets on PTZ cameras', () => {
    const poses = [
      { key: 0, preset: '1', azimuth: '10' },
      { key: 1, preset: '1', azimuth: '80' },
    ];
    expect(toNewCamera({ ...VALID, kind: 'ptz', poses })).toBeNull();
  });
});
