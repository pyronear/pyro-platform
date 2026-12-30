import { fireEvent, render, screen } from '@testing-library/react';
import L from 'leaflet';

import { PreferencesProvider } from '@/context/PreferencesProvider';

import { TemplateMap } from './TemplateMap';

const bounds = L.latLngBounds([44, 4], [45, 5]);

const renderMap = (showLayerControl: boolean) =>
  render(
    <PreferencesProvider>
      <TemplateMap bounds={bounds} showLayerControl={showLayerControl}>
        {null}
      </TemplateMap>
    </PreferencesProvider>
  );

const getMapContainer = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.leaflet-container');

describe('TemplateMap', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should render the layer control outside the Leaflet container', () => {
    const { container } = renderMap(true);

    const button = screen.getByRole('button', { name: 'Map Layers' });

    expect(getMapContainer(container)).not.toContainElement(button);
  });

  it('should show an overlay on the map when it is toggled in the control', () => {
    const { container } = renderMap(true);
    expect(getMapContainer(container)).not.toHaveTextContent('DFCI');

    fireEvent.click(screen.getByRole('button', { name: 'Map Layers' }));
    fireEvent.click(screen.getByRole('checkbox', { name: /DFCI/ }));

    // The overlay's attribution is displayed by Leaflet once it is on the map
    expect(getMapContainer(container)).toHaveTextContent('DFCI');
  });

  it('should not render the layer control by default', () => {
    renderMap(false);

    expect(screen.queryByRole('button', { name: 'Map Layers' })).toBeNull();
  });
});
