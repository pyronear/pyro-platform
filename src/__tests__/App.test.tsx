import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { UserManager } from 'oidc-client-ts';

import { apiInstance } from '@/services/axios';
import { seedOidcSession } from '@/test/oidcSession';
import { getAuthToken } from '@/utils/authToken';

import App from '../App';

// A real redirect leaves the page, so its promise never settles
const pendingRedirect = () => new Promise<void>(() => undefined);

describe('App', () => {
  afterEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('redirects to Keycloak when there is no session', async () => {
    const signinRedirect = vi
      .spyOn(UserManager.prototype, 'signinRedirect')
      .mockImplementation(pendingRedirect);

    render(<App />);

    await waitFor(() => expect(signinRedirect).toHaveBeenCalledOnce());
    expect(screen.getByText('Redirection in progress')).toBeInTheDocument();
  });

  it('leaves for the Keycloak logout without starting a login', async () => {
    seedOidcSession();
    vi.spyOn(apiInstance, 'get').mockImplementation(pendingRedirect);
    const signinRedirect = vi
      .spyOn(UserManager.prototype, 'signinRedirect')
      .mockImplementation(pendingRedirect);
    let postLogoutUri: string | undefined;
    vi.spyOn(UserManager.prototype, 'signoutRedirect').mockImplementation(
      async function (this: UserManager) {
        postLogoutUri = this.settings.post_logout_redirect_uri;
        // Like the real one: the session is dropped before the page is left
        await this.removeUser();
        await pendingRedirect();
      }
    );

    render(<App />);
    const preferencesIcon = await screen.findByTestId('ManageAccountsIcon');
    expect(apiInstance.defaults.headers.common.Authorization).toBeDefined();
    fireEvent.click(preferencesIcon);
    fireEvent.click(await screen.findByRole('button', { name: 'Logout' }));

    expect(
      await screen.findByText('Redirection in progress')
    ).toBeInTheDocument();
    expect(postLogoutUri).toBe('https://example.com/');
    expect(apiInstance.defaults.headers.common.Authorization).toBeUndefined();
    expect(getAuthToken()).toBeNull();
    expect(signinRedirect).not.toHaveBeenCalled();
  });
});
