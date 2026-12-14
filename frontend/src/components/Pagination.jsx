// Previous / page numbers / Next buttons for a paginated list.
// It shows at most 5 page numbers around the current page.

const MAX_VISIBLE_PAGES = 5;

export default function Pagination({ currentPage, lastPage, onPageChange }) {
  // Nothing to paginate
  if (lastPage <= 1) {
    return null;
  }

  // First visible number: try to keep the current page in the middle
  const firstPage = Math.max(1, Math.min(currentPage - 2, lastPage - MAX_VISIBLE_PAGES + 1));
  const lastVisiblePage = Math.min(lastPage, firstPage + MAX_VISIBLE_PAGES - 1);

  const pages = [];
  for (let page = firstPage; page <= lastVisiblePage; page++) {
    pages.push(page);
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="pagination__button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        Previous
      </button>

      {pages.map((page) => (
        <button
          key={page}
          type="button"
          className={page === currentPage ? "pagination__button pagination__button--active" : "pagination__button"}
          aria-label={`Page ${page}`}
          aria-current={page === currentPage ? "page" : undefined}
          onClick={() => onPageChange(page)}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        className="pagination__button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === lastPage}
      >
        Next
      </button>
    </nav>
  );
}
