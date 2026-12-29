import React, { useEffect, useState } from 'react';
import styles from './StaffManagePosters.module.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { getAccountContext } from '../../contexts/AccountContext';

export default function StaffManagePosters() {

  const [posters, setPosters] = useState([]);
  const [activePoster, setActivePoster] = useState(-1);
  const [mode, setMode] = useState(0); // 0: nothing , 1: edit, 2: create
  var { accessToken, setAccessToken } = getAccountContext();

  const getPosters = async () => {
    try {
      const response = await fetch('/api/manage/posters', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          "Authorization":  `Bearer ${accessToken}`
        },

      });

      if (!response.ok) {
        throw new Error('Failed to fetch posters');
      }
      const data = await response.json();
      console.log('Fetched posters:', data);
      setPosters(data);
    } catch (error) {
      console.error('Error fetching posters:', error);
    }
  };

  const createPoster = async (posterData) => {
    try {
      const response = await fetch('/api/manage/posters', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          "Authorization":  `Bearer ${accessToken}`
        },
        body: JSON.stringify(posterData),
      });
      if (!response.ok) {
        throw new Error('Failed to create poster');
      }
      const data = await response.json();
      console.log('Created poster:', data);
      alert('Poster created successfully');
      setMode(0); // Close the form after creation
      // setPosters([...posters, data]);
      getPosters(); // Refresh the list of posters after creation
    } catch (error) {
      console.error('Error creating poster:', error);
    }
  };

  const updatePoster = async (posterId, posterData) => {
    try {
      const response = await fetch(`/api/manage/posters/${posterId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          "Authorization":  `Bearer ${accessToken}`
        },
        body: JSON.stringify(posterData),
      });
      if (!response.ok) {
        throw new Error('Failed to update poster');
      }
      const data = await response.json();
      console.log('Updated poster:', data);
      setMode(0); // Close the form after update
      alert('Poster updated successfully');
      getPosters(); // Refresh the list of posters after update
    } catch (error) {
      console.error('Error updating poster:', error);
    }
  };

  const deletePoster = async (posterId) => {
    try {
      const response = await fetch(`/api/manage/posters/${posterId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          "Authorization":  `Bearer ${accessToken}`
        },
      });
      if (!response.ok) {
        throw new Error('Failed to delete poster');
      }
      console.log('Deleted poster with ID:', posterId);
      alert('Poster deleted successfully');
      setMode(0); // Close the form after deletion
      getPosters(); // Refresh the list of posters after deletion
    } catch (error) {
      console.error('Error deleting poster:', error);
    }
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    const posterImage = document.querySelector('input[name="posterUrl"]').value;
    const posterAlt = document.querySelector('input[name="posterAlt"]').value;
    const redirectURL = document.querySelector('input[name="posterRedirectUrl"]').value; 

    const formData = {
      posterImage,
      posterAlt,
      redirectURL
    };

    if (mode === 2) {
      createPoster(formData);
    }
    if (mode === 1 && activePoster !== -1) {
      const posterId = posters[activePoster]._id;
      updatePoster(posterId, formData);
    }
  }

  const handleDeletePoster = () => {
    if (mode === 1 && activePoster !== -1) {
      const posterId = posters[activePoster]._id;
      // do an alert to confirm deletion
      if (!window.confirm('Are you sure you want to delete this poster?')) {
        return;
      }
      deletePoster(posterId);
    }
  };

  const changePosterImage = (event) => {
    const url =  document.querySelector('input[name="posterUrl"]').value;
    const imgElement = document.getElementById('poster-image');
    imgElement.src = url;
  }

  useEffect(() => {
    getPosters();
  }, []);

  return (
    <div className="w-full flex flex-col items-center justify-start gap-4 p-4 mt-16">
      <h1 className="text-4xl font-bold">Posters</h1>
      <div className="w-full h-0.5 bg-gray-200"></div>
      <div className="w-full grid grid-cols-4 gap-4">
        <button className="p-4 bg-blue-400 flex items-center justify-center hover:cursor-pointer" onClick={() => { setActivePoster(-1); setMode(2); }}>
          <div className="min-w-24 min-h-24 bg-white rounded-full flex items-center justify-center">
            <FontAwesomeIcon icon={faPlus} size="4x" className="text-blue-400 font-black" />
          </div>
        </button>
        {posters.map((poster, index) => (
          <button key={poster._id} className=" bg-gray-200 flex items-center justify-center hover:cursor-pointer" onClick={() => { setActivePoster(index); setMode(1); }}>
            <img src={poster.posterImage} alt={poster.posterAlt} className="max-w-full max-h-full object-contain" />
          </button>
        ))}
      </div>
      {mode !== 0 && (<div className="absolute bottom-0 left-0 right-0 top-0 bg-gray-100/75 flex justify-center items-center">
        <div className="bg-white w-1/2 h-5/6 relative flex flex-col justify-start items-center gap-4 px-4 py-8">
          <h2 className="text-2xl font-bold text-center">{mode === 0 ? 'Create New Poster' : 'Edit Poster'}</h2>
          <div className='w-5/6 h-2/5 bg-gray-500 overflow-hidden'>
            <img id="poster-image" src={activePoster !== -1 ? posters[activePoster].posterImage : ''} alt={activePoster !== -1 ? posters[activePoster].posterAlt : ''} className='w-full h-full object-contain' />
          </div>
          <form action="" className='w-5/6 flex flex-col gap-2'>
            <p>Poster URL</p>
            <input type="text" name="posterUrl" className='w-full border-2 border-gray-300 rounded-lg p-2' defaultValue={activePoster !== -1 ? posters[activePoster].posterImage : ''} onChange={changePosterImage} />
            <p>Poster Alt Text</p>
            <input type="text" name="posterAlt" className='w-full border-2 border-gray-300 rounded-lg p-2' defaultValue={activePoster !== -1 ? posters[activePoster].posterAlt : ''} />
            <p>Poster Redirect URL</p>
            <input type="text" name="posterRedirectUrl" className='w-full border-2 border-gray-300 rounded-lg p-2' defaultValue={activePoster !== -1 ? posters[activePoster].redirectURL : ''} />
            <button type="submit" className='w-full bg-blue-400 text-white p-2 rounded-lg hover:bg-blue-500 transition-all' onClick={handleFormSubmit}>{mode === 2 ? 'Create Poster' : 'Update Poster'}</button>
            {mode === 1 && (
              <button type="button" className='w-full bg-red-400 text-white p-2 rounded-lg hover:bg-red-500 transition-all' onClick={handleDeletePoster}>Delete Poster</button>
            )}
          </form>
          <button onClick={() => { setMode(0); }} className="absolute top-4 right-4 w-10 h-10 font-bold text-white hover:text-gray-700 hover:cursor-pointer bg-red-500 rounded-full">X</button>
        </div>
      </div>)}
    </div>
  );
}