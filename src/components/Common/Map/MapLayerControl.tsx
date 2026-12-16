import CloseIcon from '@mui/icons-material/Close';
import LayersIcon from '@mui/icons-material/Layers';
import MapIcon from '@mui/icons-material/Map';
import SatelliteAltIcon from '@mui/icons-material/SatelliteAlt';
import TerrainIcon from '@mui/icons-material/Terrain';
import {
  Box,
  Checkbox,
  Divider,
  FormControlLabel,
  IconButton,
  Paper,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import L from 'leaflet';
import { useEffect, useRef, useState } from 'react';

import {
  type BaseLayerType,
  isTopoIgnAvailable,
  useMapLayers,
} from '@/utils/useMapLayers';
import { useTranslationPrefix } from '@/utils/useTranslationPrefix';

import { DfciGridOverlay } from './DfciGridOverlay';
import { OnfForestOverlay } from './OnfForestOverlay';

interface LayerButtonProps {
  icon: React.ReactNode;
  label: string;
}

const LayerButton = ({ icon, label }: LayerButtonProps) => (
  <Stack
    direction="row"
    spacing={1}
    alignItems="center"
    width="100%"
    justifyContent="flex-start"
  >
    {icon}
    <Typography variant="body2">{label}</Typography>
  </Stack>
);

export type LayerControlButtonSize = 'small' | 'medium';

interface MapLayerControlProps {
  showDfciToggle?: boolean;
  buttonSize?: LayerControlButtonSize;
}

export const MapLayerControl = ({
  showDfciToggle = true,
  buttonSize = 'small',
}: MapLayerControlProps) => {
  const { t } = useTranslationPrefix('map');
  const { t: tPrefs } = useTranslationPrefix('preferences');
  const { baseLayer, updateBaseLayer, overlays, updateOverlay } =
    useMapLayers();
  const [expanded, setExpanded] = useState(false);
  const topoIgnAvailable = isTopoIgnAvailable();
  const controlRef = useRef<HTMLDivElement>(null);

  // The control is rendered inside the Leaflet container: without this, a wheel
  // over the panel zooms the map and a drag on it pans the map (which also
  // prevents scrolling the panel on touch screens).
  useEffect(() => {
    if (!controlRef.current) return;
    L.DomEvent.disableClickPropagation(controlRef.current);
    L.DomEvent.disableScrollPropagation(controlRef.current);
  }, []);

  const handleBaseLayerChange = (
    _: React.MouseEvent<HTMLElement>,
    value: BaseLayerType | null
  ) => {
    if (value !== null) {
      updateBaseLayer(value);
    }
  };

  return (
    <>
      <DfciGridOverlay visible={overlays.dfci} />
      <OnfForestOverlay visible={overlays.onfForest} />

      <Box
        ref={controlRef}
        sx={{
          position: 'absolute',
          top: 10,
          right: 50,
          zIndex: 1000,
          // The Leaflet container clips overflow: keep the panel inside the
          // map and let it scroll on small maps (e.g. the alert mini-map).
          maxHeight: 'calc(100% - 20px)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {!expanded ? (
          <IconButton
            onClick={() => setExpanded(true)}
            aria-label={t('layerControl')}
            sx={{
              // small: same size as the fullscreen button next to it
              p: buttonSize === 'small' ? 0.5 : 1,
              color: 'black',
              backgroundColor: 'white',
              borderRadius: 1,
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
              '&:hover': {
                backgroundColor: 'white',
              },
            }}
          >
            <LayersIcon />
          </IconButton>
        ) : (
          <Paper
            elevation={3}
            sx={{
              p: 2,
              minWidth: 220,
              minHeight: 0,
              overflowY: 'auto',
              backgroundColor: 'white',
            }}
          >
            <Stack spacing={2}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography variant="h4">{t('layerControl')}</Typography>
                <IconButton size="small" onClick={() => setExpanded(false)}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Stack>

              <Stack spacing={1}>
                <Typography variant="caption" color="text.secondary">
                  {t('baseLayer')}
                </Typography>
                <ToggleButtonGroup
                  value={baseLayer}
                  exclusive
                  onChange={handleBaseLayerChange}
                  orientation="vertical"
                  fullWidth
                  size="small"
                >
                  <ToggleButton value="osm">
                    <LayerButton
                      icon={<MapIcon fontSize="small" />}
                      label={tPrefs('mapOsm')}
                    />
                  </ToggleButton>
                  <ToggleButton value="ign">
                    <LayerButton
                      icon={<TerrainIcon fontSize="small" />}
                      label={tPrefs('mapIgn')}
                    />
                  </ToggleButton>
                  {topoIgnAvailable && (
                    <ToggleButton value="topo_ign">
                      <LayerButton
                        icon={<TerrainIcon fontSize="small" />}
                        label={tPrefs('mapTopoIgn')}
                      />
                    </ToggleButton>
                  )}
                  <ToggleButton value="satellite">
                    <LayerButton
                      icon={<SatelliteAltIcon fontSize="small" />}
                      label={tPrefs('mapSatellite')}
                    />
                  </ToggleButton>
                </ToggleButtonGroup>
              </Stack>

              {showDfciToggle && (
                <>
                  <Divider />
                  <Stack spacing={1} useFlexGap>
                    <Typography variant="caption" color="text.secondary">
                      {t('overlays')}
                    </Typography>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={overlays.dfci}
                          onChange={(e) =>
                            updateOverlay('dfci', e.target.checked)
                          }
                          size="small"
                        />
                      }
                      label={
                        <Typography sx={{ m: 0 }} variant="body2">
                          {t('dfciGrid')}
                        </Typography>
                      }
                    />
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={overlays.onfForest}
                          onChange={(e) =>
                            updateOverlay('onfForest', e.target.checked)
                          }
                          size="small"
                        />
                      }
                      label={
                        <Typography sx={{ m: 0 }} variant="body2">
                          {t('onfForest')}
                        </Typography>
                      }
                    />
                  </Stack>
                </>
              )}
            </Stack>
          </Paper>
        )}
      </Box>
    </>
  );
};
