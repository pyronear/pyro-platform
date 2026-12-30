import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';

import { useTranslationPrefix } from '@/utils/useTranslationPrefix';

interface MaskSuggestionDialogProps {
  open: boolean;
  onAddMask: () => void;
  onLater: () => void;
}

export const MaskSuggestionDialog = ({
  open,
  onAddMask,
  onLater,
}: MaskSuggestionDialogProps) => {
  const { t } = useTranslationPrefix('alerts.maskSuggestion');

  return (
    <Dialog open={open} onClose={onLater} maxWidth="xs">
      <DialogTitle>{t('title')}</DialogTitle>
      <DialogContent dividers>
        <Typography>{t('message')}</Typography>
      </DialogContent>
      <DialogActions>
        <Button autoFocus onClick={onLater}>
          {t('laterButton')}
        </Button>
        <Button onClick={onAddMask} variant="contained">
          {t('addMaskButton')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
