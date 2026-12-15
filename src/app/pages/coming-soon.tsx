import { Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { EmptyState } from '@/components/custom/empty-state';
import { Button } from '@/components/ui/button';

export interface ComingSoonPageProps {
  title: string;
  description?: string;
  backTo?: string;
  backLabel?: string;
}

export function ComingSoonPage({
  title,
  description = 'این بخش در حال ساخت است و به‌زودی در دسترس قرار می‌گیرد.',
  backTo = '/home/groups',
  backLabel = 'بازگشت',
}: ComingSoonPageProps) {
  return (
    <div className="flex h-full min-h-64 items-center justify-center p-4">
      <EmptyState
        title={title}
        description={description}
        icon={<Sparkles />}
        className="w-full max-w-md bg-card"
        action={
          <Button asChild variant="outline" size="md" radius="lg">
            <Link to={backTo}>{backLabel}</Link>
          </Button>
        }
      />
    </div>
  );
}
