import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import catalog from '@/locales/en/catalog.json';
import common from '@/locales/en/common.json';
import login from '@/locales/en/login.json';
import product from '@/locales/en/product.json';
import register from '@/locales/en/register.json';

void i18n.use(initReactI18next).init({
  resources: { en: { catalog, common, login, product, register } },
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  interpolation: {
    escapeValue: false,
  },
});
