import { ErrorPage } from '@/components/custom/error-page';

export function Component() {
  return <ErrorPage variant="404" clientNavigation />;
}

export function FullScreenNotFound() {
  return <ErrorPage variant="404" clientNavigation fullScreen />;
}
