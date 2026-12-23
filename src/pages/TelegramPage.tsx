import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Paper,
  Slider,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { managementErrorKey } from '@/components/CameraManagement/managementError';
import { Loader } from '@/components/Common/Loader';
import { useAuth } from '@/context/useAuth';
import {
  getManagedCameras,
  type ManagedCamera,
} from '@/services/cameraManagement';
import {
  changeTelegramToken,
  getTelegram,
  rejectTelegramRequest,
  saveTelegram,
  sendTelegramTest,
  type TelegramSettings,
  type TelegramStatus,
} from '@/services/telegram';
import { useTranslationPrefix } from '@/utils/useTranslationPrefix';

import { ForbiddenPage } from './ForbiddenPage';

const TELEGRAM_KEY = ['telegram'];

const Telegram = () => {
  const { t } = useTranslationPrefix('telegram');
  const { t: tManagement } = useTranslationPrefix('cameraManagement');
  const status = useQuery({
    queryKey: TELEGRAM_KEY,
    queryFn: getTelegram,
    refetchInterval: 15000,
    retry: false,
  });
  const cameras = useQuery({
    queryKey: ['managedCameras'],
    queryFn: getManagedCameras,
    retry: false,
  });
  const error = status.error ?? cameras.error;

  return (
    <Box sx={{ overflow: 'auto', height: '100%' }}>
      <Stack spacing={3} p={2} maxWidth={900} mx="auto">
        <Typography variant="h1">{t('title')}</Typography>
        {error && (
          <Alert severity="error">
            {tManagement(managementErrorKey(error))}
          </Alert>
        )}
        {status.data && cameras.data ? (
          <TelegramForm status={status.data} cameras={cameras.data} />
        ) : (
          !error && <Loader />
        )}
      </Stack>
    </Box>
  );
};

interface TelegramFormProps {
  status: TelegramStatus;
  cameras: ManagedCamera[];
}

