import React, { useCallback, useMemo, useState } from 'react';

import { MaskSuggestionDialog } from '@/components/Alerts/MaskSuggestion/MaskSuggestionDialog';
import { OcclusionMaskModal } from '@/components/Alerts/OcclusionMaskModal/OcclusionMaskModal';
import appConfig from '@/services/appConfig';
import type { SequenceWithCameraInfoType } from '@/utils/alerts';

import { MaskSuggestionContext } from './MaskSuggestionContext';

type Step = 'suggestion' | 'maskEditor';

// The suggestion lives here, above the alert views: in live mode, an
// acknowledged alert leaves the list right away and its components unmount,
// so a dialog kept in them would disappear with the alert.
export const MaskSuggestionProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  // The sequence is kept after closing so the dialogs can play their exit transition
  const [sequence, setSequence] = useState<SequenceWithCameraInfoType | null>(
    null
  );
  const [step, setStep] = useState<Step | null>(null);

  const suggestMask = useCallback((newSequence: SequenceWithCameraInfoType) => {
    if (!appConfig.getConfig().FEATURE_SUGGEST_MASK_AFTER_ACK) return;
    if (!newSequence.poseId) return;
    setSequence(newSequence);
    setStep('suggestion');
  }, []);

  const close = useCallback(() => setStep(null), []);

  const contextValue = useMemo(() => ({ suggestMask }), [suggestMask]);

  return (
    <MaskSuggestionContext value={contextValue}>
      {children}
      {sequence && (
        <>
          <MaskSuggestionDialog
            open={step === 'suggestion'}
            onAddMask={() => setStep('maskEditor')}
            onLater={close}
          />
          <OcclusionMaskModal
            open={step === 'maskEditor'}
            onClose={close}
            sequence={sequence}
          />
        </>
      )}
    </MaskSuggestionContext>
  );
};
