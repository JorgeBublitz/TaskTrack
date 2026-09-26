import { useState, type FormEvent } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../contexts/AuthContext';

type AuthMode = 'login' | 'register';

export function AuthPage() {
  const { login, register } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; password?: string }>({});

  function switchMode(next: AuthMode) {
    setMode(next);
    setError('');
    setSuccess('');
    setFieldErrors({});
  }

  function validate(): boolean {
    const next: typeof fieldErrors = {};

    if (mode === 'register' && name.trim().length < 2) {
      next.name = 'Informe seu nome (mínimo 2 caracteres).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = 'Informe um e-mail válido.';
    }
    if (password.length < 6) {
      next.password = 'A senha precisa ter pelo menos 6 caracteres.';
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!validate()) return;

    setLoading(true);
    try {
      if (mode === 'register') {
        await register(name, email, password);
        setSuccess('Conta criada. Agora entre com o mesmo e-mail e senha.');
        setMode('login');
        setPassword('');
        return;
      }
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível continuar.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-screen">
      <div className="auth-glow" aria-hidden="true" />

      <div className="auth-container">
        <div className="auth-header">
          <BrandLogo inverse />
          <p>Organize sem pressa. Menos coisas na cabeça, mais clareza no dia.</p>
        </div>

        <div className="auth-panel">
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'is-active' : ''}
              onClick={() => switchMode('login')}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={mode === 'register' ? 'is-active' : ''}
              onClick={() => switchMode('register')}
            >
              Criar conta
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <label className="field" htmlFor="auth-name">
                Nome
                <input
                  id="auth-name"
                  maxLength={80}
                  autoComplete="name"
                  value={name}
                  aria-invalid={Boolean(fieldErrors.name)}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Como você quer ser chamado?"
                />
                {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
              </label>
            )}

            <label className="field" htmlFor="auth-email">
              E-mail
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                aria-invalid={Boolean(fieldErrors.email)}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="voce@email.com"
              />
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </label>

            <label className="field" htmlFor="auth-password">
              Senha
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                aria-invalid={Boolean(fieldErrors.password)}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Mínimo de 6 caracteres"
              />
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </label>

            {error && (
              <p className="notice notice-error" role="alert">
                {error}
              </p>
            )}
            {success && <p className="notice notice-success">{success}</p>}

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Aguarde...' : mode === 'login' ? 'Entrar' : 'Criar conta'}
            </button>
          </form>
        </div>

        <p className="auth-footnote">
          {mode === 'login' ? (
            <>
              Ainda não tem conta?{' '}
              <button type="button" onClick={() => switchMode('register')}>
                Criar agora
              </button>
            </>
          ) : (
            <>
              Já tem uma conta?{' '}
              <button type="button" onClick={() => switchMode('login')}>
                Entrar agora
              </button>
            </>
          )}
        </p>
      </div>
    </main>
  );
}
