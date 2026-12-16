import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import Breadcrumbs from '../ui/Breadcrumbs';
import './AppLayout.scss';

export default function AppLayout() {
  const [selectedCategory, setSelectedCategory] = useState('all');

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
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={toggleSidebar}
          isSliderOpen={isSliderOpen}
          onToggleSlider={toggleSlider}
        />

        <main className="app-shell__main">
          <Breadcrumbs />
          <div className="app-shell__content">
            <Outlet context={{ selectedCategory, setSelectedCategory }} />
          </div>
        </main>
      </div>
    </div>
  );
}