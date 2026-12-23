import {
  Alert,
  Box,
  Button,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import {
  addCamera,
  CAMERA_BRANDS,
  type CameraBrandChoice,
  type CameraDetection,
  type CameraKind,
  CameraManagementError,
  type CameraTestResult,
  detectCamera,
  testCamera,
} from '@/services/cameraManagement';
import { useTranslationPrefix } from '@/utils/useTranslationPrefix';

import {
  type CameraForm,
  EMPTY_FORM,
  isInRange,
  needsFullAddress,
  parseNumber,
  type PoseForm,
  toConnection,
  toNewCamera,
} from './cameraForm';
import { PositionPicker } from './PositionPicker';

interface AddCameraFormProps {
  onAdded: () => void;
}

const errorCode = (error: Error) =>
  `errors.${error instanceof CameraManagementError ? error.code : 'generico'}`;

export const AddCameraForm = ({ onAdded }: AddCameraFormProps) => {
  const { t } = useTranslationPrefix('cameraManagement');
  const [form, setForm] = useState<CameraForm>(EMPTY_FORM);

  const test = useMutation({
    mutationFn: async (
      current: CameraForm
    ): Promise<{ result: CameraTestResult; detection?: CameraDetection }> => {
      if (current.brand !== 'auto') {
        return {
          result: await testCamera(toConnection(current, current.brand)),
        };
      }
      const detection = await detectCamera({
        indirizzo: current.address.trim(),
        porta: parseNumber(current.port),
        utente: current.user,
        password: current.password,
      });
      return { result: detection, detection };
    },
    onSuccess: ({ result, detection }) => {
      setForm((current) => {
        const next: CameraForm = detection
          ? {
              ...current,
              brand: detection.marca,
              isDetected: true,
              kind: detection.tipo,
              address: detection.indirizzo,
              port: detection.porta?.toString() ?? '',
              protocol: detection.protocollo,
              poses:
                detection.tipo === 'static'
                  ? current.poses.slice(0, 1)
                  : current.poses,
            }
          : current;
        // Suggest the presets saved in the camera, unless some were typed
        const suggestPresets =
          next.kind === 'ptz' &&
          result.preset.length > 0 &&
          next.poses.every((pose) => pose.azimuth === '');
        return suggestPresets
          ? {
              ...next,
              poses: result.preset.map((id) => ({
                key: id,
                preset: id.toString(),
                azimuth: '',
              })),
            }
          : next;
      });
    },
  });
  const save = useMutation({
    mutationFn: addCamera,
    onSuccess: () => {
      setForm(EMPTY_FORM);
      test.reset();
      onAdded();
    },
  });

  const update = (change: Partial<CameraForm>) => {
    save.reset();
    setForm((current) => ({ ...current, ...change }));
  };
  // A change here makes the previous test worthless
  const updateConnection = (change: Partial<CameraForm>) => {
    test.reset();
    update({
      protocol: null,
      // Another address may be another camera: detect it again
      ...(form.isDetected ? { brand: 'auto', isDetected: false } : {}),
      ...change,
    });
  };
  const updatePose = (key: number, change: Partial<PoseForm>) => {
    update({
      poses: form.poses.map((pose) =>
        pose.key === key ? { ...pose, ...change } : pose
      ),
    });
  };

  const fullAddress = needsFullAddress(form.brand);
  const isPortValid =
    form.port.trim() === '' || /^\s*\d{1,5}\s*$/.test(form.port);
  const isPtz = form.kind === 'ptz';
  const detection = test.data?.detection;
  const detectedName = detection
    ? [detection.produttore, detection.modello].filter(Boolean).join(' ') ||
      t(`brands.${detection.marca}`)
    : '';
  const newCamera = toNewCamera(form);
  const lat = parseNumber(form.lat);
  const lon = parseNumber(form.lon);
  const isBusy = test.isPending || save.isPending;
  const addressHelp = fullAddress ? `${form.brand}Help` : 'addressHelp';

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h2" mb={2}>
        {t('add')}
      </Typography>

      <Typography variant="h3">{t('connection')}</Typography>
      <Grid container columnSpacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            select
            label={t('brand')}
            value={form.brand}
            onChange={(e) => {
              const brand = e.target.value as CameraBrandChoice;
              updateConnection({
                brand,
                isDetected: false,
                ...(needsFullAddress(brand)
                  ? { kind: 'static', poses: form.poses.slice(0, 1) }
                  : {}),
              });
            }}
          >
            <MenuItem value="auto">{t('brands.auto')}</MenuItem>
            {CAMERA_BRANDS.map((brand) => (
              <MenuItem key={brand} value={brand}>
                {t(`brands.${brand}`)}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        {form.brand !== 'auto' && (
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label={t('kind')}
              value={form.kind}
              disabled={fullAddress}
              onChange={(e) => {
                update({
                  kind: e.target.value as CameraKind,
                  poses: form.poses.slice(0, 1),
                });
              }}
            >
              <MenuItem value="static">{t('static')}</MenuItem>
              <MenuItem value="ptz">{t('ptz')}</MenuItem>
            </TextField>
          </Grid>
        )}
        <Grid size={{ xs: 12, sm: fullAddress ? 12 : 8 }}>
          <TextField
            label={t(fullAddress ? 'url' : 'address')}
            name="address"
            value={form.address}
            helperText={t(addressHelp)}
            onChange={(e) => {
              updateConnection({ address: e.target.value });
            }}
          />
        </Grid>
        {!fullAddress && (
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              label={t('port')}
              name="port"
              value={form.port}
              helperText={t('portHelp')}
              error={!isPortValid}
              slotProps={{ htmlInput: { inputMode: 'numeric' } }}
              onChange={(e) => {
                updateConnection({ port: e.target.value });
              }}
            />
          </Grid>
        )}
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            label={t('user')}
            name="camera-user"
            value={form.user}
            autoComplete="off"
            onChange={(e) => {
              updateConnection({ user: e.target.value });
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            label={t('password')}
            name="camera-password"
            type="password"
            value={form.password}
            autoComplete="new-password"
            onChange={(e) => {
              updateConnection({ password: e.target.value });
            }}
          />
        </Grid>
      </Grid>
      <Button
        variant="outlined"
        loading={test.isPending}
        disabled={isBusy || form.address.trim() === '' || !isPortValid}
        onClick={() => {
          test.mutate(form);
        }}
        sx={{ my: 1 }}
      >
        {t(form.brand === 'auto' ? 'detect' : 'test')}
      </Button>
      {test.isError && (
        <Alert severity="error">{t(errorCode(test.error))}</Alert>
      )}
      {test.isSuccess && (
        <Stack spacing={1}>
          <Alert severity="success">
            {detection
              ? t('detected', { camera: detectedName, kind: t(detection.tipo) })
              : t('testOk')}
          </Alert>
          {detection?.girevole_non_gestita && (
            <Alert severity="info">{t('ptzUnsupported')}</Alert>
          )}
          <img
            src={`data:image/jpeg;base64,${test.data.result.foto}`}
            alt={t('testOk')}
            style={{ maxWidth: '100%', maxHeight: 360, objectFit: 'contain' }}
          />
        </Stack>
      )}

      <Typography variant="h3" mt={4}>
        {t('position')}
      </Typography>
      <TextField
        label={t('name')}
        name="camera-name"
        value={form.name}
        helperText={t('nameHelp')}
        onChange={(e) => {
          update({ name: e.target.value });
        }}
      />
      <Typography variant="caption" component="p" my={1}>
        {t('mapHelp')}
      </Typography>
      <PositionPicker
        position={
          lat !== null &&
          lon !== null &&
          Math.abs(lat) < 90 &&
          Math.abs(lon) < 180
            ? { lat, lon }
            : null
        }
        onPick={(newLat, newLon) => {
          update({ lat: newLat.toFixed(5), lon: newLon.toFixed(5) });
        }}
      />
      <Grid container columnSpacing={2}>
        {(['lat', 'lon', 'elevation'] as const).map((field) => (
          <Grid key={field} size={{ xs: 12, sm: 4 }}>
            <TextField
              label={t(field)}
              name={field}
              value={form[field]}
              slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              onChange={(e) => {
                update({ [field]: e.target.value });
              }}
            />
          </Grid>
        ))}
      </Grid>

      <Typography variant="h3" mt={3}>
        {t('directions')}
      </Typography>
      <TextField
        label={t('fov')}
        name="fov"
        value={form.fov}
        helperText={t('fovHelp')}
        error={form.fov !== '' && !isInRange(form.fov, 1, 360)}
        slotProps={{ htmlInput: { inputMode: 'decimal' } }}
        onChange={(e) => {
          update({ fov: e.target.value });
        }}
      />
      {isPtz && (
        <Typography variant="caption" component="p">
          {t('ptzHelp')}
        </Typography>
      )}
      {form.poses.map((pose) => (
        <Stack key={pose.key} direction="row" spacing={2} alignItems="center">
          {isPtz && (
            <TextField
              label={t('preset')}
              value={pose.preset}
              helperText=" "
              slotProps={{ htmlInput: { inputMode: 'numeric' } }}
              onChange={(e) => {
                updatePose(pose.key, { preset: e.target.value });
              }}
            />
          )}
          <TextField
            label={t('azimuth')}
            value={pose.azimuth}
            helperText={t('azimuthHelp')}
            error={pose.azimuth !== '' && !isInRange(pose.azimuth, 0, 360)}
            slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            onChange={(e) => {
              updatePose(pose.key, { azimuth: e.target.value });
            }}
          />
          {isPtz && form.poses.length > 1 && (
            <Button
              color="error"
              aria-label={t('removePreset')}
              onClick={() => {
                update({ poses: form.poses.filter((p) => p.key !== pose.key) });
              }}
            >
              {t('remove')}
            </Button>
          )}
        </Stack>
      ))}
      {isPtz && (
        <Button
          onClick={() => {
            const key = Math.max(...form.poses.map((p) => p.key)) + 1;
            update({
              poses: [...form.poses, { key, preset: '', azimuth: '' }],
            });
          }}
        >
          {t('addPreset')}
        </Button>
      )}

      <Box mt={3}>
        {save.isError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {t(errorCode(save.error))}
          </Alert>
        )}
        {save.isSuccess && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {t('saved')}
          </Alert>
        )}
        <Stack direction="row" spacing={2} alignItems="center">
          <Button
            variant="contained"
            loading={save.isPending}
            disabled={isBusy || !test.isSuccess || newCamera === null}
            onClick={() => {
              if (newCamera) save.mutate(newCamera);
            }}
          >
            {t('save')}
          </Button>
          {!test.isSuccess && !save.isSuccess && (
            <Typography variant="caption">{t('needTest')}</Typography>
          )}
        </Stack>
      </Box>
    </Paper>
  );
};
