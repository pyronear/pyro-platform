import * as z from 'zod/v4';

import { callManagement } from './cameraManagement';

const pointSchema = z.object({
  x: z.number(),
  y: z.number(),
  lat: z.number(),
  lon: z.number(),
  altezza: z.number(),
  cima: z.boolean(),
});
export type CalibrationPoint = z.infer<typeof pointSchema>;

const calibrationDataSchema = z.object({
  foto: z.string(),
  aspetto: z.number(),
  lat: z.number(),
  lon: z.number(),
  taratura: z.nullable(
    z.object({ palo: z.number(), punti: z.array(pointSchema) })
  ),
});
export type CalibrationData = z.infer<typeof calibrationDataSchema>;

const calibrationResultSchema = z.object({
  azimut: z.number(),
  inclinazione: z.number(),
  campo: z.number(),
  errore: z.number(),
  errori: z.array(z.number()),
  coperti: z.array(z.boolean()),
  distanze: z.array(z.number()),
});
export type CalibrationResult = z.infer<typeof calibrationResultSchema>;

const path = (cameraId: number, poseId: number) =>
  `/taratura/${cameraId.toString()}/${poseId.toString()}`;

export const getCalibration = async (cameraId: number, poseId: number) =>
  calibrationDataSchema.parse(
    await callManagement('get', path(cameraId, poseId))
  );

export const computeCalibration = async (
  cameraId: number,
  poseId: number,
  data: {
    palo: number;
    aspetto: number;
    punti: CalibrationPoint[];
    salva: boolean;
  }
) =>
  calibrationResultSchema.parse(
    await callManagement('post', path(cameraId, poseId), data)
  );
