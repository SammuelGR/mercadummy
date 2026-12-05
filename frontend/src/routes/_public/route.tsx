import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

import { sessionQueryOptions } from '@/hooks/useSession';

export const Route = createFileRoute('/_public')({
  beforeLoad: async ({ context }) => {
    let user = null;

    try {
      user = await context.queryClient.ensureQueryData(sessionQueryOptions);
    } catch {
      return;
    }

    if (user) {
      throw redirect({ to: '/' });
    }
  },
  component: Outlet,
});
