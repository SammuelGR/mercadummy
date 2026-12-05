import { Outlet } from '@tanstack/react-router';

import { Header } from '@/components';

export default function RootLayout() {
  return (
    <>
      <Header />

      <div
        className="relative flex min-h-[calc(100dvh-4rem)] flex-col overflow-x-clip bg-radial-[at_50%_0%]
          from-selected/35 via-background to-background"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 size-80 rounded-full bg-radial from-accent/15
            via-selected/25 to-transparent blur-3xl sm:size-112"
        />

        <Outlet />
      </div>
    </>
  );
}
