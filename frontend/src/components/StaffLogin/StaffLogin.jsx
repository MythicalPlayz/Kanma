import React from 'react';
import styles from './StaffLogin.module.css';
import { getAccountContext } from '../../contexts/AccountContext';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

export default function StaffLogin() {

  var { accessToken, setAccessToken } = getAccountContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
    const NavigateTo = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;
    await handleLogin(email, password);
  };

  const handleLogin = async (email, password) => {
    try {
      setLoading(true);
      setError(false);
      const response = await fetch('/api/staff/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      const isOk = response.ok;
      const data = await response.json();
      if (isOk) {
        setAccessToken(data.accessToken);
        localStorage.setItem('accountToken', data.token);
        NavigateTo('/staff/home');
      } else {
        console.error('Error during staff login:', data.message);
        setError(true);
      }
    } catch (error) {
      console.error('Error during staff login:', error);
      setError(true);
    }
    finally {
      setLoading(false);
    }
  };

  const hasAccessToken = () => {
    const token = localStorage.getItem('accountToken');
    if (!token) {
      return;
    }
    setAccessToken(token);
    NavigateTo('/staff/home');
  }

  useEffect(() => {
    hasAccessToken();
  }, []);

  return (
    <div className="min-h-screen flex flex-col gap-4 items-center justify-center">
      <h1 className='text-4xl text-tertiary'>Kanma Cinemas</h1>
      <h4 className='text-lg'>Staff Login</h4>
      {error && <p className='text-red-500'>Login failed. Please check your credentials.</p>}
      <div className="flex flex-col gap-4 w-full max-w-sm border-2 border-gray-500 rounded-lg p-4">
        <form action="" onSubmit={handleSubmit}>
          <p className='w-full text-center'>Email</p>
          <input type="email" name="email" id="email" className='w-full border border-gray-300 rounded-lg p-2' />
          <p className='w-full text-center'>Password</p>
          <input type="password" name="password" id="password" className='w-full border border-gray-300 rounded-lg p-2' />
          <button className='bg-tertiary text-white rounded-lg p-2 mt-4 block w-full hover:cursor-pointer hover:bg-tertiary/80 transition-all' type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}