import Button from './Button';
import './Pagination.scss';

export default function Pagination({
  currentPage,
  totalPages,
  onPrevious,
  onNext,
}) {
  return (
    <div className="pagination">
      <Button
        type="button"
        onClick={onPrevious}
        disabled={currentPage === 1}
      >
        Previous
      </Button>
      <span>
        {currentPage} of {totalPages}
      </span>
      <Button
        type="button"
        onClick={onNext}
        disabled={currentPage === totalPages}
      >
        Next
      </Button>
    </div>
  );
}