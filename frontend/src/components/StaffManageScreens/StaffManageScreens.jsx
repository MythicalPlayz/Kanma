import React from 'react';
import styles from './StaffManageScreens.module.css';
import { useEffect, useState } from 'react';
import { getAccountContext } from '../../contexts/AccountContext';
import { faPencil } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export default function StaffManageScreens() {

  // states for screens, screen types, and seat types
  const [screens, setScreens] = useState([]);
  const [screenTypes, setScreenTypes] = useState([]);
  const [seatTypes, setSeatTypes] = useState([]);

  // state for cinemas
  const [cinemas, setCinemas] = useState([]);

  // states for selected screens, screen types, and seat types
  const [selectedScreen, setSelectedScreen] = useState(-1);
  const [selectedScreenType, setSelectedScreenType] = useState(-1);
  const [selectedSeatType, setSelectedSeatType] = useState(-1);

  // states for modes
  const [chosenMode, setChosenMode] = useState(0); // 0 = screens, 1 = screen types, 2 = seat types
  const [chosenAction, setChosenAction] = useState(0); // 0 = view, 1 = update, 2 = create

  // const seatColors {bg-blue-500,bg-green-500,bg-red-500,bg-amber-500,bg-purple-500}
  const seatColors = ["bg-blue-500", "bg-green-500", "bg-red-500", "bg-amber-500", "bg-purple-500"];

  // const for seat layout
  const [seatLayout, setSeatLayout] = useState([]);

  // var for account
  var { accessToken, setAccessToken } = getAccountContext();

  // CRUD operations

  const getScreens = async () => {
    try {
      const response = await fetch('/api/manage/screens', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      console.log('Fetched screens and cinemas:', data);
      setScreens(data.screens);
      setCinemas(data.cinemas);
    } catch (error) {
      console.error('Error fetching screens:', error);
    }
  };

  const createScreen = async (screenData) => {
    try {
      const response = await fetch('/api/manage/screens', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(screenData)
      });
      const data = await response.json();
      alert('Screen created successfully!');
      getScreens(); // Refresh the list of screens after creation
    }
    catch (error) {
      console.error('Error creating screen:', error);
    }
  };

  const updateScreen = async (updatedData) => {
    try {
      const response = await fetch(`/api/manage/screens/${screens[selectedScreen]._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedData)
      });
      const data = await response.json();
      alert('Screen updated successfully!');
      getScreens(); // Refresh the list of screens after update
    }
    catch (error) {
      console.error('Error updating screen:', error);
    }
  };

  const deleteScreen = async () => {
    try {
      const response = await fetch(`/api/manage/screens/${screens[selectedScreen]._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      alert('Screen deleted successfully!');
      getScreens(); // Refresh the list of screens after deletion
    }
    catch (error) {
      console.error('Error deleting screen:', error);
    }
  };

  const getScreenTypes = async () => {
    try {
      const response = await fetch('/api/manage/screen-types', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      console.log('Fetched screen types:', data);
      setScreenTypes(data);
    } catch (error) {
      console.error('Error fetching screen types:', error);
    }
  };

  const createScreenType = async (screenTypeData) => {
    try {
      const response = await fetch('/api/manage/screen-types', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(screenTypeData)
      });
      const data = await response.json();
      alert('Screen type created successfully!');
      getScreenTypes(); // Refresh the list of screen types after creation
    }
    catch (error) {
      console.error('Error creating screen type:', error);
    }
  };

  const updateScreenType = async (updatedData) => {
    try {
      const response = await fetch(`/api/manage/screen-types/${screenTypes[selectedScreenType]._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedData)
      });
      const data = await response.json();
      alert('Screen type updated successfully!');
      getScreenTypes(); // Refresh the list of screen types after update
    }
    catch (error) {
      console.error('Error updating screen type:', error);
    }
  };

  const deleteScreenType = async () => {
    try {
      const response = await fetch(`/api/manage/screen-types/${screenTypes[selectedScreenType]._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      alert('Screen type deleted successfully!');
      getScreenTypes(); // Refresh the list of screen types after deletion
    }
    catch (error) {
      console.error('Error deleting screen type:', error);
    }
  };
  const getSeatTypes = async () => {
    try {
      const response = await fetch('/api/manage/seat-types', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      console.log('Fetched seat types:', data);
      setSeatTypes(data);
    } catch (error) {
      console.error('Error fetching seat types:', error);
    }
  };

  const createSeatType = async (seatTypeData) => {
    try {
      const response = await fetch('/api/manage/seat-types', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(seatTypeData)
      });
      const data = await response.json();
      alert('Seat type created successfully!');
      getSeatTypes(); // Refresh the list of seat types after creation
    }
    catch (error) {
      console.error('Error creating seat type:', error);
    }
  };

  const updateSeatType = async (updatedData) => {
    try {
      const response = await fetch(`/api/manage/seat-types/${seatTypes[selectedSeatType]._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedData)
      });
      const data = await response.json();
      alert('Seat type updated successfully!');
      getSeatTypes(); // Refresh the list of seat types after update
    }
    catch (error) {
      console.error('Error updating seat type:', error);
    }
  };

  const deleteSeatType = async () => {
    try {
      const response = await fetch(`/api/manage/seat-types/${seatTypes[selectedSeatType]._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      alert('Seat type deleted successfully!');
      getSeatTypes(); // Refresh the list of seat types after deletion
    }
    catch (error) {
      console.error('Error deleting seat type:', error);
    }
  };
  ////

  // useEffect to fetch screens, screen types, and seat types on component mount
  useEffect(() => {
    getScreens();
    getScreenTypes();
    getSeatTypes();
  }, []);

  // handlers for submit (update/create), delete, and format data

  const handleSubmitSeatType = (e) => {
    e.preventDefault();
    const seatTypeData = getSeatTypeData();
    if (chosenAction === 2) {
      createSeatType(seatTypeData);
    } else if (chosenAction === 1) {
      updateSeatType(seatTypeData);
    }
    setChosenAction(0);
  }

  const handleDeleteSeatType = (e) => {
    e.preventDefault();
    if (selectedSeatType !== -1) {
      if (!window.confirm(`Are you sure you want to delete this seat type?`)) {
        return;
      }
      deleteSeatType();
      setChosenAction(0);
    }
  }

  const getSeatTypeData = () => {
    const form = document.getElementById('seatTypeForm');
    const code = form.querySelector('input[name="seatTypeCode"]').value.trim();
    const nameEN = form.querySelector('input[name="seatTypeNameEN"]').value.trim();
    const nameAR = form.querySelector('input[name="seatTypeNameAR"]').value.trim();
    const price = parseFloat(form.querySelector('input[name="seatTypePrice"]').value);
    const seatColor = form.querySelector('select[name="seatColor"]').value;
    return { code, nameEN, nameAR, price, seatColor };
  }

  const handleSubmitScreenType = (e) => {
    e.preventDefault();
    const ScreenTypeData = getScreenTypeData();
    if (chosenAction === 2) {
      createScreenType(ScreenTypeData);
    } else if (chosenAction === 1) {
      updateScreenType(ScreenTypeData);
    }
    setChosenAction(0);
  }

  const handleDeleteScreenType = (e) => {
    e.preventDefault();
    if (selectedScreenType !== -1) {
      if (!window.confirm(`Are you sure you want to delete this screen type?`)) {
        return;
      }
      deleteScreenType();
      setChosenAction(0);
    }
  }

  const getScreenTypeData = () => {
    const form = document.getElementById('screenTypeForm');
    const code = form.querySelector('input[name="screenTypeCode"]').value.trim();
    const nameEN = form.querySelector('input[name="screenTypeNameEN"]').value.trim();
    const nameAR = form.querySelector('input[name="screenTypeNameAR"]').value.trim();
    return { code, nameEN, nameAR };
  }

  return (
    <div className="w-full flex flex-col items-center justify-start gap-4 p-4 mt-16">
       {chosenAction === 0 && <><h1 className="text-4xl font-bold">{chosenMode === 0 ? 'Screens' : chosenMode === 1 ? 'Screen Types' : 'Seat Types'}</h1>
      <div className='flex justify-center items-center gap-4 bg-gray-400 px-2 py-1 rounded-full'>
        <button className={`p-2 ${chosenMode === 0 ? 'bg-blue-400' : 'bg-gray-200'} flex items-center justify-center hover:cursor-pointer rounded-full`} onClick={() => { setChosenMode(0); }}>
          <p className='text-white font-black'>Screens</p>
        </button>
        <button className={`p-2 ${chosenMode === 1 ? 'bg-blue-400' : 'bg-gray-200'} flex items-center justify-center hover:cursor-pointer rounded-full`} onClick={() => { setChosenMode(1); }}>
          <p className='text-white font-black'>Screen Types</p>
        </button>
        <button className={`p-2 ${chosenMode === 2 ? 'bg-blue-400' : 'bg-gray-200'} flex items-center justify-center hover:cursor-pointer rounded-full`} onClick={() => { setChosenMode(2); }}>
          <p className='text-white font-black'>Seat Types</p>
        </button>
      </div></>}
      {chosenMode === 0 && chosenAction === 0 && <>
        <div className="w-full">
          {cinemas.length === 1 && <p className="text-red-500 text-center font-bold">You are assigned to {cinemas[0].nameEN}. Only screens in this cinema can be managed.</p>}

          <button className="bg-blue-400 text-white p-2 mx-auto w-full rounded-lg hover:bg-blue-500 transition-all hover:cursor-pointer my-4" onClick={() => { setChosenAction(2); setSelectedScreenType(-1); setSeatLayout([]); }}>
            Create Screen
          </button>
          <table className="w-full rounded-3xl border-collapse overflow-hidden">
            <thead className="w-full bg-gray-200">
              <tr className="w-full items-center gap-2 px-2">
                <th className="p-2 text-center">Cinema</th>
                <th className="p-2 text-center">Name (English)</th>
                <th className="p-2 text-center">Name (Arabic)</th>
                <th className="p-2 text-center">Screen Type</th>
                <th className="p-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="">
              {screens.map((screen, index) => (
                <tr key={index} className="w-full px-2 items-center gap-2 odd:bg-gray-100 even:bg-gray-200">
                  <td className="p-2 text-center">{cinemas.filter((cinema) => cinema.id === screen.cinemaId)[0]?.nameEN}</td>
                  <td className="p-2 text-center">{screen.nameEN}</td>
                  <td className="p-2 text-center font-cairo">{screen.nameAR}</td>
                  <td className="p-2 text-center font-cairo">{screenTypes.filter((screenType) => screenType.code === screen.screenType)[0]?.nameEN}</td>
                  <td className="p-2 text-center">
                    <button className="bg-blue-400 text-white p-2 rounded-lg hover:bg-blue-500 transition-all hover:cursor-pointer" onClick={() => { setChosenAction(1); setSelectedScreen(index); setSeatLayout(screens[index].seatLayout); }}><FontAwesomeIcon icon={faPencil} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>}
      {chosenMode === 1 && chosenAction === 0 && <>
        <div className="w-full">
          <button className="bg-blue-400 text-white p-2 mx-auto w-full rounded-lg hover:bg-blue-500 transition-all hover:cursor-pointer my-4" onClick={() => { setChosenAction(2); setSelectedScreenType(-1); }}>
            Create Screen Type
          </button>
          <table className="w-full rounded-3xl border-collapse overflow-hidden">
            <thead className="w-full bg-gray-200">
              <tr className="w-full items-center gap-2 px-2">
                <th className="p-2 text-center">Code</th>
                <th className="p-2 text-center">Name (English)</th>
                <th className="p-2 text-center">Name (Arabic)</th>
                <th className="p-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="">
              {screenTypes.map((screenType, index) => (
                <tr key={index} className="w-full px-2 items-center gap-2 odd:bg-gray-100 even:bg-gray-200">
                  <td className="p-2 text-center">{screenType.code}</td>
                  <td className="p-2 text-center">{screenType.nameEN}</td>
                  <td className="p-2 text-center font-cairo">{screenType.nameAR}</td>
                  <td className="p-2 text-center">
                    <button className="bg-blue-400 text-white p-2 rounded-lg hover:bg-blue-500 transition-all hover:cursor-pointer" onClick={() => { setChosenAction(1); setSelectedScreenType(index); }}><FontAwesomeIcon icon={faPencil} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>}
      {chosenMode === 2 && chosenAction === 0 && <>
        <div className="w-full">
          <button className="bg-blue-400 text-white p-2 mx-auto w-full rounded-lg hover:bg-blue-500 transition-all hover:cursor-pointer my-4" onClick={() => { setChosenAction(2); setSelectedSeatType(-1); }}>
            Create Seat Type
          </button>
          <table className="w-full rounded-3xl border-collapse overflow-hidden">
            <thead className="w-full bg-gray-200">
              <tr className="w-full items-center gap-2 px-2">
                <th className="p-2 text-center">Code</th>
                <th className="p-2 text-center">Name (English)</th>
                <th className="p-2 text-center">Name (Arabic)</th>
                <th className="p-2 text-center">Price</th>
                <th className="p-2 text-center">Seat Color</th>
                <th className="p-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="">
              {seatTypes.map((seatType, index) => (
                <tr key={index} className="w-full px-2 items-center gap-2 odd:bg-gray-100 even:bg-gray-200">
                  <td className="p-2 text-center">{seatType.code}</td>
                  <td className="p-2 text-center">{seatType.nameEN}</td>
                  <td className="p-2 text-center font-cairo">{seatType.nameAR}</td>
                  <td className="p-2 text-center">{seatType.price}</td>
                  <td className="p-2 text-center">
                    <div className={`w-6 h-6 mx-auto rounded-full ${seatType.seatColor}`}></div>
                  </td>
                  <td className="p-2 text-center">
                    <button className="bg-blue-400 text-white p-2 rounded-lg hover:bg-blue-500 transition-all hover:cursor-pointer" onClick={() => { setChosenAction(1); setSelectedSeatType(index); }}><FontAwesomeIcon icon={faPencil} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>}
      {chosenMode === 0 && chosenAction !== 0 && <>
        <div className='w-full h-full p-4 flex flex-col justify-start items-center gap-4'>
           <h2 className="text-2xl font-bold text-center">{chosenAction === 2 ? 'Create New Screen' : 'Edit Screen'}</h2>
          <form action="" id="screenForm" className='w-7/8 grid grid-cols-3 gap-4'>
            <div className='flex flex-col gap-2'>
              <p>Screen Code:</p>
              <input type="text" name="screenCode" className='w-full border-2 border-gray-300 rounded-lg p-2 disabled:bg-gray-200 disabled:cursor-not-allowed' defaultValue={selectedScreen !== -1 ? screens[selectedScreen].code : ''} disabled={chosenAction === 1} />
            </div>
            <div className='flex flex-col gap-2'>
              <p>Cinema:</p>
              <select name="screenCinema" className='w-full border-2 border-gray-300 rounded-lg p-2 disabled:bg-gray-200 disabled:cursor-not-allowed' defaultValue={selectedScreen !== -1 ? screens[selectedScreen].cinemaId : ''} disabled={cinemas.length === 1}>
                {cinemas.map((cinema, index) => (
                  <option key={index} value={cinema.id}>{cinema.nameEN}</option>
                ))}
              </select>
            </div>
            <div className='flex flex-col gap-2'>
              <p>Screen Type:</p>
              <select name="screenType" className='w-full border-2 border-gray-300 rounded-lg p-2 disabled:bg-gray-200 disabled:cursor-not-allowed' defaultValue={selectedScreen !== -1 ? screens[selectedScreen].cinemaId : ''}>
                {screenTypes.map((screenType, index) => (
                  <option key={index} value={screenType.id}>{screenType.nameEN}</option>
                ))}
              </select>
            </div>
            <div className='flex flex-col gap-2'>
              <p>Screen Name (EN):</p>
              <input type="text" name="screenNameEN" className='w-full border-2 border-gray-300 rounded-lg p-2' defaultValue={selectedScreen !== -1 ? screens[selectedScreen].nameEN : ''} />
            </div>
            <div className='flex flex-col gap-2'>
              <p>Screen Name (AR):</p>
              <input type="text" name="screenNameAR" className='w-full border-2 border-gray-300 rounded-lg p-2 font-cairo' defaultValue={selectedScreen !== -1 ? screens[selectedScreen].nameAR : ''} />
            </div>
          </form>
          <div className='flex flex-col justify-start items-center gap-4 w-7/8 border-gray-400 border-2 p-4 mx-auto'>
                <div className='font-bold text-white bg-black w-full text-center p-2'>Screen</div>
                
          </div>
        </div>
      </>}
      {chosenMode === 1 && chosenAction !== 0 && <>
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-gray-100/75 flex justify-center items-center">
          <div className="bg-white w-1/2 relative flex flex-col justify-start items-center gap-4 px-4 py-8">
            <h2 className="text-2xl font-bold text-center">{chosenAction === 2 ? 'Create New Screen Type' : 'Edit Screen Type'}</h2>
            <form action="" id="screenTypeForm" className='w-5/6 flex flex-col gap-2'>
              <p>Code:</p>
              <input type="text" name="screenTypeCode" className='w-full border-2 border-gray-300 rounded-lg p-2 disabled:cursor-not-allowed disabled:bg-gray-200' defaultValue={selectedScreenType !== -1 ? screenTypes[selectedScreenType].code : ''} disabled={chosenAction === 1} />
              <p>Screen Type Name (EN):</p>
              <input type="text" name="screenTypeNameEN" className='w-full border-2 border-gray-300 rounded-lg p-2' defaultValue={selectedScreenType !== -1 ? screenTypes[selectedScreenType].nameEN : ''} />
              <p>Screen Type Name (AR):</p>
              <input type="text" name="screenTypeNameAR" className='w-full border-2 border-gray-300 rounded-lg p-2 font-cairo' defaultValue={selectedScreenType !== -1 ? screenTypes[selectedScreenType].nameAR : ''} />
              <button type="submit" className='w-full bg-blue-400 text-white p-2 rounded-lg hover:bg-blue-500 hover:cursor-pointer transition-all' onClick={handleSubmitScreenType}>{chosenAction === 2 ? 'Create Screen Type' : 'Update Screen Type'}</button>
              {chosenAction === 1 && (
                <button type="button" className='w-full bg-red-400 text-white p-2 rounded-lg hover:bg-red-500 hover:cursor-pointer transition-all' onClick={handleDeleteScreenType}>Delete Screen Type</button>
              )}
            </form>
            <button onClick={() => { setChosenAction(0); }} className="absolute top-4 right-4 w-10 h-10 font-bold text-white hover:text-gray-700 hover:cursor-pointer bg-red-500 rounded-full">X</button>
          </div>
        </div>
      </>}
      {chosenMode === 2 && chosenAction !== 0 && <>
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-gray-100/75 flex justify-center items-center">
          <div className="bg-white w-1/2 relative flex flex-col justify-start items-center gap-4 px-4 py-8">
            <h2 className="text-2xl font-bold text-center">{chosenAction === 2 ? 'Create New Seat Type' : 'Edit Seat Type'}</h2>
            <form action="" id="seatTypeForm" className='w-5/6 flex flex-col gap-2'>
              <p>Code:</p>
              <input type="text" name="seatTypeCode" className='w-full border-2 border-gray-300 rounded-lg p-2 disabled:cursor-not-allowed disabled:bg-gray-200' defaultValue={selectedSeatType !== -1 ? seatTypes[selectedSeatType].code : ''} disabled={chosenAction === 1} />
              <p>Seat Type Name (EN):</p>
              <input type="text" name="seatTypeNameEN" className='w-full border-2 border-gray-300 rounded-lg p-2' defaultValue={selectedSeatType !== -1 ? seatTypes[selectedSeatType].nameEN : ''} />
              <p>Seat Type Name (AR):</p>
              <input type="text" name="seatTypeNameAR" className='w-full border-2 border-gray-300 rounded-lg p-2 font-cairo' defaultValue={selectedSeatType !== -1 ? seatTypes[selectedSeatType].nameAR : ''} />
              <p>Price:</p>
              <input type="number" min='0' name="seatTypePrice" className='w-full border-2 border-gray-300 rounded-lg p-2' defaultValue={selectedSeatType !== -1 ? seatTypes[selectedSeatType].price : 0} />
              <p>Seat Color:</p>
              <select name="seatColor" className='w-full border-2 border-gray-300 rounded-lg p-2' defaultValue={selectedSeatType !== -1 ? seatTypes[selectedSeatType].seatColor : ''}>
                {seatColors.map((colorName, index) => (
                  <option key={index} value={colorName} className={`${colorName} text-white`}>
                    {colorName}
                  </option>
                ))}
              </select>
              <button type="submit" className='w-full bg-blue-400 text-white p-2 rounded-lg hover:bg-blue-500 hover:cursor-pointer transition-all' onClick={handleSubmitSeatType}>{chosenAction === 2 ? 'Create Seat Type' : 'Update Seat Type'}</button>
              {chosenAction === 1 && (
                <button type="button" className='w-full bg-red-400 text-white p-2 rounded-lg hover:bg-red-500 hover:cursor-pointer transition-all' onClick={handleDeleteSeatType}>Delete Seat Type</button>
              )}
            </form>
            <button onClick={() => { setChosenAction(0); }} className="absolute top-4 right-4 w-10 h-10 font-bold text-white hover:text-gray-700 hover:cursor-pointer bg-red-500 rounded-full">X</button>
          </div>
        </div>
      </>}
    </div>
  );
}