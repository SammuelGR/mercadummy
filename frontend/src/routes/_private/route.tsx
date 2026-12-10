import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

import { sessionQueryOptions } from '@/hooks/useSession';

export const Route = createFileRoute('/_private')({
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.query(sessionQueryOptions);

    if (!user) {
      throw redirect({ to: '/login' });
    }
  },
  component: Outlet,
});
