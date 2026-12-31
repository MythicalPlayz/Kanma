import React, { useEffect, useState } from 'react';
import styles from './StaffManageCinemas.module.css';
import { getAccountContext } from '../../contexts/AccountContext';
import { faPencil } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export default function StaffManageCinemas() {

  const [cinemas, setCinemas] = useState([]);

  const [mode, setMode] = useState(0); // 0: view, 1: edit, 2: create

  const [selectedCinema, setSelectedCinema] = useState(null);

  const [activePicture, setActivePicture] = useState('');

  var { accessToken, setAccessToken } = getAccountContext();

  const getCinemas = async () => {
    try {
      const response = await fetch('/api/manage/cinemas', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Bearer ${accessToken}`
        },
      });
      const data = await response.json();
      console.log('Fetched cinemas:', data);
      setCinemas(data);
    } catch (error) {
      console.error('Error fetching cinemas:', error);
    }
  };

  const newCinema = async (cinema) => {
    try {
      const response = await fetch('/api/manage/cinemas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify(cinema),
      });
      const data = await response.json();
      console.log('Created new cinema:', data);
      alert('New cinema created successfully!');
      getCinemas(); // Refresh the list after creating a new cinema
    } catch (error) {
      console.error('Error creating new cinema:', error);
    }
  };

  const updateCinema = async (cinema) => {
    try {
      const response = await fetch(`/api/manage/cinemas/${cinemas[selectedCinema]._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify(cinema),
      });
      const data = await response.json();
      console.log('Updated cinema:', data);
      alert('Cinema updated successfully!');
      getCinemas(); // Refresh the list after updating a cinema
    } catch (error) {
      console.error('Error updating cinema:', error);
    }
  };

  const deleteCinema = async () => {
    try {
      const response = await fetch(`/api/manage/cinemas/${cinemas[selectedCinema]._id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Bearer ${accessToken}`
        },
      });
      const data = await response.json();
      console.log('Deleted cinema:', data);
      alert('Cinema deleted successfully!');
      getCinemas(); // Refresh the list after deleting a cinema
    } catch (error) {
      console.error('Error deleting cinema:', error);
    }
  };

  const getCinemaDataFrom = () => {
    const form = document.getElementById('cinemaForm');
    const id = document.getElementById('cid').value;
    const nameEN = document.getElementById('nameEN').value;
    const nameAR = document.getElementById('nameAR').value;
    const addressEN = document.getElementById('addressEN').value;
    const addressAR = document.getElementById('addressAR').value;
    const googleMapsLink = document.getElementById('googleMapsLink').value;
    const image = document.getElementById('image').value;

    return { id, nameEN, nameAR, addressEN, addressAR, googleMapsLink, image };
  }

  const handleCinemaFormSubmit = (event) => {
    event.preventDefault();
    const cinemaData = getCinemaDataFrom();
    if (mode === 2) {
      newCinema(cinemaData);
    } else if (mode === 1) {
      updateCinema(cinemaData);
    }
    setMode(0); // Return to view mode after submission
  };

  const handleCinemaDelete = () => {
    if (selectedCinema) {
      const confirmDelete = window.confirm(`Are you sure you want to delete the cinema ?`);
      if (confirmDelete) {
        deleteCinema();
        setMode(0);
      }
    }
  };
  const handleImageChange = (event) => {
    const newImageUrl = event.target.value;
    setActivePicture(newImageUrl);
  };

  const loadCinemaImage = () => {
    const image = document.getElementById('cinemaImage');
    if (image) {
      image.src = activePicture;
    }
  };

  useEffect(() => {
    getCinemas();
  }, []);

  useEffect(() => {
    if (mode === 0) {
      return; // Do not load image in view mode
    }
    loadCinemaImage();
  }, [activePicture]);

  return (
    <div className="w-full flex flex-col items-center justify-start gap-4 p-4 mt-16">
      <h1 className="text-4xl font-bold">Cinemas</h1>
      {mode === 0 &&
        <div className="w-full">
          <button className="bg-blue-400 text-white p-2 mx-auto w-full rounded-lg hover:bg-blue-500 transition-all hover:cursor-pointer my-4" onClick={() => { setMode(2); setSelectedCinema(-1); setActivePicture(''); }}>
            Create Cinema
          </button>
          <table className="w-full rounded-3xl border-collapse overflow-hidden">
            <thead className="w-full bg-gray-200">
              <tr className="w-full items-center gap-2 px-2">
                <th className="p-2 text-center">Cinema Image</th>
                <th className="p-2 text-center">ID</th>
                <th className="p-2 text-center">Name (English)</th>
                <th className="p-2 text-center">Name (Arabic)</th>
                <th className="p-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="">
              {cinemas.map((cinema, index) => (
                <tr key={index} className="w-full px-2 items-center gap-2 odd:bg-gray-100 even:bg-gray-200">
                  <td className="p-2 text-center">
                    <img src={cinema.image} alt={cinema.nameEN} className="w-16 h-16 object-cover rounded-lg mx-auto" />
                  </td>
                  <td className="p-2 text-center">{cinema.id}</td>
                  <td className="p-2 text-center">{cinema.nameEN}</td>
                  <td className="p-2 text-center font-cairo">{cinema.nameAR}</td>
                  <td className="p-2 text-center">
                    <button className="bg-blue-400 text-white p-2 rounded-lg hover:bg-blue-500 transition-all hover:cursor-pointer" onClick={() => { setMode(1); setSelectedCinema(index); setActivePicture(cinema.image); }}><FontAwesomeIcon icon={faPencil} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>}
      {mode !== 0 &&
        <div className="w-full flex items-center justify-start p-4">
          <div className='w-1/3 h-screen flex justify-center items-center p-4 bg-gray-300 rounded-lg'>
            <img id="cinemaImage" alt="Cinema Image" className="w-full h-full object-contain" />
          </div>
          <div className='w-2/3 flex flex-col gap-4 text-2xl p-4'>
            <form action="" id="cinemaForm" className='flex flex-col gap-4'>
              <p>Cinema ID:</p>
              <input type="text" name="id" id="cid" className='w-full border-2 border-gray-300 rounded-lg p-2 disabled:cursor-not-allowed disabled:bg-gray-200' defaultValue={mode === 1 ? cinemas[selectedCinema].id : ''} disabled={mode === 1}  />
              <p>Cinema Name (English):</p>
              <input type="text" name="nameEN" id="nameEN" className='w-full border-2 border-gray-300 rounded-lg p-2' defaultValue={mode === 1 ? cinemas[selectedCinema].nameEN : ''} />
              <p>Cinema Name (Arabic):</p>
              <input type="text" name="nameAR" id="nameAR" className='w-full border-2 border-gray-300 rounded-lg p-2 font-cairo' defaultValue={mode === 1 ? cinemas[selectedCinema].nameAR : ''} />
              <p>Cinema Address (English):</p>
              <input type="text" name="addressEN" id="addressEN" className='w-full border-2 border-gray-300 rounded-lg p-2' defaultValue={mode === 1 ? cinemas[selectedCinema].addressEN : ''} />
              <p>Cinema Address (Arabic):</p>
              <input type="text" name="addressAR" id="addressAR" className='w-full border-2 border-gray-300 rounded-lg p-2 font-cairo' defaultValue={mode === 1 ? cinemas[selectedCinema].addressAR : ''} />
              <p>Google Maps Link:</p>
              <input type="text" name="googleMapsLink" id="googleMapsLink" className='w-full border-2 border-gray-300 rounded-lg p-2' defaultValue={mode === 1 ? cinemas[selectedCinema].googleMapsLink : ''} />
              <p>Cinema Image URL:</p>
              <input type="text" name="image" id="image" className='w-full border-2 border-gray-300 rounded-lg p-2' onChange={handleImageChange} defaultValue={mode === 1 ? cinemas[selectedCinema].image : ''} />
              <button type="submit" className='w-full bg-blue-400 text-white p-2 rounded-lg hover:bg-blue-500 hover:cursor-pointer transition-all' onClick={handleCinemaFormSubmit}>{mode === 2 ? 'Create Cinema' : 'Update Cinema'}</button>
              {mode === 1 && (
                <button type="button" className='w-full bg-red-400 text-white p-2 rounded-lg hover:bg-red-500 hover:cursor-pointer transition-all' onClick={handleCinemaDelete}>Delete Cinema</button>
              )}
            </form>
          </div>
          <button onClick={() => { setMode(0); }} className="absolute top-4 right-4 w-10 h-10 font-bold text-white hover:text-gray-700 hover:cursor-pointer bg-red-500 rounded-full">X</button>
        </div>}
    </div>
  );
}