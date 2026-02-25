import { useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { useUser } from './context/UserContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';

function App() {
  const { isLoggedIn, user } = useAuth();
  const { setCurrentUser, currentUser } = useUser();

  // Sync AuthContext with UserContext on mount
  useEffect(() => {
    if (user && !currentUser) {
      setCurrentUser({
        id: user.id,
        name: user.fullName,
        email: user.email,
        password: '',
        role: user.role,
        created_at: new Date().toISOString()
      });
    }
  }, [user, currentUser, setCurrentUser]);

  return (
    <>
      {isLoggedIn ? <Dashboard /> : <Login />}
    </>
  );
}

export default App;
