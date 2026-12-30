import {
  fireEvent,
  render,
  screen,
  waitFor,
  waitForElementToBeRemoved,
} from '@testing-library/react';

import { labelBySequenceId } from '@/services/alerts';
import appConfig from '@/services/appConfig';
import type {
  LabelWildfireValues,
  SequenceWithCameraInfoType,
} from '@/utils/alerts';

import TestProviders from '../../../test/TestProviders';
import { SequenceLabelContainer } from './SequenceLabelContainer';

vi.mock('@/services/alerts', () => ({
  labelBySequenceId: vi.fn(),
}));

// The mask editor is covered elsewhere: here we only check that the suggestion opens it
vi.mock('@/components/Alerts/OcclusionMaskModal/OcclusionMaskModal', () => ({
  OcclusionMaskModal: ({
    open,
    sequence,
  }: {
    open: boolean;
    sequence: SequenceWithCameraInfoType;
  }) => (open ? <div>Mask editor for sequence {sequence.id}</div> : null),
}));

const baseConfig = appConfig.getConfig();
const setSuggestionFlag = (enabled: boolean) =>
  vi.spyOn(appConfig, 'getConfig').mockReturnValue({
    ...baseConfig,
    FEATURE_SUGGEST_MASK_AFTER_ACK: enabled,
  });

const createSequence = (
  overrides: Partial<SequenceWithCameraInfoType> = {}
): SequenceWithCameraInfoType => ({
  id: 7,
  poseId: 3,
  camera: null,
  startedAt: null,
  lastSeenAt: null,
  azimuth: 0,
  cameraAzimuth: null,
  coneAngle: 0,
  labelWildfire: null,
  detectionsCount: 10,
  ...overrides,
});

const radioNames: Record<NonNullable<LabelWildfireValues>, RegExp> = {
  wildfire_smoke: /fire outbreak/i,
  other_smoke: /smoke unrelated to a fire/i,
  other: /other false positive/i,
};

const labelSequence = async (
  label: NonNullable<LabelWildfireValues>,
  sequence = createSequence()
) => {
  render(
    <TestProviders>
      <SequenceLabelContainer
        sequence={sequence}
        isLiveMode={false}
        invalidateAndRefreshData={vi.fn()}
        nbSequencesToBeLabelled={1}
        renderCustomButton={(onClick) => (
          <button type="button" onClick={onClick}>
            Treat alert
          </button>
        )}
      />
    </TestProviders>
  );

  fireEvent.click(screen.getByRole('button', { name: 'Treat alert' }));
  fireEvent.click(screen.getByRole('radio', { name: radioNames[label] }));
  fireEvent.click(screen.getByRole('button', { name: 'Validate' }));

  await waitFor(() => {
    expect(labelBySequenceId).toHaveBeenCalledWith(sequence.id, label);
  });
};

describe('SequenceLabelContainer, mask suggestion (#328)', () => {
  beforeEach(() => {
    vi.mocked(labelBySequenceId).mockResolvedValue(true);
    setSuggestionFlag(true);
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it('suggests a mask after a "smoke unrelated to a fire" label, and opens the existing mask editor', async () => {
    await labelSequence('other_smoke');

    expect(await screen.findByText('Hide this area?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Add a mask' }));

    expect(
      await screen.findByText('Mask editor for sequence 7')
    ).toBeInTheDocument();
    await waitForElementToBeRemoved(() =>
      screen.queryByText('Hide this area?')
    );
  });

  it('closes the suggestion on "Later" without opening the mask editor', async () => {
    await labelSequence('other_smoke');
    expect(await screen.findByText('Hide this area?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Later' }));

    await waitForElementToBeRemoved(() =>
      screen.queryByText('Hide this area?')
    );
    expect(screen.queryByText(/mask editor/i)).not.toBeInTheDocument();
  });

  it.each(['wildfire_smoke', 'other'] as const)(
    'does not suggest a mask after a "%s" label',
    async (label) => {
      await labelSequence(label);

      expect(
        await screen.findByText('The alert was successfully labelled')
      ).toBeInTheDocument();
      expect(screen.queryByText('Hide this area?')).not.toBeInTheDocument();
    }
  );

  it('does not suggest a mask when the sequence has no camera pose', async () => {
    await labelSequence('other_smoke', createSequence({ poseId: null }));

    expect(
      await screen.findByText('The alert was successfully labelled')
    ).toBeInTheDocument();
    expect(screen.queryByText('Hide this area?')).not.toBeInTheDocument();
  });

  it('does not suggest a mask when the feature flag is off', async () => {
    setSuggestionFlag(false);
    await labelSequence('other_smoke');

    expect(
      await screen.findByText('The alert was successfully labelled')
    ).toBeInTheDocument();
    expect(screen.queryByText('Hide this area?')).not.toBeInTheDocument();
  });

  it('does not suggest a mask when the label could not be saved', async () => {
    vi.mocked(labelBySequenceId).mockRejectedValue(new Error('failure'));
    await labelSequence('other_smoke');

    expect(
      await screen.findByText('An error has occurred, please try again')
    ).toBeInTheDocument();
    expect(screen.queryByText('Hide this area?')).not.toBeInTheDocument();
  });
});
