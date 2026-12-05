import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import catalog from '@/locales/en/catalog.json';
import common from '@/locales/en/common.json';

void i18n.use(initReactI18next).init({
  resources: { en: { catalog, common } },
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  interpolation: {
    escapeValue: false,
  },
});
