import { CameraManagementError } from '@/services/cameraManagement';

/** Translation key, in the cameraManagement section, of a failed request. */
export const managementErrorKey = (error: Error) =>
  `errors.${error instanceof CameraManagementError ? error.code : 'generico'}`;
