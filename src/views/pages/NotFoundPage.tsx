import { Link } from 'react-router-dom';
import { EmptyState } from '../components/StatusMessage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <div className="section section--cream">
      <div className="container">
        <EmptyState title="Page not found" action={<Link to="/" className="btn btn--primary">Go home</Link>}>
          The page you're looking for doesn't exist.
        </EmptyState>
      </div>
    </div>
  );
}
