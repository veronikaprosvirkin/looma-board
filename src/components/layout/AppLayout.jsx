import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import Breadcrumbs from '../ui/Breadcrumbs';
import './AppLayout.scss';

export default function AppLayout() {
  const { pathname } = useLocation();
  const categoryScope = pathname.startsWith('/gallery') ? 'gallery' : 'board';

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [postsVersion, setPostsVersion] = useState(0);
  const notifyPostsChanged = () => setPostsVersion((v) => v + 1);

  useEffect(() => {
    setSelectedCategory('all');
  }, [categoryScope]);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    return localStorage.getItem('loomaboard_sidebar_collapsed') === 'true';
  });

  const [isSliderOpen, setIsSliderOpen] = useState(() => {
    const saved = localStorage.getItem('loomaboard_slider_open');
    return saved === null ? true : saved === 'true';
  });

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('loomaboard_sidebar_collapsed', String(next));
      return next;
    });
  };

  const toggleSlider = () => {
    setIsSliderOpen((prev) => {
      const next = !prev;
      localStorage.setItem('loomaboard_slider_open', String(next));
      return next;
    });
  };

  return (
    <div className="app-shell">
      <Header isSliderOpen={isSliderOpen} onToggleSlider={toggleSlider} />

      <div className="app-shell__body">
        <Sidebar
          categoryScope={categoryScope}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={toggleSidebar}
          isSliderOpen={isSliderOpen}
          onToggleSlider={toggleSlider}
          postsVersion={postsVersion}
        />

        <main className="app-shell__main">
          <Breadcrumbs />
          <div className="app-shell__content">
            <Outlet context={{ selectedCategory, setSelectedCategory, categoryScope, notifyPostsChanged }} />
          </div>
        </main>
      </div>
    </div>
  );
}