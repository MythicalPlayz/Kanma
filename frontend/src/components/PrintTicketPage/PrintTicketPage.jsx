import React, { useEffect, useRef, useState } from 'react';
import styles from './PrintTicketPage.module.css';
import { ReactQRCode } from '@lglab/react-qr-code';
import { useParams } from 'react-router-dom';
import { getAccountContext } from '../../contexts/AccountContext';

export default function PrintTicketPage() {

  const { code } = useParams();
  var { accessToken, setAccessToken } = getAccountContext();
  const [ticketData, setTicketData] = useState(null);
  const [fetched, setFetched] = useState(false);
  const [firstRender, setFirstRender] = useState(true);
  const [formattedTime, setFormattedTime] = useState('');

  const fetchTicketData = async () => {
    const token = accessToken || localStorage.getItem('accountToken');
    try {
      const response = await fetch(`/api/staff/getbookingfromcode/${code}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });
      if (!response.ok) {
        throw new Error('Failed to fetch ticket data');
      }
      const data = await response.json();
      console.log('Fetched ticket data:', data);
      setTicketData(data);
      setFormattedTime(new Date(data.showtime.startTime).toLocaleString("en-gb", {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }));
      setFetched(true);
    } catch (error) {
      console.error('Error fetching ticket data:', error);
    }
  };

  useEffect(() => {
    fetchTicketData();
  }, [code]);

  useEffect(() => {
    if (fetched && ticketData) {
      if (firstRender) {
        window.print();
        setFirstRender(false);
      }
    }
  }, [fetched, ticketData, firstRender]);

  useEffect(() => {
    const handleAfterPrint = () => {
      window.close();
    };

    window.addEventListener("afterprint", handleAfterPrint);
    return () => window.removeEventListener("afterprint", handleAfterPrint);
  }, []);


  return (
    <div className={styles.printBatch}>
      {ticketData && ticketData.seats.map((seat) => (
        <div key={seat.seatCode} className={`${styles.ticketSheet} bg-white flex flex-col items-start justify-start`}>
          <div className="w-full h-full relative">
            <div className="absolute top-0 right-[28mm] h-full border-0 border-l-4 border-dashed border-gray-200" />
            <div className="w-full h-[11mm] bg-secondary text-white flex items-center justify-start">
              <span className="text-lg font-bold ms-8">KANMA CINEMAS</span>
            </div>
            <div className="flex items-center h-[40mm] w-full p-4">
              <div className="flex flex-col items-start justify-center w-1/2 gap-2 h-full">
                <span className="text-sm font-bold">{ticketData.showtime.movie.titleEN}</span>
                <span className="text-sm">{ticketData.showtime.cinema.nameEN}</span>
                <span className="text-sm">{formattedTime}</span>
                <span className="text-sm">{ticketData.showtime.screen.nameEN}</span>
              </div>
              <div className="flex flex-col items-center justify-between gap-4 w-1/4 h-full">
                <div className="w-[10mm] h-[10mm] bg-tertiary rounded flex items-center justify-center">
                  <p className="text-white font-bold text-xl">{seat.seatCode}</p>
                </div>
                <div className="w-[30mm] rounded flex items-center justify-center">
                  <ReactQRCode value={`${ticketData.code}:${seat.seatCode}`} size={64} />
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}