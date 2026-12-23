import type {
  CameraBrand,
  CameraBrandChoice,
  CameraConnection,
  CameraKind,
  NewCamera,
} from '@/services/cameraManagement';

export interface PoseForm {
  key: number;
  preset: string;
  azimuth: string;
}

export interface CameraForm {
  name: string;
  brand: CameraBrandChoice;
  /** The brand was found by the service, not chosen by the user. */
  isDetected: boolean;
  kind: CameraKind;
  address: string;
  port: string;
  protocol: 'http' | 'https' | null;
  user: string;
  password: string;
  lat: string;
  lon: string;
  elevation: string;
  fov: string;
  poses: PoseForm[];
}

export const EMPTY_FORM: CameraForm = {
  name: '',
  brand: 'auto',
  isDetected: false,
  kind: 'static',
  address: '',
  port: '',
  protocol: null,
  user: '',
  password: '',
  lat: '',
  lon: '',
  elevation: '',
  fov: '',
  poses: [{ key: 0, preset: '0', azimuth: '' }],
};

export const needsFullAddress = (brand: CameraBrandChoice) =>
  brand === 'rtsp' || brand === 'url';

/** Accepts the decimal comma. Returns null when the text is not a number. */
export const parseNumber = (text: string): number | null => {
  const trimmed = text.trim().replace(',', '.');
  if (trimmed === '') return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
};

export const isInRange = (text: string, min: number, max: number) => {
  const value = parseNumber(text);
  return value !== null && value >= min && value <= max;
};

export const toConnection = (
  form: CameraForm,
  brand: CameraBrand
): CameraConnection => ({
  marca: brand,
  tipo: form.kind,
  indirizzo: form.address.trim(),
  utente: form.user,
  password: form.password,
  porta: needsFullAddress(brand) ? null : parseNumber(form.port),
  protocollo: form.protocol,
});

/** Returns null while the form is incomplete or invalid. */
export const toNewCamera = (form: CameraForm): NewCamera | null => {
  const lat = parseNumber(form.lat);
  const lon = parseNumber(form.lon);
  const elevation = parseNumber(form.elevation);
  const fov = parseNumber(form.fov);
  if (
    form.brand === 'auto' ||
    lat === null ||
    lon === null ||
    elevation === null ||
    fov === null ||
    Math.abs(lat) >= 90 ||
    Math.abs(lon) >= 180 ||
    elevation <= 0 ||
    elevation >= 10000 ||
    fov <= 0 ||
    fov > 360 ||
    !/^[A-Za-z0-9][A-Za-z0-9_-]{2,59}$/.test(form.name)
  ) {
    return null;
  }

  const poses: NewCamera['pose'] = [];
  for (const pose of form.poses) {
    const azimuth = parseNumber(pose.azimuth);
    const preset = form.kind === 'static' ? 0 : parseNumber(pose.preset);
    if (
      azimuth === null ||
      azimuth < 0 ||
      azimuth > 360 ||
      preset === null ||
      !Number.isInteger(preset) ||
      preset < 0 ||
      preset > 255
    ) {
      return null;
    }
    poses.push({ preset, azimut: azimuth % 360 });
  }
  if (
    poses.length === 0 ||
    new Set(poses.map((p) => p.preset)).size !== poses.length
  ) {
    return null;
  }

  return {
    ...toConnection(form, form.brand),
    nome: form.name,
    lat,
    lon,
    altitudine: elevation,
    campo_visivo: fov,
    pose: poses,
  };
};
