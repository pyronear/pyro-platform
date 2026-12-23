import { Alert, Box, Stack, Typography } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { AddCameraForm } from '@/components/CameraManagement/AddCameraForm';
import { ManagedCameraList } from '@/components/CameraManagement/ManagedCameraList';
import { Loader } from '@/components/Common/Loader';
import { useAuth } from '@/context/useAuth';
import {
  CameraManagementError,
  getManagedCameras,
} from '@/services/cameraManagement';
import { useTranslationPrefix } from '@/utils/useTranslationPrefix';

import { ForbiddenPage } from './ForbiddenPage';

const CameraManagement = () => {
  const { t } = useTranslationPrefix('cameraManagement');
  const queryClient = useQueryClient();
  const { data, error, isPending } = useQuery({
    queryKey: ['managedCameras'],
    queryFn: getManagedCameras,
    refetchInterval: 30000,
    retry: false,
  });
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['managedCameras'] });
    void queryClient.invalidateQueries({ queryKey: ['cameras'] });
  };

  return (
    <Box sx={{ overflow: 'auto', height: '100%' }}>
      <Stack spacing={3} p={2} maxWidth={900} mx="auto">
        <Typography variant="h1">{t('title')}</Typography>
        {isPending && <Loader />}
        {error && (
          <Alert severity="error">
            {t(
              `errors.${error instanceof CameraManagementError ? error.code : 'generico'}`
            )}
          </Alert>
        )}
        {data && <ManagedCameraList cameras={data} onRemoved={refresh} />}
        <AddCameraForm onAdded={refresh} />
      </Stack>
    </Box>
  );
};

/** The server checks the role again on every request. */
export const CameraManagementPage = () => {
  const { profil } = useAuth();
  return profil === 'admin' ? <CameraManagement /> : <ForbiddenPage />;
};
