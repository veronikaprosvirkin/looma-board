import { useState, useEffect, useMemo } from 'react';
import { Plus } from 'lucide-react';
import { postsService } from '../services/postsService';
import PostCard from '../components/board/PostCard';
import Modal from '../components/ui/Modal';
import PostPreviewModal from '../components/board/PostPreviewModal';
import PostFormModal from '../components/board/PostFormModal';
import BoardCalendar from '../components/board/BoardCalendar';
import './BoardPage.scss';
import { useOutletContext } from 'react-router-dom';
import PlanCheckInModal from '../components/board/PlanCheckInModal';

const CHECKIN_DISMISSED_KEY = 'loomaboard_checkin_dismissed_date';

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}


export default function BoardPage() {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { selectedCategory = 'all', notifyPostsChanged } = useOutletContext() || {};

  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'memory' | 'plan'
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem('loomaboard_view_mode') || 'calendar';
  });

  const handleChangeView = (mode) => {
    setViewMode(mode);
    localStorage.setItem('loomaboard_view_mode', mode);
  };

  const [postToDelete, setPostToDelete] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);

  // Стани для форми створення / редагування
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [defaultDate, setDefaultDate] = useState('');

  useEffect(() => {
    async function loadPosts() {
      try {
        setIsLoading(true);
        const data = await postsService.getAllPosts();
        setPosts(data);
      } catch (err) {
        setError(err.message || 'Помилка завантаження постів');
      } finally {
        setIsLoading(false);
      }
    }

    loadPosts();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, statusFilter, searchQuery]);

  const filteredPosts = useMemo(() => {
    let result = [...posts];
    result = result.filter((post) => post.status !=='idea');

    if (selectedCategory !== 'all') {
      result = result.filter((post) => post.categoryPath?.includes(selectedCategory));
    }

    if (statusFilter !== 'all') {
      result = result.filter((post) => post.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter(
        (post) =>
          post.title.toLowerCase().includes(query) ||
          post.description?.toLowerCase().includes(query) ||
          post.tags?.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    if (sortOrder === 'newest') {
      result.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (sortOrder === 'oldest') {
      result.sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    return result;
  }, [posts, selectedCategory, statusFilter, searchQuery, sortOrder]);

  const [checkInDismissedToday, setCheckInDismissedToday] = useState(
  () => localStorage.getItem(CHECKIN_DISMISSED_KEY) === getTodayKey()
);

const duePlan = useMemo(() => {
  if (checkInDismissedToday || isLoading) return null;
  const today = getTodayKey();
  return (
    posts.find(
      (post) => post.status === 'plan' && post.date && post.date <= today
    ) || null
  );
}, [posts, checkInDismissedToday, isLoading]);

const handleMarkPlanAsMemory = async (plan) => {
  try {
    const updated = await postsService.updatePost({ ...plan, status: 'memory' });
    setPosts(updated);
    notifyPostsChanged?.();
  } catch (err) {
    setError(err.message || 'Не вдалося оновити план');
  }
};

const handleReschedulePlan = (plan) => {
  handleOpenEdit(plan);
};

const handleDismissCheckIn = () => {
  localStorage.setItem(CHECKIN_DISMISSED_KEY, getTodayKey());
  setCheckInDismissedToday(true);
};

  const handleOpenCreate = (dateKey = '') => {
    setEditingPost(null);
    setDefaultDate(dateKey);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (post) => {
    setSelectedPost(null); // закриваємо прев'ю
    setEditingPost(post);
    setDefaultDate(post.date || '');
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    try {
      const updated = editingPost
        ? await postsService.updatePost(payload)
        : await postsService.createPost(payload);
      setPosts(updated);
      notifyPostsChanged?.();
      setEditingPost(null);
      setDefaultDate('');
    } catch (err) {
      setError(err.message || 'Не вдалося зберегти запис');
    }
  };

  const handleConfirmDelete = async () => {
    if (!postToDelete) return;
    try {
      const updated = await postsService.deletePost(postToDelete.id);
      setPosts(updated);
      notifyPostsChanged?.();
      setPostToDelete(null);
      setSelectedPost(null);
    } catch (err) {
      setError(err.message || 'Не вдалося видалити запис');
    }
  };

  const totalPages = Math.ceil(filteredPosts.length / 10);
  const paginatedPosts = filteredPosts.slice((currentPage - 1) * 10, currentPage * 10);

  if (isLoading) return <div className="board-page">Завантаження записів...</div>;
  return (
    <div className="board-page">
      {error && <div className="board-page__error">{error}</div>}

      <div className="board-toolbar">
        <div className="board-toolbar__left">
          <input
            type="search"
            placeholder="Пошук за назвою, описом, тегами..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <button
            type="button"
            className={statusFilter === 'all' ? 'active' : ''}
            onClick={() => setStatusFilter('all')}
          >
            Усі
          </button>

          <button
            type="button"
            className={statusFilter === 'memory' ? 'active' : ''}
            onClick={() => setStatusFilter('memory')}
          >
            Спогади
          </button>

          <button
            type="button"
            className={statusFilter === 'plan' ? 'active' : ''}
            onClick={() => setStatusFilter('plan')}
          >
            Плани
          </button>
        </div>

        <div className="board-toolbar__right">
          <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
            <option value="newest">Спочатку нові</option>
            <option value="oldest">Спочатку старі</option>
          </select>

          <button
            type="button"
            className={viewMode === 'calendar' ? 'active' : ''}
            onClick={() => handleChangeView('calendar')}
          >
            Calendar View
          </button>

          <button
            type="button"
            className={viewMode === 'feed' ? 'active' : ''}
            onClick={() => handleChangeView('feed')}
          >
            Feed View
          </button>

          {/* ОСЬ ТУТ ПЛЮСИК — кнопка створення нового запису */}
          <button
            type="button"
            className="board-toolbar__add-btn"
            onClick={() => handleOpenCreate('')}
            title="Створити новий запис"
          >
            <Plus size={16} strokeWidth={2.2} />
            <span>Новий запис</span>
          </button>
        </div>
      </div>

      {viewMode === 'feed' && (
        <>
          <div className="board-feed-grid">
            {paginatedPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onSelect={(post) => setSelectedPost(post)}
                onDelete={(post) => setPostToDelete(post)}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <span>
                {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {viewMode === 'calendar' && (
        <BoardCalendar
          posts={filteredPosts}
          onSelectPost={(post) => setSelectedPost(post)}
          onCreatePost={handleOpenCreate}
        />
      )}

      <Modal
        isOpen={Boolean(postToDelete)}
        title="Видалити запис?"
        onClose={() => setPostToDelete(null)}
      >
        <div className="modal-card__actions">
          <button type="button" onClick={() => setPostToDelete(null)}>
            Скасувати
          </button>
          <button type="button" className="is-danger" onClick={handleConfirmDelete}>
            Видалити
          </button>
        </div>
      </Modal>

      <PostPreviewModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
        onDelete={(post) => setPostToDelete(post)}
        onEdit={handleOpenEdit}
      />

      <PostFormModal
        isOpen={isFormOpen}
        initialPost={editingPost}
        defaultDate={defaultDate}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <PlanCheckInModal
      plan={!isFormOpen && !postToDelete ? duePlan : null}
      onMarkAsMemory={handleMarkPlanAsMemory}
      onReschedule={handleReschedulePlan}
      onDelete={(plan) => setPostToDelete(plan)}
      onDismiss={handleDismissCheckIn}
      />
    </div>
  );
}