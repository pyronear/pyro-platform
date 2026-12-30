import { use } from 'react';

import { MaskSuggestionContext } from './MaskSuggestionContext';

export const useMaskSuggestion = () => {
  const context = use(MaskSuggestionContext);
  if (!context) {
    throw new Error(
      'useMaskSuggestion must be used within MaskSuggestionProvider'
    );
  }
  return context;
};
