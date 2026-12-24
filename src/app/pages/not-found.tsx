import { Compass } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { ErrorPage } from '@/components/custom/error-page';
import { Button } from '@/components/ui/button';

function NotFoundContent({ fullScreen = false }: { fullScreen?: boolean }) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      void navigate(-1);
      return;
    }
    void navigate('/');
  };

  return (
    <ErrorPage
      variant="404"
      fullScreen={fullScreen}
      onBack={handleBack}
      primaryAction={
        <Button
          asChild
          size="lg"
          radius="lg"
          startIcon={<Compass aria-hidden="true" />}
        >
          <Link to="/">بازگشت به خانه</Link>
        </Button>
      }
    />
  );
}

export function Component() {
  return <NotFoundContent />;
}

export function FullScreenNotFound() {
  return <NotFoundContent fullScreen />;
}
