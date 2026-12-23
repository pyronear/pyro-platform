import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery } from '@tanstack/react-query';
import L from 'leaflet';
import { useMemo, useState } from 'react';
import { Marker, useMapEvents } from 'react-leaflet';

import { Loader } from '@/components/Common/Loader';
import { cameraIcon } from '@/components/Common/Map/Icons';
import TemplateMap from '@/components/Common/Map/TemplateMap';
import {
  type CalibrationData,
  type CalibrationPoint,
  computeCalibration,
  getCalibration,
} from '@/services/calibration';
import type { ManagedCamera } from '@/services/cameraManagement';
import { useTranslationPrefix } from '@/utils/useTranslationPrefix';

import { parseNumber } from './cameraForm';
import { managementErrorKey } from './managementError';

interface CalibrationDialogProps {
  camera: ManagedCamera;
  pose: ManagedCamera['pose'][number];
  onClose: () => void;
  onSaved: () => void;
}

const POOR_ERROR_DEG = 1;

const badge = (n: number, color: string) =>
  `<div style="width:22px;height:22px;border-radius:50%;background:${color};border:2px solid #fff;color:#fff;font:700 12px/18px sans-serif;text-align:center;box-sizing:border-box">${n.toString()}</div>`;

const pointIcon = (n: number) =>
  L.divIcon({
    className: '',
    html: badge(n, '#d32f2f'),
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });

const MapClick = ({
  onClick,
}: {
  onClick: (lat: number, lon: number) => void;
}) => {
  useMapEvents({
    click: ({ latlng }) => {
      const { lat, lng } = latlng.wrap();
      onClick(lat, lng);
    },
  });
  return null;
};

