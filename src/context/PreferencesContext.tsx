import { createContext } from 'react';

import type { BaseLayerType, MapOverlays } from '@/services/preferences';

export interface UserPreferences {
  language: string;
  map: {
    baseLayer: BaseLayerType;
    overlays: MapOverlays;
  };
  audio: {
    alertsEnabled: boolean;
  };
}

type DeepPartial<T> = T extends object
  ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T;

export type PreferencesUpdate = DeepPartial<UserPreferences>;

interface PreferencesContextType {
  preferences: UserPreferences;
  updatePreferences: (partial: PreferencesUpdate) => void;
  resetPreferences: () => void;
}

export const PreferencesContext = createContext<
  PreferencesContextType | undefined
>(undefined);
