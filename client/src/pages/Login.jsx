import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function Login() {
  const [email,setEmail]=useState('demo@fraudshield.local'), [password,setPassword]=useState('DemoPass123!'), [error,setError]=useState('');
  const {login}=useAuth(); const navigate=useNavigate();
  async function submit(e){e.preventDefault();setError('');try{await login(email,password);navigate('/');}catch(err){setError(err.response?.data?.message || 'Unable to sign in. Check the API and credentials.');}}
  return <div className="login-page"><form className="login-card" onSubmit={submit}><div className="login-brand"><ShieldCheck size={34}/></div><p className="eyebrow">SECURE ACCESS</p><h1>Welcome back</h1><p className="muted">Sign in to your FraudShield workspace.</p>{error&&<div className="error-box">{error}</div>}<label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="primary-button full">Sign in</button><small className="muted">Demo: demo@fraudshield.local / DemoPass123!</small></form></div>;
}
