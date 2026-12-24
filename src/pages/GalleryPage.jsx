import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, CalendarPlus, Sparkles, Pencil, Trash2, MapPin, ExternalLink } from 'lucide-react';
import { postsService } from '../services/postsService';
import { categoriesService } from '../services/categoriesService';
import IdeaFormModal from '../components/gallery/IdeaFormModal';
import PostFormModal from '../components/board/PostFormModal';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import './GalleryPage.scss';

export default function GalleryPage() {
  const { selectedCategory = 'all', notifyPostsChanged } = useOutletContext() || {};
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [isIdeaFormOpen, setIsIdeaFormOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState(null);
  const [activeIdea, setActiveIdea] = useState(null);
  const [ideaToDelete, setIdeaToDelete] = useState(null);
  const [convertingPost, setConvertingPost] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const [allPosts, galleryCats] = await Promise.all([
          postsService.getAllPosts(),
          categoriesService.getCategories('gallery'),
        ]);
        setPosts(allPosts);
        setCategories(galleryCats);
      } catch (err) {
        setError(err.message || 'Не вдалося завантажити ідеї.');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const ideas = useMemo(() => {
    return posts.filter((post) => {
      if (post.status !== 'idea') return false;
      if (selectedCategory !== 'all') {
        return post.categoryPath?.includes(selectedCategory);
      }
      return true;
    });
  }, [posts, selectedCategory]);

  const handleIdeaSubmit = async (payload) => {
    try {
      const updated = editingIdea
        ? await postsService.updatePost(payload)
        : await postsService.createPost(payload);
      setPosts(updated);
      notifyPostsChanged?.();
      setEditingIdea(null);
    } catch (err) {
      setError(err.message || 'Не вдалося зберегти ідею.');
    }
  };

  const handleConvertSubmit = async (payload) => {
    try {
      const updated = await postsService.updatePost({
        ...payload,
        categoryPath: [],
      });
      setPosts(updated);
      notifyPostsChanged?.();
      setConvertingPost(null);
    } catch (err) {
      setError(err.message || 'Не вдалося перетворити ідею.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!ideaToDelete) return;
    try {
      const updated = await postsService.deletePost(ideaToDelete.id);
      setPosts(updated);
      notifyPostsChanged?.();
      setIdeaToDelete(null);
      setActiveIdea(null);
    } catch (err) {
      setError(err.message || 'Не вдалося видалити ідею.');
    }
  };

  const startConvert = (idea, targetStatus) => {
    setActiveIdea(null);
    setConvertingPost({
      ...idea,
      status: targetStatus,
    });
  };

  if (isLoading) return <div className="gallery-page">Завантаження ідей...</div>;

  return (
    <div className="gallery-page">
      {error && <div className="board-page__error">{error}</div>}

      <div className="gallery-page__header">
        <div className="gallery-page__title-wrap">
          <h2>Ідеї</h2>
          <span className="gallery-page__count">{ideas.length}</span>
        </div>

        <button
          type="button"
          className="gallery-page__add-btn"
          onClick={() => {
            setEditingIdea(null);
            setIsIdeaFormOpen(true);
          }}
        >
          <Plus size={16} strokeWidth={2.2} />
          <span>Нова ідея</span>
        </button>
      </div>

      {ideas.length === 0 ? (
        <div className="gallery-page__empty">
          У цій категорії поки немає ідей. Натисни «Нова ідея», щоб додати першу.
        </div>
      ) : (
        <div className="gallery-grid">
          {ideas.map((idea) => (
            <button
              key={idea.id}
              type="button"
              className="idea-card"
              onClick={() => setActiveIdea(idea)}
            >
              {idea.imageUrl ? (
                <img src={idea.imageUrl} alt={idea.title} className="idea-card__img" />
              ) : (
                <div className="idea-card__placeholder">
                  <Sparkles size={26} />
                </div>
              )}

              <div className="idea-card__overlay">
                <strong>{idea.title}</strong>
                {idea.location && (
                  <span>
                    <MapPin size={12} /> {idea.location}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Меню дій для вибраної ідеї */}
      <Modal
        isOpen={Boolean(activeIdea)}
        title={activeIdea?.title || 'Ідея'}
        onClose={() => setActiveIdea(null)}
      >
        {activeIdea && (
          <div className="idea-actions">
            {activeIdea.imageUrl && (
              <img
                src={activeIdea.imageUrl}
                alt={activeIdea.title}
                className="idea-actions__img"
              />
            )}

            {activeIdea.location && (
              <p className="idea-actions__meta">
                <MapPin size={14} /> {activeIdea.location}
              </p>
            )}

            {activeIdea.description && (
              <p className="idea-actions__desc">{activeIdea.description}</p>
            )}

            {activeIdea.link && (
              <a
                href={activeIdea.link}
                target="_blank"
                rel="noreferrer"
                className="idea-actions__link"
              >
                <ExternalLink size={14} /> Відкрити посилання
              </a>
            )}

            <div className="idea-actions__buttons">
              <Button
                type="button"
                variant="primary"
                onClick={() => startConvert(activeIdea, 'plan')}
              >
                <CalendarPlus size={15} /> Запланувати
              </Button>
              <Button
                type="button"
                onClick={() => startConvert(activeIdea, 'memory')}
              >
                <Sparkles size={15} /> Зробити спогадом
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setEditingIdea(activeIdea);
                  setActiveIdea(null);
                  setIsIdeaFormOpen(true);
                }}
              >
                <Pencil size={15} /> Редагувати
              </Button>
              <Button
                type="button"
                variant="danger"
                onClick={() => setIdeaToDelete(activeIdea)}
              >
                <Trash2 size={15} /> Видалити
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(ideaToDelete)}
        title="Видалити ідею?"
        onClose={() => setIdeaToDelete(null)}
      >
        <div className="modal-card__actions">
          <Button type="button" onClick={() => setIdeaToDelete(null)}>
            Скасувати
          </Button>
          <Button type="button" variant="danger" onClick={handleConfirmDelete}>
            Видалити
          </Button>
        </div>
      </Modal>

      <IdeaFormModal
        isOpen={isIdeaFormOpen}
        initialIdea={editingIdea}
        categories={categories}
        defaultCategory={selectedCategory}
        onClose={() => setIsIdeaFormOpen(false)}
        onSubmit={handleIdeaSubmit}
      />

      <PostFormModal
        isOpen={Boolean(convertingPost)}
        initialPost={convertingPost}
        onClose={() => setConvertingPost(null)}
        onSubmit={handleConvertSubmit}
      />
    </div>
  );
}