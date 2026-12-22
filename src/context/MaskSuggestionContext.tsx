import { createContext } from 'react';

import type { SequenceWithCameraInfoType } from '@/utils/alerts';

interface MaskSuggestionContextType {
  /**
   * Offer to add an occlusion mask for a sequence that was just acknowledged
   * as a non-relevant smoke. Does nothing if the feature flag is off or if
   * the sequence has no camera pose.
   */
  suggestMask: (sequence: SequenceWithCameraInfoType) => void;
}

export const MaskSuggestionContext = createContext<
  MaskSuggestionContextType | undefined
>(undefined);
