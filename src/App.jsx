import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';
import AppLayout from './layouts/AppLayout';
import Login from './pages/Auth/Login';
import routes from './router/routes';

export default function App() {
  const user = useAuthStore(state => state.user);
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/" element={user ? <AppLayout /> : <Navigate to="/login" replace />}>
          {routes.map(route => <Route key={route.path} path={route.path} element={<route.element />} />)}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
