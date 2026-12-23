import { Box, Divider, Drawer, List, ListItem, Stack } from '@mui/material';

import logo from '@/assets/logo.svg';
import { useAuth } from '@/context/useAuth';

import { useTranslationPrefix } from '../../utils/useTranslationPrefix';
import { LogoutButton } from '../Login/LogoutButton';
import { NavigationLink } from './NavigationLink';
import LanguageSwitcher from './Preferences/LanguageSwitcher';

interface MobileTopbarDrawerProps {
  unlabelledAlertsCount: number;
  isOpen: boolean;
  handleClose: () => void;
}

export const MobileTopbarDrawer = ({
  unlabelledAlertsCount,
  isOpen,
  handleClose,
}: MobileTopbarDrawerProps) => {
  const { t } = useTranslationPrefix('pages');
  const { profil } = useAuth();
  const alertsBadgeLabel =
    unlabelledAlertsCount > 0
      ? t('unlabeledAlertsBadge', { count: unlabelledAlertsCount })
      : undefined;

  return (
    <Drawer open={isOpen} onClose={handleClose} onClick={handleClose}>
      <Stack
        justifyContent="space-between"
        style={{
          height: '100%',
        }}
      >
        <Box>
          <img height="30px" src={logo} alt="Logo" style={{ margin: '12px' }} />
          <Divider sx={{ margin: 0 }} />
          <List>
            <ListItem>
              <NavigationLink
                path="/alerts"
                label={t('alerts')}
                badgeContent={unlabelledAlertsCount}
                badgeLabel={alertsBadgeLabel}
              />
            </ListItem>
            <ListItem>
              <NavigationLink path="/dashboard" label={t('dashboard')} />
            </ListItem>
            <ListItem>
              <NavigationLink path="/history" label={t('history')} />
            </ListItem>
            {profil === 'admin' && (
              <>
                <ListItem>
                  <NavigationLink
                    path="/camera-management"
                    label={t('cameraManagement')}
                  />
                </ListItem>
                <ListItem>
                  <NavigationLink path="/telegram" label="Telegram" />
                </ListItem>
              </>
            )}
          </List>
        </Box>
        <Stack p={2} spacing={4}>
          <LanguageSwitcher />

          <LogoutButton />
        </Stack>
      </Stack>
    </Drawer>
  );
};
