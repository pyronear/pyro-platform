import axios from 'axios';
import * as z from 'zod/v4';

import { apiInstance } from './axios';

// Served by the site itself (nginx forwards it to the management service)
const BASE_URL = '/gestione';
// The service takes a picture from the camera before answering
const TIMEOUT_MS = 60000;

export const CAMERA_BRANDS = [
  'hikvision',
  'reolink',
  'linovision',
  'ctronics',
  'rtsp',
  'url',
] as const;
export type CameraBrand = (typeof CAMERA_BRANDS)[number];
/** Only offered in the form: the service finds the real brand. */
export type CameraBrandChoice = CameraBrand | 'auto';
export type CameraKind = 'static' | 'ptz';

const managedCameraSchema = z.object({
  id: z.number(),
  nome: z.string(),
  marca: z.nullable(z.string()),
  tipo: z.nullable(z.string()),
  indirizzo: z.nullable(z.string()),
  pose: z.array(
    z.object({
      id: z.number(),
      preset: z.nullable(z.number()),
      azimut: z.number(),
      errore: z.nullable(z.number()),
    })
  ),
  ultimo_contatto: z.nullable(z.string()),
});
export type ManagedCamera = z.infer<typeof managedCameraSchema>;

const testResultSchema = z.object({
  foto: z.string(),
  preset: z.array(z.number()),
});
const detectionSchema = testResultSchema.extend({
  marca: z.enum(CAMERA_BRANDS),
  tipo: z.enum(['static', 'ptz']),
  produttore: z.string(),
  modello: z.string(),
  indirizzo: z.string(),
  porta: z.nullable(z.number()),
  protocollo: z.nullable(z.enum(['http', 'https'])),
  girevole_non_gestita: z.boolean(),
});
export type CameraDetection = z.infer<typeof detectionSchema>;
export type CameraTestResult = z.infer<typeof testResultSchema>;

export interface CameraConnection {
  marca: CameraBrand;
  tipo: CameraKind;
  indirizzo: string;
  utente: string;
  password: string;
  porta: number | null;
  protocollo: 'http' | 'https' | null;
}

export interface NewCamera extends CameraConnection {
  nome: string;
  lat: number;
  lon: number;
  altitudine: number;
  campo_visivo: number;
  pose: { preset: number; azimut: number }[];
}

export class CameraManagementError extends Error {
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

const KNOWN_ERRORS = [
  'non_autorizzato',
  'api_non_raggiungibile',
  'api_errore',
  'telecamera_non_risponde',
  'credenziali_errate',
  'indirizzo_non_raggiungibile',
  'non_riconosciuta',
  'non_trovata',
  'foto_non_disponibile',
  'terreno_non_disponibile',
  'token_non_valido',
  'telegram_non_inviato',
  'destinatario_sconosciuto',
  'indirizzo_gia_usato',
  'nome_gia_usato',
  'indirizzo_non_valido',
  'password_caratteri',
];

const toManagementError = (error: unknown): CameraManagementError => {
  if (axios.isAxiosError<{ detail?: unknown }>(error)) {
    // Either a code, or the list of invalid fields
    const detail = JSON.stringify(error.response?.data.detail ?? '');
    const code = KNOWN_ERRORS.find((known) => detail.includes(known));
    if (code) return new CameraManagementError(code);
    if (error.response?.status === 422) {
      return new CameraManagementError('dati_non_validi');
    }
  }
  return new CameraManagementError('generico');
};

export const callManagement = async (
  method: 'get' | 'post' | 'put' | 'delete',
  path: string,
  data?: unknown
): Promise<unknown> => {
  try {
    const response = await apiInstance.request<unknown>({
      baseURL: BASE_URL,
      url: path,
      method,
      data,
      timeout: TIMEOUT_MS,
    });
    return response.data;
  } catch (error) {
    throw toManagementError(error);
  }
};

export const getManagedCameras = async () =>
  z
    .array(managedCameraSchema)
    .parse(await callManagement('get', '/telecamere'));

export const testCamera = async (connection: CameraConnection) =>
  testResultSchema.parse(await callManagement('post', '/prova', connection));

export const detectCamera = async (
  connection: Pick<
    CameraConnection,
    'indirizzo' | 'porta' | 'utente' | 'password'
  >
) =>
  detectionSchema.parse(await callManagement('post', '/riconosci', connection));

export const addCamera = async (camera: NewCamera) => {
  await callManagement('post', '/telecamere', camera);
};

export const removeCamera = async (id: number) => {
  await callManagement('delete', `/telecamere/${id.toString()}`);
};
