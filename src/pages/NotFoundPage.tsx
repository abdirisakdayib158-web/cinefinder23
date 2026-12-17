import { EmptyState } from '@/components/states';

export function NotFoundPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-40">
      <EmptyState
        icon="film"
        title="Page not found"
        description="The page you're looking for doesn't exist or has moved."
        action={{ label: 'Back to Home', to: '/' }}
      />
    </main>
  );
}
