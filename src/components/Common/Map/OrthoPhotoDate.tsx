import { DateTime } from 'luxon';
import { useEffect, useState } from 'react';
import { useMap, useMapEvents } from 'react-leaflet';

import { useTranslationPrefix } from '@/utils/useTranslationPrefix';

// Footprints of the BD ORTHO mosaic, each with its flight date (public, CORS open).
const WFS_URL =
  'https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=ORTHOIMAGERY.ORTHOPHOTOS.GRAPHE-MOSAIQUAGE:graphe_bdortho&OUTPUTFORMAT=application/json&PROPERTYNAME=date_vol&COUNT=1';

interface WfsResponse {
  features: ({ properties: { date_vol: string | null } } | undefined)[];
}

/** Adds the flight date of the orthophoto under the map centre to the attribution. */
export const OrthoPhotoDate = () => {
  const { t, i18n } = useTranslationPrefix('map');
  const map = useMap();
  const [center, setCenter] = useState(() => map.getCenter());
  const [date, setDate] = useState<string | null>(null);

  useMapEvents({ moveend: () => setCenter(map.getCenter()) });

  useEffect(() => {
    const controller = new AbortController();
    // WFS 2.0 in EPSG:4326: latitude first.
    const filter = `INTERSECTS(geom,POINT(${center.lat} ${center.lng}))`;
    fetch(`${WFS_URL}&CQL_FILTER=${encodeURIComponent(filter)}`, {
      signal: controller.signal,
    })
      .then((response) => response.json() as Promise<WfsResponse>)
      // Dates come as `2026-04-18Z`.
      .then((body) =>
        setDate(body.features[0]?.properties.date_vol?.slice(0, 10) ?? null)
      )
      .catch(() => {
        if (!controller.signal.aborted) setDate(null);
      });
    return () => controller.abort();
  }, [center]);

  useEffect(() => {
    if (!date) return;
    const formattedDate = DateTime.fromISO(date)
      .setLocale(i18n.language)
      .toLocaleString({ month: 'long', year: 'numeric' });
    const text = t('orthoPhotoDate', { date: formattedDate });
    map.attributionControl.addAttribution(text);
    return () => {
      map.attributionControl.removeAttribution(text);
    };
  }, [map, date, t, i18n.language]);

  return null;
};
