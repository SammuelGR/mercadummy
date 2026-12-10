import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import cart from '@/locales/en/cart.json';
import catalog from '@/locales/en/catalog.json';
import common from '@/locales/en/common.json';
import login from '@/locales/en/login.json';
import product from '@/locales/en/product.json';
import register from '@/locales/en/register.json';

export const defaultNS = 'common';

export const resources = {
  en: { cart, catalog, common, login, product, register },
} as const;

void i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  defaultNS,
  interpolation: {
    escapeValue: false,
  },
});
