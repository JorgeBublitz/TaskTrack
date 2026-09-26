import { useState, type FormEvent } from 'react';
import type { User } from '../types';
import { api } from '../services/api';

interface ProfilePanelProps {
  token: string;
  user: User;
  onProfileUpdated: (user: User) => void;
}

export function ProfilePanel({ token, user, onProfileUpdated }: ProfilePanelProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    setError('');

    try {
      const result = await api.updateProfile(token, { name, email });
      onProfileUpdated(result.user);
      setNotice('Perfil atualizado com sucesso.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível atualizar o perfil.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="profile-page" aria-labelledby="profile-title">
      <header className="profile-header">
        <span className="eyebrow">Sua conta</span>
        <h1 id="profile-title">Perfil</h1>
        <p>Atualize as informações que aparecem no seu painel.</p>
      </header>

      <div className="profile-card">
        <div className="profile-avatar" aria-hidden="true">{name.trim().charAt(0).toUpperCase() || '?'}</div>
        <div>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
        </div>
      </div>

      <form className="profile-form" onSubmit={handleSubmit}>
        <h2>Dados pessoais</h2>
        <label className="field" htmlFor="profile-name">
          Nome
          <input id="profile-name" required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="field" htmlFor="profile-email">
          E-mail
          <input id="profile-email" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        {error && <p className="notice notice-error" role="alert">{error}</p>}
        {notice && <p className="notice notice-success" role="status">{notice}</p>}
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Salvando...' : 'Salvar alterações'}
        </button>
      </form>
    </section>
  );
}
