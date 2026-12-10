import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import cart from '@/locales/en/cart.json';
import catalog from '@/locales/en/catalog.json';
import checkout from '@/locales/en/checkout.json';
import common from '@/locales/en/common.json';
import login from '@/locales/en/login.json';
import orders from '@/locales/en/orders.json';
import product from '@/locales/en/product.json';
import register from '@/locales/en/register.json';

export const defaultNS = 'common';

export const resources = {
  en: { cart, catalog, checkout, common, login, orders, product, register },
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
