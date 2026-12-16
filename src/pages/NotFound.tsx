import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { buttonClasses } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { PageTransition } from '../components/Page';

export function NotFoundPage() {
  return (
    <PageTransition className="container-page py-20">
      <div className="card">
        <EmptyState
          Icon={Compass}
          title="Page not found"
          description="The page you’re looking for doesn’t exist or has moved."
          action={
            <Link to="/" className={buttonClasses('primary', 'md')}>
              Back to home
            </Link>
          }
        />
      </div>
    </PageTransition>
  );
}
