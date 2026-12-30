import { act, renderHook } from '@testing-library/react';

import { StateStreaming, useMediaMtx } from './useMediaMtx';

interface ReaderConf {
  onError: (err: string) => void;
  onTrack: (evt: RTCTrackEvent) => void;
  onFailLoading: () => void;
}

const readers: { conf: ReaderConf; close: () => void }[] = [];

vi.mock('./reader', () => ({
  MediaMTXWebRTCReader: class {
    conf: ReaderConf;
    start = vi.fn();
    close = vi.fn();
    constructor(conf: ReaderConf) {
      this.conf = conf;
      readers.push(this);
    }
  },
}));

const refVideo = { current: null };

const renderMediaMtx = (isStreamingTimeout = false) =>
  renderHook(
    (props: { isStreamingTimeout: boolean }) =>
      useMediaMtx({
        urlStreaming: 'http://media/site/whep',
        refVideo,
        id: 1,
        isStreamingTimeout: props.isStreamingTimeout,
      }),
    { initialProps: { isStreamingTimeout } }
  );

describe('useMediaMtx', () => {
  beforeEach(() => {
    readers.length = 0;
  });

  it('should stay failed when the reader reports an error after giving up', () => {
    const { result } = renderMediaMtx();
    act(() => {
      readers[0].conf.onFailLoading();
      readers[0].conf.onError('stream not found');
    });
    expect(result.current.state).toBe(StateStreaming.FAILED);
  });

  it('should keep the same reader when the streaming timeout changes', () => {
    const { result, rerender } = renderMediaMtx();
    act(() => {
      readers[0].conf.onTrack({ streams: [] } as unknown as RTCTrackEvent);
    });
    rerender({ isStreamingTimeout: true });

    expect(readers).toHaveLength(1);
    expect(readers[0].close).not.toHaveBeenCalled();
    expect(result.current.state).toBe(StateStreaming.IS_STREAMING);

    // The timeout is still taken into account for the next error
    act(() => {
      readers[0].conf.onError('peer connection closed');
    });
    expect(result.current.state).toBe(StateStreaming.FAILED);
  });
});
