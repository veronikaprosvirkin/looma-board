import { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Calendar,
  Image,
  Users,
  Folder,
  Layers,
  Sparkles,
  Leaf,
  Snowflake,
  Flower2,
  Sun,
  User,
  Film,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { postsService } from '../../services/postsService';
import { categoriesService } from '../../services/categoriesService';
import { useSeasonTheme } from '../../hooks/useSeasonTheme';
import Modal from '../ui/Modal';
import './Sidebar.scss';

const SEASON_ICONS = {
  auto: Sparkles,
  autumn: Leaf,
  winter: Snowflake,
  spring: Flower2,
  summer: Sun,
};

const SEASON_CYCLE = ['auto', 'autumn', 'winter', 'spring', 'summer'];

function CategoryNode({
  node,
  level,
  selectedCategory,
  onSelectCategory,
  onAddSubcategory,
  onOpenRename,
  onOpenDelete,
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isActionOpen, setIsActionOpen] = useState(false);

  const hasChildren = Boolean(node.children && node.children.length > 0);
  const isActive = selectedCategory === node.id;

  const handleSelect = () => {
    onSelectCategory(node.id);
    if (hasChildren) {
      setIsExpanded((prev) => !prev);
    }
  };

  return (
    <li className="sidebar__node">
      <div
        className={`sidebar__item ${isActive ? 'is-active' : ''}`}
        style={{ '--level': level }}
        onClick={handleSelect}
        onMouseLeave={() => setIsActionOpen(false)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && handleSelect()}
      >
        <span className="sidebar__item-left">
          <span className="sidebar__arrow">
            {hasChildren ? (isExpanded ? '▾' : '▸') : '•'}
          </span>
          <span className="sidebar__label">{node.label}</span>
        </span>

        <div className="sidebar__actions">
          <button
            type="button"
            className="sidebar__dots-btn"
            title="Дії з папкою"
            onClick={(e) => {
              e.stopPropagation();
              setIsActionOpen((prev) => !prev);
            }}
          >
            ⋯
          </button>

          {isActionOpen && (
            <div className="sidebar__dropdown">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddSubcategory(node.id, node.label);
                  setIsExpanded(true);
                  setIsActionOpen(false);
                }}
              >
                + Підпапка
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenRename(node.id, node.label);
                  setIsActionOpen(false);
                }}
              >
                Перейменувати
              </button>
              <button
                type="button"
                className="is-danger"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenDelete(node.id, node.label);
                  setIsActionOpen(false);
                }}
              >
                Видалити
              </button>
            </div>
          )}
        </div>
      </div>

      {hasChildren && isExpanded && (
        <ul className="sidebar__sublist">
          {node.children.map((child) => (
            <CategoryNode
              key={child.id}
              node={child}
              level={level + 1}
              selectedCategory={selectedCategory}
              onSelectCategory={onSelectCategory}
              onAddSubcategory={onAddSubcategory}
              onOpenRename={onOpenRename}
              onOpenDelete={onOpenDelete}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function Sidebar({
  categoryScope = 'board',
  selectedCategory = 'all',
  onSelectCategory = () => {},
  isCollapsed = false,
  onToggleCollapse = () => {},
  isSliderOpen = true,
  onToggleSlider = () => {},
  postsVersion = 0,
}) {
  const { theme, setTheme } = useSeasonTheme();
  const [categories, setCategories] = useState([]);
  const [posts, setPosts] = useState([]);
  const [creatingFor, setCreatingFor] = useState(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [modalData, setModalData] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadPosts() {
      try {
        const loadedPosts = await postsService.getAllPosts();
        setPosts(loadedPosts);
      } catch (err) {
        setErrorMessage(err.message || 'Помилка завантаження записів');
      }
    }
    loadPosts();
  }, [postsVersion]);

  useEffect(() => {
    let isCancelled = false;

    async function loadCategories() {
      try {
        const loadedCategories = await categoriesService.getCategories(categoryScope);
        if (!isCancelled) {
          setCategories(loadedCategories);
          setCreatingFor(null);
          setModalData(null);
          setErrorMessage('');
        }
      } catch (err) {
        if (!isCancelled) {
          setErrorMessage(err.message || 'Помилка завантаження категорій');
        }
      }
    }

    loadCategories();
    return () => {
      isCancelled = true;
    };
  }, [categoryScope]);

  const handleCycleTheme = () => {
    const idx = SEASON_CYCLE.indexOf(theme);
    const next = SEASON_CYCLE[(idx + 1) % SEASON_CYCLE.length];
    setTheme(next);
  };

  const openDeleteModal = (id, label) => setModalData({ type: 'delete', id, label });
  const openRenameModal = (id, label) => {
    setRenameValue(label);
    setModalData({ type: 'rename', id, label });
  };

  const handleOpenCreate = (parentId = null, parentLabel = 'Кореневий розділ') => {
    setCreatingFor({ parentId, parentLabel });
    setNewFolderName('');
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    try {
      const updated = await categoriesService.addCategory(
        newFolderName,
        creatingFor.parentId,
        categoryScope
      );
      setCategories(updated);
      setCreatingFor(null);
      setNewFolderName('');
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const handleRenameSubmit = async () => {
    if (!renameValue.trim() || !modalData) return;
    try {
      const updated = await categoriesService.renameCategory(
        modalData.id,
        renameValue,
        categoryScope
      );
      setCategories(updated);
      setModalData(null);
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!modalData) return;
    try {
      const updated = await categoriesService.deleteCategory(modalData.id, categoryScope);
      setCategories(updated);
      if (selectedCategory === modalData.id) onSelectCategory('all');
      setModalData(null);
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const isGallery = categoryScope === 'gallery';
  const memoriesCount = posts.filter((p) => p.status === 'memory').length;
  const plansCount = posts.filter((p) => p.status === 'plan').length;
  const ideasCount = posts.filter((p) => p.status === 'idea').length;
  const allCount = isGallery ? ideasCount : memoriesCount + plansCount;
  const sectionTitle = isGallery ? 'КАТЕГОРІЇ ІДЕЙ' : 'КОЛЕКЦІЇ';
  const allLabel = isGallery ? 'Усі ідеї' : 'Усі записи';
  const CurrentSeasonIcon = SEASON_ICONS[theme] || Sparkles;

  return (
    <aside className={`sidebar ${isCollapsed ? 'is-collapsed' : ''}`}>
      {/* Верхня частина: Логотип + кнопка згортання */}
      <div className="sidebar__brand">
        <Link className="sidebar__logo" to="/" title="LoomaBoard">
          <span className="sidebar__logo-dot" />
          {!isCollapsed && <span className="sidebar__logo-text">LoomaBoard</span>}
        </Link>

        <button
          type="button"
          className="sidebar__collapse-btn"
          onClick={onToggleCollapse}
          title={isCollapsed ? 'Розгорнути панель' : 'Згорнути в іконки'}
          aria-label="Перемкнути вигляд панелі"
        >
          {isCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      {/* Навігація по розділах */}
      <nav className="sidebar__nav">
        <NavLink to="/" end className="sidebar__nav-link" title="Дошка">
          <Calendar size={17} strokeWidth={1.8} className="sidebar__nav-icon" />
          {!isCollapsed && <span>Дошка</span>}
        </NavLink>

        <NavLink to="/gallery" className="sidebar__nav-link" title="Ідеї">
          <Image size={17} strokeWidth={1.8} className="sidebar__nav-icon" />
          {!isCollapsed && <span>Ідеї</span>}
        </NavLink>

        <NavLink to="/contacts" className="sidebar__nav-link" title="Контакти">
          <Users size={17} strokeWidth={1.8} className="sidebar__nav-icon" />
          {!isCollapsed && <span>Контакти</span>}
        </NavLink>
      </nav>

      {/* Колекції / Папки */}
      <div className="sidebar__scroll-area">
        {isCollapsed ? (
          <div className="sidebar__collapsed-folders">
            <button
              type="button"
              className={`sidebar__icon-pill ${selectedCategory === 'all' ? 'is-active' : ''}`}
              onClick={() => onSelectCategory('all')}
              title={`${allLabel} (${allCount})`}
            >
              <Layers size={17} strokeWidth={1.8} />
            </button>
            <button
              type="button"
              className="sidebar__icon-pill"
              onClick={onToggleCollapse}
              title="Відкрити папки"
            >
              <Folder size={17} strokeWidth={1.8} />
            </button>
          </div>
        ) : (
          <>
            <div className="sidebar__header-row">
              <span className="sidebar__section-title">{sectionTitle}</span>
              <button
                type="button"
                className="sidebar__new-root-btn"
                onClick={() => handleOpenCreate(null)}
                title="Створити нову папку"
              >
                + Папка
              </button>
            </div>

            {errorMessage && (
              <div className="sidebar__error-banner">
                <span>{errorMessage}</span>
                <button type="button" onClick={() => setErrorMessage('')}>
                  ✕
                </button>
              </div>
            )}

            {creatingFor && (
              <form className="sidebar__create-form" onSubmit={handleCreateSubmit}>
                <span className="sidebar__create-hint">У: {creatingFor.parentLabel}</span>
                <input
                  type="text"
                  placeholder="Назва папки..."
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  autoFocus
                />
                <div className="sidebar__create-actions">
                  <button type="submit">Додати</button>
                  <button type="button" onClick={() => setCreatingFor(null)}>
                    ✕
                  </button>
                </div>
              </form>
            )}

            <ul className="sidebar__list">
              <li className="sidebar__node">
                <div
                  className={`sidebar__item ${selectedCategory === 'all' ? 'is-active' : ''}`}
                  style={{ '--level': 0 }}
                  onClick={() => onSelectCategory('all')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && onSelectCategory('all')}
                >
                  <span className="sidebar__item-left">
                    <span className="sidebar__arrow">◈</span>
                    <span className="sidebar__label">{allLabel}</span>
                  </span>
                  <span className="sidebar__count">{allCount}</span>
                </div>
              </li>

              {categories.map((node) => (
                <CategoryNode
                  key={node.id}
                  node={node}
                  level={0}
                  selectedCategory={selectedCategory}
                  onSelectCategory={onSelectCategory}
                  onAddSubcategory={handleOpenCreate}
                  onOpenRename={openRenameModal}
                  onOpenDelete={openDeleteModal}
                />
              ))}
            </ul>
          </>
        )}
      </div>

      {/* Нижній блок: Легенда, Сезон, Стрічка та Вхід */}
      <div className="sidebar__footer">
        {!isCollapsed && (
          <div className="sidebar__legend">
            <div className="sidebar__section-title">ЛЕГЕНДА</div>
            <div className="sidebar__legend-row">
              <span>
                <i className="dot dot--memory" /> Спогади
              </span>
              <strong>{memoriesCount}</strong>
            </div>
            <div className="sidebar__legend-row">
              <span>
                <i className="dot dot--plan" /> Плани
              </span>
              <strong>{plansCount}</strong>
            </div>
          </div>
        )}

        <div className="sidebar__controls">
          {!isSliderOpen && (
            <button
              type="button"
              className={`sidebar__control-btn ${isCollapsed ? 'is-centered' : ''}`}
              onClick={onToggleSlider}
              title="Показати верхню стрічку спогадів"
            >
              <Film size={16} strokeWidth={1.8} />
              {!isCollapsed && <span>Показати спогади</span>}
            </button>
          )}

          {isCollapsed ? (
            <button
              type="button"
              className="sidebar__control-btn is-centered"
              onClick={handleCycleTheme}
              title="Змінити пору року"
            >
              <CurrentSeasonIcon size={17} strokeWidth={1.8} />
            </button>
          ) : (
            <select
              className="sidebar__season-select"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              aria-label="Оберіть пору року"
            >
              <option value="auto">Авто-сезон</option>
              <option value="autumn">Осінь</option>
              <option value="winter">Зима</option>
              <option value="spring">Весна</option>
              <option value="summer">Літо</option>
            </select>
          )}

          <NavLink
            className={`sidebar__auth-btn ${isCollapsed ? 'is-centered' : ''}`}
            to="/auth"
            title="Увійти"
          >
            <User size={16} strokeWidth={1.8} />
            {!isCollapsed && <span>Увійти</span>}
          </NavLink>
        </div>
      </div>

      <Modal
        isOpen={Boolean(modalData)}
        title={modalData?.type === 'delete' ? 'Видалити папку?' : 'Перейменувати папку'}
        onClose={() => setModalData(null)}
      >
        {modalData?.type === 'delete' && (
          <>
            <p>
              Ви впевнені, що хочете видалити папку <strong>«{modalData.label}»</strong> та всі
              вкладені в неї підпапки?
            </p>
            <div className="modal-card__actions">
              <button type="button" onClick={() => setModalData(null)}>
                Скасувати
              </button>
              <button type="button" className="is-danger" onClick={handleDeleteConfirm}>
                Так, видалити
              </button>
            </div>
          </>
        )}

        {modalData?.type === 'rename' && (
          <>
            <p>Нова назва для «{modalData.label}»:</p>
            <input
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && renameValue.trim()) handleRenameSubmit();
              }}
              autoFocus
            />
            {!renameValue.trim() && (
              <p className="modal-card__error">Назва не може бути порожньою.</p>
            )}
            <div className="modal-card__actions">
              <button type="button" onClick={() => setModalData(null)}>
                Скасувати
              </button>
              <button
                type="button"
                className="is-primary"
                disabled={!renameValue.trim()}
                onClick={handleRenameSubmit}
              >
                Зберегти
              </button>
            </div>
          </>
        )}
      </Modal>
    </aside>
  );
}