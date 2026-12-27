import React from 'react';
import styles from './StaffHome.module.css';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { getAccountContext } from '../../contexts/AccountContext';
import { useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBowlFood, faDisplay, faFilm, faLocation, faLocationDot, faRectangleAd, faTicket, faUsers, faVideo } from '@fortawesome/free-solid-svg-icons';

export default function StaffHome() {

  var { accessToken, setAccessToken } = getAccountContext();
  const NavigateTo = useNavigate();
  const [staffUser, setStaffUser] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem('accountToken');
    NavigateTo('/staff/login');
  }

  const handleCheckSession = async () => {
    const token = accessToken || localStorage.getItem('accountToken');
    if (!token) {
      console.error('No session token found');
      NavigateTo('/staff/login');
      return;
    }
    try {
      const response = await fetch('/api/staff/check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });
      const isOk = response.ok;
      const data = await response.json();
      console.log(data);
      setStaffUser(data.user);
      if (!isOk) {
        console.error('Error during session check:', data.message);
        setAccessToken(null);
        localStorage.removeItem('accountToken');
        NavigateTo('/staff/login');
      }
    } catch (error) {
      console.error('Error during session check:', error);
      setAccessToken(null);
      localStorage.removeItem('accountToken');
      NavigateTo('/staff/login');
    }
  };

  useEffect(() => {
    handleCheckSession();
  }, []);

  return (
    <div className="w-full flex flex-col items-center justify-start gap-4 p-4 mt-16">
      <h1 className="text-4xl font-bold">Welcome, {staffUser?.account?.FName + ' ' + staffUser?.account?.LName || 'Staff Member'}</h1>
      <h4 className="text-lg">Your Assigned Cinema: {staffUser?.cinema?.nameEN || 'N/A (All Cinemas)'}</h4>
      <div className='w-7/8 mx-auto grid grid-cols-3 gap-4'>
        <Link to='/staff/kiosk' className='p-4 border-2 border-tertiary hover:bg-tertiary group hover:text-white transition-all rounded-2xl flex flex-col justify-center items-center'>
          <FontAwesomeIcon icon={faTicket}size='8x' className='text-tertiary mb-2 group-hover:text-white' />
          <h2 className='text-tertiary text-2xl group-hover:text-white'>Kiosk Mode</h2>
        </Link>
        <Link to='/staff/scan' className='p-4 border-2 border-tertiary hover:bg-tertiary group hover:text-white transition-all rounded-2xl flex flex-col justify-center items-center'>
          <FontAwesomeIcon icon={faTicket}size='8x' className='text-tertiary mb-2 group-hover:text-white' />
          <h2 className='text-tertiary text-2xl group-hover:text-white'>Self Kiosk Mode</h2>
        </Link>
        <Link to='/staff/movies' className='p-4 border-2 border-tertiary hover:bg-tertiary group hover:text-white transition-all rounded-2xl flex flex-col justify-center items-center'>
          <FontAwesomeIcon icon={faFilm}size='8x' className='text-tertiary mb-2 group-hover:text-white' />
          <h2 className='text-tertiary text-2xl group-hover:text-white'>Manage Movies</h2>
        </Link>
        <Link to='/staff/cinemas' className='p-4 border-2 border-tertiary hover:bg-tertiary group hover:text-white transition-all rounded-2xl flex flex-col justify-center items-center'>
          <FontAwesomeIcon icon={faLocationDot}size='8x' className='text-tertiary mb-2 group-hover:text-white' />
          <h2 className='text-tertiary text-2xl group-hover:text-white'>Manage Cinemas</h2>
        </Link>
        <Link to='/staff/screens' className='p-4 border-2 border-tertiary hover:bg-tertiary group hover:text-white transition-all rounded-2xl flex flex-col justify-center items-center'>
          <FontAwesomeIcon icon={faDisplay}size='8x' className='text-tertiary mb-2 group-hover:text-white' />
          <h2 className='text-tertiary text-2xl group-hover:text-white'>Manage Screens</h2>
        </Link>
        <Link to='/staff/showtimes' className='p-4 border-2 border-tertiary hover:bg-tertiary group hover:text-white transition-all rounded-2xl flex flex-col justify-center items-center'>
          <FontAwesomeIcon icon={faVideo}size='8x' className='text-tertiary mb-2 group-hover:text-white' />
          <h2 className='text-tertiary text-2xl group-hover:text-white'>Manage Showtimes</h2>
        </Link>
        <Link to='/staff/users' className='p-4 border-2 border-tertiary hover:bg-tertiary group hover:text-white transition-all rounded-2xl flex flex-col justify-center items-center'>
          <FontAwesomeIcon icon={faUsers}size='8x' className='text-tertiary mb-2 group-hover:text-white' />
          <h2 className='text-tertiary text-2xl group-hover:text-white'>Manage Users</h2>
        </Link>
        <Link to='/staff/posters' className='p-4 border-2 border-tertiary hover:bg-tertiary group hover:text-white transition-all rounded-2xl flex flex-col justify-center items-center'>
          <FontAwesomeIcon icon={faRectangleAd}size='8x' className='text-tertiary mb-2 group-hover:text-white' />
          <h2 className='text-tertiary text-2xl group-hover:text-white'>Manage Posters</h2>
        </Link>
        <Link to='/staff/snacks' className='p-4 border-2 border-tertiary hover:bg-tertiary group hover:text-white transition-all rounded-2xl flex flex-col justify-center items-center'>
          <FontAwesomeIcon icon={faBowlFood}size='8x' className='text-tertiary mb-2 group-hover:text-white' />
          <h2 className='text-tertiary text-2xl group-hover:text-white'>Manage Snacks</h2>
        </Link>
      </div>
      <button onClick={handleLogout} className='p-2 border-2 border-red-500 rounded-lg text-red-500 hover:bg-red-500 hover:text-white transition-colors duration-300'>Logout</button>
    </div>
  );
}