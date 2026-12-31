window.AppConfig = {
  API_URL: '',
  API_TIMEOUT_MS: 2000,
  CAMERA_CONTROL_TIMEOUT_MS: 30000,
  LIVE_STREAMING_MEDIA_URL: '',

  LIVE_STREAMING_TIMEOUT_SECONDS: 30,
  CAMERAS_INACTIVITY_THRESHOLD_MINUTES: 30,
  CAMERAS_LIST_REFRESH_INTERVAL_MINUTES: 2,
  ALERTS_LIST_REFRESH_INTERVAL_SECONDS: 30,
  MOVING_AZIMUTH_REFETCH_INTERVAL_SECONDS: 2,
  STABLE_AZIMUTH_REFETCH_INTERVAL_SECONDS: 30,
  ALERTS_PLAYER_INTERVAL_MILLISECONDS: 500,
  ALERTS_PLAYER_BUFFER_SIZE: 20,
  ALERTS_PLAYER_CONFIDENCE_THRESHOLD: 0.15,
  ALERTS_SOUND_FILE: 'notification-alert.mp3',
  ALERTS_CAMERA_RANGE_KM: 30,
  USER_GUIDE_URLS: {
    fr: 'https://pyronear.notion.site/Guide-d-utilisation-plateforme-Pyronear-376425b63668818ebd17da60b20cc770',
    en: 'https://pyronear.notion.site/Pyronear-Platform-User-Guide-389425b6366881da906ee38e93524db2',
    de: 'https://pyronear.notion.site/Pyronear-Plattform-Benutzerhandbuch-389425b63668816abf44e8679fb9dd35',
    es: 'https://pyronear.notion.site/Gu-a-de-uso-de-la-plataforma-Pyronear-389425b6366881e69fd6f6f1a414814d',
  },
  HISTORY_NB_ALERTS_PER_PAGE: 15,

  // IGN Géoplateforme key (https://data.geopf.fr/private/wmts).
  // If empty, the IGN Topo base layer is hidden.
  // The key is referrer-restricted: every origin serving the app (localhost, preprod,
  // prod) must be allow-listed in the IGN client space, or tiles come back 401.
  IGN_API_KEY: '',

  // Feature flags
  FEATURE_DISPLAY_OTHER_BBOXES: false,

  KEYCLOAK_URL: 'http://localhost:9310/realms/pyronear',
  KEYCLOAK_CLIENT_ID: 'new-pyro-platform',
  KEYCLOAK_REDIRECT_URI: 'http://localhost:5173/',
};
