import {
  FormControl,
  MenuItem,
  Select,
  type SelectChangeEvent,
  Stack,
} from '@mui/material';
import React from 'react';

import de from '@/assets/languages/de.svg';
import es from '@/assets/languages/es.svg';
import fr from '@/assets/languages/fr.svg';
import gb from '@/assets/languages/gb.svg';
import it from '@/assets/languages/it.svg';
import { usePreferences } from '@/context/usePreferences';
import {
  SUPPORTED_LOCALES,
  type SupportedLocale,
} from '@/services/preferences';

const LANGUAGE_OPTIONS = {
  en: { label: 'ENGLISH', icon: gb },
  fr: { label: 'FRANÇAIS', icon: fr },
  es: { label: 'ESPAÑOL', icon: es },
  de: { label: 'DEUTSCH', icon: de },
  it: { label: 'ITALIANO', icon: it },
} satisfies Record<SupportedLocale, { label: string; icon: string }>;

const LanguageSwitcher: React.FC = () => {
  const { preferences, updatePreferences } = usePreferences();

  const handleChange = (event: SelectChangeEvent) => {
    updatePreferences({ language: event.target.value });
  };

  return (
    <FormControl size="small" variant="outlined" sx={{ minWidth: 150 }}>
      <Select
        labelId="language-select-label"
        value={preferences.language}
        variant="outlined"
        onChange={handleChange}
        sx={(theme) => ({
          ...theme.typography.button,
          height: '30px',
        })}
      >
        {SUPPORTED_LOCALES.map((locale) => (
          <MenuItem key={locale} value={locale}>
            <StackLanguage {...LANGUAGE_OPTIONS[locale]} />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

const StackLanguage = (props: { icon: string; label: string }) => {
  const { icon, label } = props;
  return (
    <Stack alignItems="center" direction="row" gap={1}>
      <img src={icon} height="15px" /> {label}
    </Stack>
  );
};

export default LanguageSwitcher;
