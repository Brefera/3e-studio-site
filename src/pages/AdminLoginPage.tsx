import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginAdmin } from '../services/adminData'

export function AdminLoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@3estudio.com')
  const [password, setPassword] = useState('3estudio2025')
  const [error, setError] = useState('')

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (loginAdmin(email, password)) {
      navigate('/admin', { replace: true })
      return
    }

    setError('Identifiants incorrects.')
  }

  return (
    <div className="admin-shell admin-login">
      <div className="admin-card">
        <p className="eyebrow">Administration</p>
        <h1>Connexion</h1>
        <form className="admin-form" onSubmit={handleSubmit}>
          <label>
            <span>Email</span>
            <input value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>

          <label>
            <span>Mot de passe</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          {error ? <p className="error-message">{error}</p> : null}

          <button type="submit" className="button button-primary full-width">
            Se connecter
          </button>
        </form>
      </div>
    </div>
  )
}
