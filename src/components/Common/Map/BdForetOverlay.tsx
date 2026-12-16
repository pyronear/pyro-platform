import { TileLayer } from 'react-leaflet';

import { BD_FORET_LAYER_CONFIG, useMapLayers } from '@/utils/useMapLayers';

interface BdForetOverlayProps {
  visible: boolean;
}

export const BdForetOverlay = ({ visible }: BdForetOverlayProps) => {
  const { baseTileConfig } = useMapLayers();

  if (!visible) return null;

  return (
    // Leaflet lets the map zoom up to the deepest maxZoom of all its layers: an
    // overlay must follow the base layer, or the map can be zoomed past the base
    // layer's last zoom level, where it goes blank. maxZoom is only read when
    // the layer is created, hence the key.
    <TileLayer
      key={baseTileConfig.maxZoom}
      url={BD_FORET_LAYER_CONFIG.url}
      attribution={BD_FORET_LAYER_CONFIG.attribution}
      opacity={0.6}
      zIndex={2}
      maxZoom={baseTileConfig.maxZoom}
      minNativeZoom={BD_FORET_LAYER_CONFIG.minNativeZoom}
      maxNativeZoom={BD_FORET_LAYER_CONFIG.maxNativeZoom}
      bounds={BD_FORET_LAYER_CONFIG.bounds}
    />
  );
};
