import { Plus } from 'lucide-react';
import Button from '../ui/Button';
import './BoardToolbar.scss';

export default function BoardToolbar({
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  sortOrder,
  onSortOrderChange,
  viewMode,
  onViewModeChange,
  onCreatePost,
}) {
  return (
    <div className="board-toolbar">
      <div className="board-toolbar__left">
        <input
          type="search"
          placeholder="Пошук за назвою, описом, тегами..."
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
        />

        <Button
          type="button"
          className={statusFilter === 'all' ? 'active' : ''}
          onClick={() => onStatusFilterChange('all')}
        >
          Усі
        </Button>
        <Button
          type="button"
          className={statusFilter === 'memory' ? 'active' : ''}
          onClick={() => onStatusFilterChange('memory')}
        >
          Спогади
        </Button>
        <Button
          type="button"
          className={statusFilter === 'plan' ? 'active' : ''}
          onClick={() => onStatusFilterChange('plan')}
        >
          Плани
        </Button>
      </div>

      <div className="board-toolbar__right">
        <select
          value={sortOrder}
          onChange={(e) => onSortOrderChange(e.target.value)}
        >
          <option value="newest">Спочатку нові</option>
          <option value="oldest">Спочатку старі</option>
        </select>

        <Button
          type="button"
          className={viewMode === 'calendar' ? 'active' : ''}
          onClick={() => onViewModeChange('calendar')}
        >
          Calendar View
        </Button>
        <Button
          type="button"
          className={viewMode === 'feed' ? 'active' : ''}
          onClick={() => onViewModeChange('feed')}
        >
          Feed View
        </Button>
        <Button
          type="button"
          className="board-toolbar__add-btn"
          onClick={onCreatePost}
          title="Створити новий запис"
        >
          <Plus size={16} strokeWidth={2.2} />
          <span>Новий запис</span>
        </Button>
      </div>
    </div>
  );
}
