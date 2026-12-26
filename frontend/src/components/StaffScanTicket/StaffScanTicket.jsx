import React, { useState } from 'react';
import styles from './StaffScanTicket.module.css';
import { Scanner } from '@yudiel/react-qr-scanner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCamera, faKeyboard } from '@fortawesome/free-solid-svg-icons';
import { getAccountContext } from '../../contexts/AccountContext';
import LoadingElement from '../LoadingElement/LoadingElement';

export default function StaffScanTicket() {

  const [mode, setMode] = useState(0); // 0 = select mode, 1 = camera scan mode, 2 = manual input mode
  const [loading, setLoading] = useState(false);
  
  var { accessToken, setAccessToken } = getAccountContext();

  const handleScan = (result) => {
    try {
      if (result) {
        const ticketCode = result[0].rawValue;
        console.log('Scanned ticket code:', ticketCode);
        if (!regexCheck(ticketCode)) {
          alert('Invalid ticket code. Please enter a valid 10 alphanumeric string.');
          return;
        }
        getTickets(ticketCode);
      }
    }
    catch (error) {
      alert('Error during scanning:', error);
    }
  };

  const handleManualInput = (event) => {
    event.preventDefault();
    const ticketCode = event.target.ticketCode.value.trim();

    if (!ticketCode) {
      alert('Please enter a ticket code.');
      return;
    }

    if (!regexCheck(ticketCode)) {
      alert('Invalid ticket code. Please enter a valid 10 alphanumeric string.');
      return;
    }
    console.log('Manual ticket code:', ticketCode);
    getTickets(ticketCode);
  }

  const uppercaseFunciton = (event) => {
    event.target.value = event.target.value.toUpperCase();
  }

  const regexCheck = (code) => {
    const regex = /^[a-zA-Z0-9]{10}$/;
    return regex.test(code);
  }

  const getTickets = async (ticketCode) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/staff/checkCode`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ code: ticketCode, token: accessToken })
      });

      if (!response.ok) {
        const errorData = await response.json();
        setLoading(false);
        alert(`Error fetching tickets Ask us for help!`);
        return;
      }

      const data = await response.json();
      window.open(`${window.location.origin}/staff/print-ticket/${ticketCode}`, '_blank');
      setLoading(false);
      setMode(0); // Reset to initial mode after successful ticket retrieval`
    }
    catch (error) {
      setLoading(false);
      alert('Error fetching tickets:', error);
    }
  }

  return (
    <div className="flex flex-col justify-center items-center h-screen">
      {loading && <div className='absolute left-0 top-0 right-0 bottom-0 bg-black bg-opacity-50'><LoadingElement /></div>}
      {mode === 0 && (<><h1 className="text-4xl font-bold">Self Kiosk Mode</h1>
        <h2>Online Tickets Reservations</h2>
        <div className="flex justify-center items-center w-1/2 gap-4 mt-8">
          <button className="rounded-2xl bg-tertiary w-50 h-50 flex flex-col justify-center items-center text-white hover:bg-gray-700 hover:cursor-pointer transition-all" onClick={() => setMode(1)}>
            <FontAwesomeIcon icon={faCamera} size="4x" />
            <p className="text-3xl font-bold">Scan QR Code</p>
          </button>
          <button className="rounded-2xl bg-tertiary w-50 h-50 flex flex-col justify-center items-center text-white hover:bg-gray-700 hover:cursor-pointer transition-all" onClick={() => setMode(2)}>
            <FontAwesomeIcon icon={faKeyboard} size="4x" />
            <p className="text-3xl font-bold">Manual Input</p>
          </button>
        </div>
      </>)}
      {mode === 1 && (<>
        <div className="w-1/2 h-1/2 flex flex-col items-center justify-center gap-4">
          <h2 className="text-3xl font-bold">Scan QR Code</h2>
          <Scanner onScan={(result) => { handleScan(result); }} />
        </div>

      </>)}
      {mode === 2 && (<>
        <form action="" className="w-1/2 h-1/2 flex flex-col items-center justify-center gap-4" onSubmit={handleManualInput}>
          <h2 className="text-3xl font-bold">Enter Ticket Code</h2>
          <input type="text" name="ticketCode" placeholder="Enter Ticket Code" className="border-2 border-gray-300 rounded-lg p-2 w-1/2 text-center" onInput={uppercaseFunciton} minLength="10" maxLength="10" />
          <button className="rounded-2xl bg-tertiary py-4 w-50 flex flex-col justify-center items-center text-white hover:bg-gray-700 hover:cursor-pointer transition-all" type="submit">
            <p className="text-xl font-bold">Get Tickets</p>
          </button>
        </form>
      </>)}

      {mode !== 0 && (<button className="rounded-2xl bg-red-700 py-4 w-50 flex flex-col justify-center items-center text-white hover:bg-gray-900 hover:cursor-pointer transition-all mt-8" onClick={() => setMode(0)}>
        <p className="text-3xl font-bold">Back</p>
      </button>)}
    </div>
  );
}