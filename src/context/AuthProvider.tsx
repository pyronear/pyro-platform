import { useQueryClient } from '@tanstack/react-query';
import type { User } from 'oidc-client-ts';
import React, { type PropsWithChildren, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AuthProvider as AuthProviderOidc,
  type AuthProviderProps,
  useAuth,
} from 'react-oidc-context';

import appConfig from '@/services/appConfig';
import { extractRoles, extractUsername, type Profil } from '@/utils/token';

import { resetTokenOnAxios, setTokenOnAxios } from '../services/axios';
import { clearAuthToken, setAuthToken } from '../utils/authToken';
import { AuthContext, type AuthContextType } from './AuthContext';

const oidcConfig = (locale: string): AuthProviderProps => {
  return {
    authority: appConfig.getConfig().KEYCLOAK_URL,
    client_id: appConfig.getConfig().KEYCLOAK_CLIENT_ID,
    redirect_uri: appConfig.getConfig().KEYCLOAK_REDIRECT_URI,
    post_logout_redirect_uri: appConfig.getConfig().KEYCLOAK_REDIRECT_URI,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onSigninCallback: (_user: User | undefined): void => {
      // Delete unwanted params in url (prevents dysfunction in react router)
      window.history.replaceState({}, document.title, window.location.pathname);
    },
    extraQueryParams: { ui_locales: locale },
  };
};

const CustomAuthProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const auth = useAuth();
  /*
   * Every cached response is scoped to the organization of the account that
   * fetched it, so it must not outlive that account's session: observers held
   * outside the protected routes keep their queries alive past logout, and
   * would otherwise serve the previous user's alerts to the next one.
   */
  const queryClient = useQueryClient();
  const isLoggedIn = useMemo(() => {
    return auth.isAuthenticated;
  }, [auth.isAuthenticated]);

  const props: AuthContextType = useMemo(
    () => ({
      isLoggedIn: isLoggedIn,
      username: extractUsername(auth.user),
      hasProfil: (profil: Profil) => extractRoles(auth.user).includes(profil),
    }),
    [auth.user, isLoggedIn]
  );

  useEffect(() => {
    // the `return` is important - addAccessTokenExpiring() returns a cleanup function
    return auth.events.addAccessTokenExpired(() => {
      console.info('Token expired, logout');
      void auth.signinSilent();
    });
  }, [auth]);

  useEffect(() => {
    if (auth.isAuthenticated && auth.user?.access_token) {
      const token = auth.user.access_token;
      setTokenOnAxios(token);
      setAuthToken(token);
    } else {
      queryClient.clear();
      resetTokenOnAxios();
      clearAuthToken();
    }
  }, [auth.isAuthenticated, auth.user, queryClient]);

  return <AuthContext value={props}>{children}</AuthContext>;
};

export const AuthProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const { i18n } = useTranslation();
  return (
    <AuthProviderOidc {...oidcConfig(i18n.language)}>
      <CustomAuthProvider>{children}</CustomAuthProvider>
    </AuthProviderOidc>
  );
};