export const CalibrationDialog = (props: CalibrationDialogProps) => {
  const { camera, pose, onClose } = props;
  const { t } = useTranslationPrefix('cameraManagement');
  const { data, error } = useQuery({
    queryKey: ['calibration', pose.id],
    queryFn: () => getCalibration(camera.id, pose.id),
    // The picture must stay the one on which the points are being placed
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
  });

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="lg">
      <DialogTitle>
        {t('calibration.title', { name: camera.nome })}
        {camera.pose.length > 1 && ` (${String(pose.preset ?? '')})`}
      </DialogTitle>
      {data ? (
        <CalibrationForm {...props} data={data} />
      ) : (
        <>
          <DialogContent>
            {error ? (
              <Alert severity="error">{t(managementErrorKey(error))}</Alert>
            ) : (
              <Loader />
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose}>{t('calibration.close')}</Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
};

const CalibrationForm = ({
  camera,
  pose,
  data,
  onClose,
  onSaved,
}: CalibrationDialogProps & { data: CalibrationData }) => {
  const { t } = useTranslationPrefix('cameraManagement');
  const [points, setPoints] = useState<CalibrationPoint[]>(
    data.taratura?.punti ?? []
  );
  const [pending, setPending] = useState<{ x: number; y: number } | null>(null);
  const [mast, setMast] = useState((data.taratura?.palo ?? 10).toString());

  const mastValue = parseNumber(mast);
  const isMastValid = mastValue !== null && mastValue > 0 && mastValue <= 300;
  const compute = useMutation({
    mutationFn: (salva: boolean) =>
      computeCalibration(camera.id, pose.id, {
        palo: mastValue ?? 10,
        aspetto: data.aspetto,
        punti: points,
        salva,
      }),
    onSuccess: (_result, salva) => {
      if (salva) onSaved();
    },
  });
  const result = compute.data;
  const isSaved = compute.isSuccess && compute.variables;

  const change = (next: CalibrationPoint[]) => {
    compute.reset();
    setPoints(next);
  };
  const updatePoint = (index: number, update: Partial<CalibrationPoint>) => {
    change(points.map((p, i) => (i === index ? { ...p, ...update } : p)));
  };
  // Constant: the map is recreated when its bounds change
  const bounds = useMemo(
    () =>
      L.latLngBounds(
        [data.lat - 0.06, data.lon - 0.08],
        [data.lat + 0.06, data.lon + 0.08]
      ),
    [data.lat, data.lon]
  );
  const isMapTurn = pending !== null;

  return (
    <>
      <DialogContent>
        <Typography variant="caption" component="p" mb={1}>
          {t('calibration.help')}
        </Typography>
        <Alert severity="info" sx={{ mb: 1 }}>
          {t(isMapTurn ? 'calibration.pickMap' : 'calibration.pickPhoto')}
        </Alert>
        <Grid container spacing={1}>
          <Grid size={{ xs: 12, md: 7 }}>
            <Box
              data-testid="calibration-photo"
              onClick={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                setPending({
                  x: Math.min(
                    1,
                    Math.max(0, (e.clientX - box.left) / box.width)
                  ),
                  y: Math.min(
                    1,
                    Math.max(0, (e.clientY - box.top) / box.height)
                  ),
                });
              }}
              sx={{
                position: 'relative',
                cursor: 'crosshair',
                lineHeight: 0,
                outline: isMapTurn ? 'none' : '3px solid #0288d1',
              }}
            >
              <img
                src={`data:image/jpeg;base64,${data.foto}`}
                alt={camera.nome}
                draggable={false}
                style={{ width: '100%' }}
              />
              {[...points, ...(pending ? [pending] : [])].map((p, i) => (
                <Box
                  key={i}
                  sx={{
                    position: 'absolute',
                    left: `${(p.x * 100).toString()}%`,
                    top: `${(p.y * 100).toString()}%`,
                    transform: 'translate(-50%, -50%)',
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    border: '2px solid #fff',
                    outline: '2px solid #d32f2f',
                    color: '#fff',
                    textShadow: '0 0 3px #000, 0 0 3px #000',
                    font: '700 12px/20px sans-serif',
                    textAlign: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  {i + 1}
                </Box>
              ))}
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Box sx={{ outline: isMapTurn ? '3px solid #0288d1' : 'none' }}>
              <TemplateMap bounds={bounds} height="380px">
                <MapClick
                  onClick={(lat, lon) => {
                    if (!pending) return;
                    change([
                      ...points,
                      { ...pending, lat, lon, altezza: 0, cima: false },
                    ]);
                    setPending(null);
                  }}
                />
                <Marker position={[data.lat, data.lon]} icon={cameraIcon} />
                {points.map((p, i) => (
                  <Marker
                    key={i}
                    position={[p.lat, p.lon]}
                    icon={pointIcon(i + 1)}
                  />
                ))}
              </TemplateMap>
            </Box>
          </Grid>
        </Grid>
        <TextField
          label={t('calibration.mast')}
          name="mast"
          value={mast}
          error={!isMastValid}
          slotProps={{ htmlInput: { inputMode: 'decimal' } }}
          onChange={(e) => {
            compute.reset();
            setMast(e.target.value);
          }}
        />
        {points.map((p, i) => (
          <Stack
            key={i}
            direction="row"
            spacing={2}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
          >
            <Typography fontWeight="bold">
              {t('calibration.point', { n: i + 1 })}
            </Typography>
            <FormControlLabel
              label={t('calibration.peak')}
              control={
                <Checkbox
                  checked={p.cima}
                  onChange={(e) => {
                    updatePoint(i, { cima: e.target.checked, altezza: 0 });
                  }}
                />
              }
            />
            {!p.cima && (
              <TextField
                type="number"
                size="small"
                fullWidth={false}
                label={t('calibration.height')}
                title={t('calibration.heightHelp')}
                value={p.altezza}
                slotProps={{ htmlInput: { min: 0, max: 500 } }}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  updatePoint(i, {
                    altezza: Math.min(500, Math.max(0, value || 0)),
                  });
                }}
              />
            )}
            {result && (
              <Typography
                variant="caption"
                color={
                  result.coperti[i] || result.errori[i] > POOR_ERROR_DEG
                    ? 'error'
                    : undefined
                }
              >
                {t('calibration.distance', {
                  km: (result.distanze[i] / 1000).toFixed(1),
                })}
                {' · '}
                {t('calibration.error', { e: result.errori[i] })}
                {result.coperti[i] && ` · ${t('calibration.hidden')}`}
              </Typography>
            )}
            <Button
              color="error"
              onClick={() => {
                change(points.filter((_, j) => j !== i));
              }}
            >
              {t('calibration.removePoint')}
            </Button>
          </Stack>
        ))}
        {compute.isError && (
          <Alert severity="error">{t(managementErrorKey(compute.error))}</Alert>
        )}
        {result && (
          <Alert
            sx={{ mt: 1 }}
            severity={
              points.length < 3 || result.errore > POOR_ERROR_DEG
                ? 'warning'
                : 'success'
            }
          >
            {isSaved && `${t('calibration.saved')} `}
            {t('calibration.result', {
              az: result.azimut.toFixed(1),
              tilt: result.inclinazione.toFixed(1),
              fov: result.campo.toFixed(1),
              e: result.errore,
            })}{' '}
            {t(
              points.length < 3
                ? 'calibration.few'
                : result.errore > POOR_ERROR_DEG
                  ? 'calibration.poor'
                  : 'calibration.good'
            )}
            {isSaved && ` ${t('calibration.again')}`}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('calibration.close')}</Button>
        <Button
          disabled={points.length === 0 || !isMastValid}
          loading={compute.isPending}
          onClick={() => {
            compute.mutate(false);
          }}
        >
          {t('calibration.compute')}
        </Button>
        <Button
          variant="contained"
          disabled={!result || isSaved}
          loading={compute.isPending}
          onClick={() => {
            compute.mutate(true);
          }}
        >
          {t('calibration.save')}
        </Button>
      </DialogActions>
    </>
  );
};
