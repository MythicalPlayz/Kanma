import React, { useEffect, useRef, useState } from 'react';
import styles from './PrintTicketPage.module.css';
import { ReactQRCode } from '@lglab/react-qr-code';
import { useParams } from 'react-router-dom';

export default function PrintTicketPage() {
  
  const { code } = useParams();

  const [ticketData, setTicketData] = useState(null);
  const [fetched, setFetched] = useState(false);
  const [firstRender, setFirstRender] = useState(true);
  const [formattedTime, setFormattedTime] = useState('');

  const fetchTicketData = async () => {
    try {
      const response = await fetch(`/api/staff/getbookingfromcode/${code}`);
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

  const ticket = {
    title: "Spider-Man: Across the Spider-Verse",
    location: "Vox Cinemas - Mall of Egypt",
    startTime: "2024-06-01T19:30:00Z",
    screen: "Screen 5",
    seats: ["D5", "D6", "D7"],
    bookingCode: code || "ABC123XYZ0",
  };


  return (
    <div className={styles.printBatch}>
      {ticketData && ticketData.seats.map((seat) => (
        <div
          key={seat.seatId}
          className={`${styles.ticketSheet} bg-white flex flex-col items-start justify-start`}
        >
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
                  <p className="text-white font-bold text-xl">{seat.seatId}</p>
                </div>
                <div className="w-[30mm] rounded flex items-center justify-center">
                  <ReactQRCode value={`${ticket.bookingCode}:${seat.seatId}`} size={64} />
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}