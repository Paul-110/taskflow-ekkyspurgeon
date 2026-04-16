import { useAuthStore } from '@/store/authStore';
import { useLocation, Link } from 'react-router-dom';

const pageTitles: Record<string, string> = {
  '/projects': 'PROJECTS',
  '/login': 'SIGN IN',
  '/register': 'CREATE ACCOUNT',
};

export default function Navbar() {
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const location = useLocation();

  const currentPage =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith('/projects/') ? 'PROJECT' : '');

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-6 md:px-10 border-b border-tf-black-border"
      style={{ background: 'rgba(10,10,10,0.92)', backdropFilter: 'blur(20px)' }}>
      <div className="flex items-center gap-3">
        <Link to="/projects" className="text-label tracking-[3px] text-tf-white">
          TASKFLOW
        </Link>
        {currentPage && (
          <>
            <span className="text-tf-accent text-[8px]">●</span>
            <span className="text-label text-tf-white-muted">{currentPage}</span>
          </>
        )}
      </div>

      {isAuthenticated && user && (
        <div className="flex items-center gap-4">
          <span className="text-body text-tf-white-muted hidden md:block">{user.name}</span>
          <span className="text-tf-black-border hidden md:block">|</span>
          <button
            onClick={clearAuth}
            className="text-label text-tf-white-muted gold-underline cursor-pointer"
          >
            SIGN OUT
          </button>
        </div>
      )}
    </nav>
  );
}
