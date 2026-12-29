import React, { useEffect, useState } from 'react';
import styles from './StaffManageSnacks.module.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faBowlFood, faPlay, faHotdog, faBlender, faCandyCane, faMugHot, faSnowflake, faPencil } from '@fortawesome/free-solid-svg-icons';
import { getAccountContext } from '../../contexts/AccountContext';


const fontAwesomeIcons = {
  "faBowlFood": faBowlFood,
  "faPlay": faPlay,
  "faHotdog": faHotdog,
  "faBlender": faBlender,
  "faCandyCane": faCandyCane,
  "faMugHot": faMugHot,
  "faSnowflake": faSnowflake
};

export default function StaffManageSnacks() {

  const [snacks, setSnacks] = useState([]);
  const [snacksCategories, setSnacksCategories] = useState([]);
  const [activeSnack, setActiveSnack] = useState(-1);
  const [activeSnackCategory, setActiveSnackCategory] = useState(-1);
  const [mode, setMode] = useState(0); // 0: nothing , 1: edit, 2: create
  const [selecetedCategory, setSelectedCategory] = useState(0); // 0 snacks, 1 categories
  const [selectedSCFAIcon, setSelectedSCFAIcon] = useState(faBowlFood); // Default icon for new snack category
  var { accessToken, setAccessToken } = getAccountContext();

  const getSnacksCategories = async () => {
    try {
      const response = await fetch('/api/manage/snack-categories', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Bearer ${accessToken}`
        },
      });
      const data = await response.json();
      console.log('Fetched snack categories:', data);
      setSnacksCategories(data);
    } catch (error) {
      console.error('Error fetching snack categories:', error);
    }
  };

  const newSnackCategory = async (snackCategory) => {
    try {
      const response = await fetch('/api/manage/snack-categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify(snackCategory),
      });
      const data = await response.json();
      console.log('Created new snack category:', data);
      alert('New snack category created successfully!');
      getSnacksCategories(); // Refresh the list after creating a new category
    } catch (error) {
      console.error('Error creating new snack category:', error);
    }
  };

  const updateSnackCategory = async (snackCategory) => {
    try {
      const response = await fetch(`/api/manage/snack-categories/${snackCategory.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify(snackCategory),
      });
      const data = await response.json();
      console.log('Updated snack category:', data);
      alert('Snack category updated successfully!');
      getSnacksCategories(); // Refresh the list after updating a category
    } catch (error) {
      console.error('Error updating snack category:', error);
    }
  };

  const deleteSnackCategory = async (snackCategoryId) => {
    try {
      const response = await fetch(`/api/manage/snack-categories/${snackCategoryId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Bearer ${accessToken}`
        },
      });
      const data = await response.json();
      console.log('Deleted snack category:', data);
      alert('Snack category deleted successfully!');
      getSnacksCategories(); // Refresh the list after deleting a category
    } catch (error) {
      console.error('Error deleting snack category:', error);
    }
  };

  const getSnacksCategoryFormData = () => {
    const form = document.getElementById('snackCategoryForm');
    const formData = {}
    formData.id = form.querySelector('input[name="categoryId"]').value;
    formData.nameEN = form.querySelector('input[name="categoryNameEN"]').value;
    formData.nameAR = form.querySelector('input[name="categoryNameAR"]').value;
    formData.faIcon = form.querySelector('select[name="categoryIcon"]').value;
    return formData;
  }

  const handleSnackCategoryFormSubmit = (event) => {
    event.preventDefault();
    const formData = getSnacksCategoryFormData();

    if (mode === 2) {
      newSnackCategory(formData);
    }
    else if (mode === 1) {
      updateSnackCategory(formData);
    }
    setMode(0);
  }

  const handleDeleteSnackCategory = () => {
    if (activeSnackCategory !== -1) {
      const categoryId = snacksCategories[activeSnackCategory].id;
      // Confirm deletion with the user
      const confirmDelete = window.confirm(`Are you sure you want to delete the snack category ?`);
      if (confirmDelete) {
        deleteSnackCategory(categoryId);
        setMode(0);
      }
    }
  }



  useEffect(() => {
    getSnacksCategories();
  }, []);

  return (
    <div className="w-full flex flex-col items-center justify-start gap-4 p-4 mt-16">
      <h1 className="text-4xl font-bold">{selecetedCategory === 0 ? 'Snacks' : 'Categories'}</h1>
      <div className='flex justify-center items-center gap-4 bg-gray-400 px-2 py-1 rounded-full'>
        <button className={`p-2 ${selecetedCategory === 0 ? 'bg-blue-400' : 'bg-gray-200'} flex items-center justify-center hover:cursor-pointer rounded-full`} onClick={() => { setSelectedCategory(0); }}>
          <p className='text-white font-black'>Snacks</p>
        </button>
        <button className={`p-2 ${selecetedCategory === 1 ? 'bg-blue-400' : 'bg-gray-200'} flex items-center justify-center hover:cursor-pointer rounded-full`} onClick={() => { setSelectedCategory(1); }}>
          <p className='text-white font-black'>Categories</p>
        </button>
      </div>
      <div className="w-full h-0.5 bg-gray-200"></div>
      {selecetedCategory === 0 && mode === 0 && <></>}
      {selecetedCategory === 1 && mode === 0 &&
        <div className="w-full">
          <button className="bg-blue-400 text-white p-2 mx-auto w-full rounded-lg hover:bg-blue-500 transition-all hover:cursor-pointer my-4" onClick={() => { setMode(2); setSelectedCategory(1); setActiveSnackCategory(-1); setSelectedSCFAIcon(faBowlFood); }}>
            Create Category
          </button>
          <table className="w-full rounded-3xl border-collapse overflow-hidden">
            <thead className="w-full bg-gray-200">
              <tr className="w-full items-center gap-2 px-2">
                <th className="p-2 text-center">ID</th>
                <th className="p-2 text-center">NameEN</th>
                <th className="p-2 text-center">NameAR</th>
                <th className="p-2 text-center">Icon</th>
                <th className="p-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="">
              {snacksCategories.map((category, index) => (
                <tr key={index} className="w-full px-2 items-center gap-2 odd:bg-gray-100 even:bg-gray-200">
                  <td className="p-2 text-center">{category.id}</td>
                  <td className="p-2 text-center">{category.nameEN}</td>
                  <td className="p-2 text-center font-cairo">{category.nameAR}</td>
                  <td className="p-2 text-center">
                    <FontAwesomeIcon icon={fontAwesomeIcons[category.faIcon]} />
                  </td>
                  <td className="p-2 text-center">
                    <button className="bg-blue-400 text-white p-2 rounded-lg hover:bg-blue-500 transition-all hover:cursor-pointer" onClick={() => { setMode(1); setSelectedCategory(1); setActiveSnackCategory(index); setSelectedSCFAIcon(fontAwesomeIcons[snacksCategories[index].faIcon]); }}><FontAwesomeIcon icon={faPencil}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

        </div>}
      {mode !== 0 && selecetedCategory === 0 && <></>}
      {mode !== 0 && selecetedCategory === 1 && <>
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-gray-100/75 flex justify-center items-center">
          <div className="bg-white w-1/2 relative flex flex-col justify-start items-center gap-4 px-4 py-8">
            <h2 className="text-2xl font-bold text-center">{mode === 2 ? 'Create New Snack Category' : 'Edit Snack Category'}</h2>
            <form action="" id="snackCategoryForm" className='w-5/6 flex flex-col gap-2'>
              <p>Category ID</p>
              <input type="text" name="categoryId" className='w-full border-2 border-gray-300 rounded-lg p-2 disabled:cursor-not-allowed disabled:bg-gray-200' defaultValue={activeSnackCategory !== -1 ? snacksCategories[activeSnackCategory].id : ''} disabled={mode === 1} />
              <p>Category Name (EN)</p>
              <input type="text" name="categoryNameEN" className='w-full border-2 border-gray-300 rounded-lg p-2' defaultValue={activeSnackCategory !== -1 ? snacksCategories[activeSnackCategory].nameEN : ''} />
              <p>Category Name (AR)</p>
              <input type="text" name="categoryNameAR" className='w-full border-2 border-gray-300 rounded-lg p-2 font-cairo' defaultValue={activeSnackCategory !== -1 ? snacksCategories[activeSnackCategory].nameAR : ''} />
              <p>Category Icon: <FontAwesomeIcon icon={selectedSCFAIcon} /></p>
              <select name="categoryIcon" className='w-full border-2 border-gray-300 rounded-lg p-2' onChange={(e) => setSelectedSCFAIcon(fontAwesomeIcons[e.target.value])} defaultValue={activeSnackCategory !== -1 ? snacksCategories[activeSnackCategory].faIcon : ''}>
                {Object.keys(fontAwesomeIcons).map((iconKey, index) => (
                  <option key={index} value={iconKey}>
                    {iconKey}
                  </option>
                ))}
              </select>
              <button type="submit" className='w-full bg-blue-400 text-white p-2 rounded-lg hover:bg-blue-500 hover:cursor-pointer transition-all' onClick={handleSnackCategoryFormSubmit}>{mode === 2 ? 'Create Category' : 'Update Category'}</button>
              {mode === 1 && (
                <button type="button" className='w-full bg-red-400 text-white p-2 rounded-lg hover:bg-red-500 hover:cursor-pointer transition-all' onClick={handleDeleteSnackCategory}>Delete Category</button>
              )}
            </form>
            <button onClick={() => { setMode(0); }} className="absolute top-4 right-4 w-10 h-10 font-bold text-white hover:text-gray-700 hover:cursor-pointer bg-red-500 rounded-full">X</button>
          </div>
        </div>
      </>}
      {/* {mode !== 0 && (<div className="absolute bottom-0 left-0 right-0 top-0 bg-gray-100/75 flex justify-center items-center">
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
          <button onClick={() => { setMode(0); }} className="absolute top-4 right-4 w-10 h-10 font-bold text-white hover:text-gray-700 bg-red-500 rounded-full">X</button>
        </div>
      </div>)} */}
    </div>
  );
}