const TelegramForm = ({ status, cameras }: TelegramFormProps) => {
  const { t } = useTranslationPrefix('telegram');
  const { t: tManagement } = useTranslationPrefix('cameraManagement');
  const queryClient = useQueryClient();
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: TELEGRAM_KEY });
  // Only what was changed here, so that a background refresh never undoes it
  const [draft, setDraft] = useState<Partial<TelegramSettings>>({});
  const [token, setToken] = useState('');

  const save = useMutation({
    mutationFn: saveTelegram,
    onSuccess: async () => {
      await refresh();
      setDraft({});
    },
  });
  const reject = useMutation({
    mutationFn: rejectTelegramRequest,
    onSuccess: refresh,
  });
  const test = useMutation({ mutationFn: sendTelegramTest });
  const changeToken = useMutation({
    mutationFn: changeTelegramToken,
    onSuccess: async () => {
      setToken('');
      await refresh();
    },
  });

  const settings: TelegramSettings = {
    destinatari: draft.destinatari ?? status.destinatari,
    foto: draft.foto ?? status.foto,
    mappa: draft.mappa ?? status.mappa,
    sicurezza_minima: draft.sicurezza_minima ?? status.sicurezza_minima,
    silenziate: draft.silenziate ?? status.silenziate,
  };
  const change = (update: Partial<TelegramSettings>) => {
    save.reset();
    setDraft((current) => ({ ...current, ...update }));
  };
  const requests = status.richieste.filter(
    ({ id }) => !settings.destinatari.some((d) => d.id === id)
  );
  const error = save.error ?? reject.error ?? test.error ?? changeToken.error;

  return (
    <>
      <Alert severity={status.bot ? 'success' : 'warning'}>
        {status.bot ? t('connected', { name: status.bot }) : t('disconnected')}
      </Alert>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h2" mb={1}>
          {t('recipients')}
        </Typography>
        <Typography variant="caption" component="p">
          {t('howTo')}
        </Typography>
        {settings.destinatari.length === 0 && (
          <Alert severity="warning">{t('none')}</Alert>
        )}
        {settings.destinatari.map((recipient) => (
          <Stack
            key={recipient.id}
            direction="row"
            spacing={1}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
          >
            <Typography fontWeight="bold" flexGrow={1}>
              {recipient.nome}
            </Typography>
            <FormControlLabel
              label={t('classify')}
              control={
                <Checkbox
                  checked={recipient.classifica}
                  onChange={(e) => {
                    change({
                      destinatari: settings.destinatari.map((d) =>
                        d.id === recipient.id
                          ? { ...d, classifica: e.target.checked }
                          : d
                      ),
                    });
                  }}
                />
              }
            />
            <Button
              disabled={
                test.isPending ||
                !status.destinatari.some((d) => d.id === recipient.id)
              }
              onClick={() => {
                test.mutate(recipient.id);
              }}
            >
              {t('test')}
            </Button>
            <Button
              color="error"
              onClick={() => {
                change({
                  destinatari: settings.destinatari.filter(
                    (d) => d.id !== recipient.id
                  ),
                });
              }}
            >
              {t('remove')}
            </Button>
          </Stack>
        ))}
        {test.isSuccess && <Alert severity="success">{t('testSent')}</Alert>}
        {requests.length > 0 && (
          <Typography variant="h3" mt={2}>
            {t('requests')}
          </Typography>
        )}
        {requests.map((request) => (
          <Stack
            key={request.id}
            direction="row"
            spacing={1}
            alignItems="center"
          >
            <Typography flexGrow={1}>{request.nome}</Typography>
            <Button
              variant="outlined"
              onClick={() => {
                change({
                  destinatari: [
                    ...settings.destinatari,
                    { id: request.id, nome: request.nome, classifica: false },
                  ],
                });
              }}
            >
              {t('approve')}
            </Button>
            <Button
              color="error"
              disabled={reject.isPending}
              onClick={() => {
                reject.mutate(request.id);
              }}
            >
              {t('reject')}
            </Button>
          </Stack>
        ))}
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h2" mb={1}>
          {t('content')}
        </Typography>
        <Stack>
          <FormControlLabel
            label={t('photo')}
            control={
              <Switch
                checked={settings.foto}
                onChange={(e) => {
                  change({ foto: e.target.checked });
                }}
              />
            }
          />
          <FormControlLabel
            label={t('map')}
            control={
              <Switch
                checked={settings.mappa}
                onChange={(e) => {
                  change({ mappa: e.target.checked });
                }}
              />
            }
          />
        </Stack>
        <Typography mt={2}>
          {t('threshold', { n: settings.sicurezza_minima })}
        </Typography>
        <Slider
          aria-label={t('threshold', { n: settings.sicurezza_minima })}
          value={settings.sicurezza_minima}
          min={0}
          max={95}
          step={5}
          onChange={(_e, value) => {
            change({ sicurezza_minima: value });
          }}
        />
        <Typography variant="caption" component="p">
          {t('thresholdHelp')}
        </Typography>
        <Typography variant="h3" mt={3}>
          {t('muted')}
        </Typography>
        <Typography variant="caption" component="p">
          {t('mutedHelp')}
        </Typography>
        {cameras.map((camera) => (
          <FormControlLabel
            key={camera.id}
            label={camera.nome}
            control={
              <Switch
                checked={!settings.silenziate.includes(camera.id)}
                onChange={(e) => {
                  change({
                    silenziate: e.target.checked
                      ? settings.silenziate.filter((id) => id !== camera.id)
                      : [...settings.silenziate, camera.id],
                  });
                }}
              />
            }
          />
        ))}
      </Paper>

      {error && (
        <Alert severity="error">{tManagement(managementErrorKey(error))}</Alert>
      )}
      {save.isSuccess && <Alert severity="success">{t('saved')}</Alert>}
      <Button
        variant="contained"
        loading={save.isPending}
        disabled={Object.keys(draft).length === 0}
        onClick={() => {
          save.mutate(settings);
        }}
      >
        {t('save')}
      </Button>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h2" mb={1}>
          {t('examples')}
        </Typography>
        <Typography>
          {t('examplesText', {
            fire: status.esempi.wildfire_smoke,
            smoke: status.esempi.other_smoke,
            other: status.esempi.other,
          })}
        </Typography>
        <Typography variant="caption">{t('examplesHelp')}</Typography>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <TextField
          label={t('token')}
          name="telegram-token"
          type="password"
          autoComplete="off"
          value={token}
          helperText={t('tokenHelp')}
          onChange={(e) => {
            changeToken.reset();
            setToken(e.target.value);
          }}
        />
        {changeToken.isSuccess && (
          <Alert severity="success">
            {t('tokenSaved', { name: changeToken.data.bot })}
          </Alert>
        )}
        <Button
          variant="outlined"
          loading={changeToken.isPending}
          disabled={token.trim() === ''}
          onClick={() => {
            changeToken.mutate(token.trim());
          }}
        >
          {t('changeToken')}
        </Button>
      </Paper>
    </>
  );
};

/** The server checks the role again on every request. */
export const TelegramPage = () => {
  const { profil } = useAuth();
  return profil === 'admin' ? <Telegram /> : <ForbiddenPage />;
};
