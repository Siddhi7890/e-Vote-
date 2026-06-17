import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Fingerprint, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';

const LoginPage = () => {
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated && !authLoading) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(username, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-sidebar p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-600">
            <Shield className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold">E-VOTE Admin</span>
        </div>

        <div>
          <h1 className="text-4xl font-bold leading-tight">
            Secure Biometric
            <br />
            E-Voting Platform
          </h1>
          <p className="mt-4 max-w-md text-slate-400">
            Manage elections, monitor voter registration, analyze results, and audit
            every action across IoT-enabled voting kiosks.
          </p>

          <div className="mt-8 flex items-center gap-4 rounded-xl bg-white/5 p-4">
            <Fingerprint className="h-8 w-8 text-primary-400" />
            <div>
              <p className="font-medium">IoT Biometric Integration</p>
              <p className="text-sm text-slate-400">Fingerprint-verified voting at every kiosk</p>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-500">© 2026 E-VOTE System. All rights reserved.</p>
      </div>

      <div className="flex flex-1 items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-2">
              <Shield className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-slate-900">E-VOTE Admin</span>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
          <p className="mt-2 text-slate-500">Sign in to your admin account</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {error && <Alert type="error" message={error} onClose={() => setError('')} />}

            <Input
              label="Username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
              autoComplete="username"
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
            />

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Sign In
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
