import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext.jsx';
import { RibbonMark } from './Icons.jsx';
import { initials } from '../utils.js';

export default function Navbar() {
  const { user, setUser } = useUser();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <RibbonMark className="brand-mark" />
        <span className="brand-name">Learning Hub</span>
        <span className="brand-tag">/ learning portal</span>
      </Link>
      {user && (
        <div className="nav-right">
          <div className="nav-user">
            <span className="nav-user-badge">{initials(user.name)}</span>
            <span>{user.name}</span>
          </div>
          <button
            className="link-btn"
            onClick={() => {
              setUser(null);
              navigate('/login');
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </header>
  );
}
