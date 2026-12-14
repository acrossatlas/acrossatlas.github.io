import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function JournalEntry({ journey }) {
  return <Link className="btn btn--secondary btn--lg btn--icon" to={`/trips/${journey.id}/journal`} aria-label="Travel zine" title="Travel zine">
    <BookOpen aria-hidden="true" />
  </Link>;
}
