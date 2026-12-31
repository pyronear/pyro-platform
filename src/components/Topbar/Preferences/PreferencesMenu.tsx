import LogoutIcon from '@mui/icons-material/Logout';
import MapIcon from '@mui/icons-material/Map';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PhotoIcon from '@mui/icons-material/Photo';
import SatelliteAltIcon from '@mui/icons-material/SatelliteAlt';
import TerrainIcon from '@mui/icons-material/Terrain';
import {
  Button,
  Divider,
  Menu,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { Stack } from '@mui/material';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from 'react-oidc-context';

import { usePreferences } from '@/context/usePreferences';
import appConfig from '@/services/appConfig';
import {
  type BaseLayerType,
  isTopoIgnAvailable,
  useMapLayers,
} from '@/utils/useMapLayers';

import { AlertVolumeToggle } from './AlertVolumeToggle';

interface PreferencesMenuProps {
  anchorEl: null | HTMLElement;
  onClose: () => void;
}

export const PreferencesMenu: React.FC<PreferencesMenuProps> = ({
  anchorEl,
  onClose,
}) => {
  const { t } = useTranslation();
  const { preferences, updatePreferences } = usePreferences();
  const { updateBaseLayer } = useMapLayers();
  const auth = useAuth();

  const handleAudioAlertsToggle = () => {
    updatePreferences({
      audio: { alertsEnabled: !preferences.audio.alertsEnabled },
    });
  };

  const handleMapBaseLayerChange = (
    _: React.MouseEvent<HTMLElement>,
    value: BaseLayerType | null
  ) => {
    if (value !== null) {
      updateBaseLayer(value);
    }
  };

  const { i18n } = useTranslation();
  const userGuideUrl = useMemo(() => {
    const urls = appConfig.getConfig().USER_GUIDE_URLS;
    return urls[i18n.language] || urls.en;
  }, [i18n.language]);

  return (
    <>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={onClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <Stack spacing={2} sx={{ p: 2 }}>
          <Stack spacing={1}>
            <Typography>{t('preferences.mapBaseLayer')}</Typography>
            <ToggleButtonGroup
              value={preferences.map.baseLayer}
              exclusive
              onChange={handleMapBaseLayerChange}
            >
              <ToggleButton value="osm">
                <MapIcon fontSize="small" sx={{ mr: 0.5 }} />
                {t('preferences.mapOsm')}
              </ToggleButton>
              <ToggleButton value="ign">
                <TerrainIcon fontSize="small" sx={{ mr: 0.5 }} />
                {t('preferences.mapIgn')}
              </ToggleButton>
              {isTopoIgnAvailable() && (
                <ToggleButton value="topo_ign">
                  <TerrainIcon fontSize="small" sx={{ mr: 0.5 }} />
                  {t('preferences.mapTopoIgn')}
                </ToggleButton>
              )}
              <ToggleButton value="ortho_ign">
                <PhotoIcon fontSize="small" sx={{ mr: 0.5 }} />
                {t('preferences.mapOrthoIgn')}
              </ToggleButton>
              <ToggleButton value="satellite">
                <SatelliteAltIcon fontSize="small" sx={{ mr: 0.5 }} />
                {t('preferences.mapSatellite')}
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>
          <Divider />
          <Stack spacing={1}>
            <Typography>{t('preferences.enableAudioAlerts')}</Typography>
            <AlertVolumeToggle
              isActive={preferences.audio.alertsEnabled}
              onToggle={handleAudioAlertsToggle}
            />
          </Stack>

          <Divider />

          <Stack>
            <Button
              href={userGuideUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="outlined"
              startIcon={<MenuBookIcon />}
              endIcon={<OpenInNewIcon />}
              fullWidth
            >
              {t('preferences.userGuide')}
            </Button>
          </Stack>

          {
            <>
              <Divider />
              <Button
                onClick={() => void auth.signoutRedirect()}
                variant="contained"
                color="error"
                startIcon={<LogoutIcon />}
                fullWidth
              >
                {t('login.logout')}
              </Button>
            </>
          }
        </Stack>
      </Menu>
    </>
  );
};
