import { Outlet } from '@tanstack/react-router';

import Header from '@/components/Header';

export default function RootLayout() {
  return (
    <>
      <Header />

      <Outlet />
    </>
  );
}
