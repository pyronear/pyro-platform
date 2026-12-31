import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { DateTime } from 'luxon';
import { useState } from 'react';

import {
  CameraManagementError,
  type ManagedCamera,
  removeCamera,
} from '@/services/cameraManagement';
import { useTranslationPrefix } from '@/utils/useTranslationPrefix';

import { CalibrationDialog } from './CalibrationDialog';

interface ManagedCameraListProps {
  cameras: ManagedCamera[];
  onChanged: () => void;
}

export const ManagedCameraList = ({
  cameras,
  onChanged,
}: ManagedCameraListProps) => {
  const { t } = useTranslationPrefix('cameraManagement');
  const [toRemove, setToRemove] = useState<ManagedCamera | null>(null);
  const [toCalibrate, setToCalibrate] = useState<{
    camera: ManagedCamera;
    pose: ManagedCamera['pose'][number];
  } | null>(null);
  const remove = useMutation({
    mutationFn: removeCamera,
    onSuccess: () => {
      setToRemove(null);
      onChanged();
    },
  });
  const close = () => {
    if (remove.isPending) return;
    setToRemove(null);
    remove.reset();
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h2" mb={2}>
        {t('list')}
      </Typography>
      {cameras.length === 0 && <Typography>{t('empty')}</Typography>}
      <Stack divider={<Divider />} spacing={1}>
        {cameras.map((camera) => (
          <Stack
            key={camera.id}
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <div>
              <Typography fontWeight="bold">{camera.nome}</Typography>
              <Typography variant="caption" component="p">
                {camera.marca
                  ? [
                      t(`brands.${camera.marca}`),
                      t(camera.tipo ?? 'static'),
                      camera.indirizzo,
                    ].join(' · ')
                  : t('notManaged')}
              </Typography>
              <Typography variant="caption" component="p">
                {t('positions')}: {camera.pose.length} · {t('lastContact')}:{' '}
                {camera.ultimo_contatto
                  ? DateTime.fromISO(camera.ultimo_contatto, { zone: 'utc' })
                      .toLocal()
                      .toFormat('dd/MM/yyyy HH:mm')
                  : t('never')}
              </Typography>
              {camera.marca &&
                camera.pose.map((pose) => (
                  <Button
                    key={pose.id}
                    size="small"
                    onClick={() => {
                      setToCalibrate({ camera, pose });
                    }}
                  >
                    {t('calibration.open')}
                    {camera.pose.length > 1 && ` ${String(pose.preset ?? '')}`}
                    {' · '}
                    {pose.errore === null
                      ? t('calibration.missing')
                      : `±${pose.errore.toString()}°`}
                  </Button>
                ))}
            </div>
            <Button
              color="error"
              onClick={() => {
                setToRemove(camera);
              }}
            >
              {t('remove')}
            </Button>
          </Stack>
        ))}
      </Stack>
      {toCalibrate && (
        <CalibrationDialog
          camera={toCalibrate.camera}
          pose={toCalibrate.pose}
          onClose={() => {
            setToCalibrate(null);
          }}
          onSaved={onChanged}
        />
      )}
      <Dialog open={toRemove !== null} onClose={close}>
        <DialogTitle>
          {t('removeTitle', { name: toRemove?.nome ?? '' })}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>{t('removeText')}</DialogContentText>
          {remove.isError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {t(
                `errors.${remove.error instanceof CameraManagementError ? remove.error.code : 'generico'}`
              )}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={close}>{t('cancel')}</Button>
          <Button
            color="error"
            variant="contained"
            loading={remove.isPending}
            onClick={() => {
              if (toRemove) remove.mutate(toRemove.id);
            }}
          >
            {t('remove')}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};
