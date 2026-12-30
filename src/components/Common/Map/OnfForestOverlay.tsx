import { WMSTileLayer } from 'react-leaflet';

import { ONF_FOREST_LAYER_CONFIG, useMapLayers } from '@/utils/useMapLayers';

interface OnfForestOverlayProps {
  visible: boolean;
}

export const OnfForestOverlay = ({ visible }: OnfForestOverlayProps) => {
  const { baseTileConfig } = useMapLayers();

  if (!visible) return null;

  return (
    // Follows the base layer's maxZoom so the map cannot be zoomed past it;
    // maxZoom is only read when the layer is created, hence the key.
    <WMSTileLayer
      key={baseTileConfig.maxZoom}
      url={ONF_FOREST_LAYER_CONFIG.url}
      layers={ONF_FOREST_LAYER_CONFIG.layers}
      attribution={ONF_FOREST_LAYER_CONFIG.attribution}
      format={ONF_FOREST_LAYER_CONFIG.format}
      transparent={ONF_FOREST_LAYER_CONFIG.transparent}
      version={ONF_FOREST_LAYER_CONFIG.version}
      opacity={0.6}
      zIndex={2}
      maxZoom={baseTileConfig.maxZoom}
      maxNativeZoom={18}
    />
  );
};
