import { Navigate, Route, Routes } from 'react-router-dom';
import { useUser } from './context/UserContext.jsx';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Library from './pages/Library.jsx';
import Watch from './pages/Watch.jsx';

function RequireUser({ children }) {
  const { user } = useUser();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { user } = useUser();

  return (
    <div className="app-shell">
      <Navbar />
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/library" replace /> : <Login />} />
        <Route
          path="/library"
          element={
            <RequireUser>
              <Library />
            </RequireUser>
          }
        />
        <Route
          path="/watch/:videoId"
          element={
            <RequireUser>
              <Watch />
            </RequireUser>
          }
        />
        <Route path="/" element={<Navigate to={user ? '/library' : '/login'} replace />} />
        <Route path="*" element={<Navigate to={user ? '/library' : '/login'} replace />} />
      </Routes>
    </div>
  );
}
