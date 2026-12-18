import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from 'react-router';
import { AppProviders } from '@/app/providers';
import { routes } from '@/app/routes';
import { ErrorBoundary } from '@/components/error-boundary';

const handler = createStaticHandler(routes);

export async function render(pathname: string): Promise<string> {
  const url = new URL(pathname, 'https://dorato.fpna.ir');
  const context = await handler.query(new Request(url));

  if (context instanceof Response) {
    throw new Error(
      `Unexpected redirect response (${context.status}) while prerendering ${pathname}`,
    );
  }

  const router = createStaticRouter(handler.dataRoutes, context);

  return renderToString(
    <StrictMode>
      <ErrorBoundary>
        <AppProviders>
          <StaticRouterProvider router={router} context={context} />
        </AppProviders>
      </ErrorBoundary>
    </StrictMode>,
  );
}
