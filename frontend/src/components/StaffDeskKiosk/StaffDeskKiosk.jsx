import React, { useEffect, useState } from 'react';
import styles from './StaffDeskKiosk.module.css';
import { getAccountContext } from '../../contexts/AccountContext';
import { useNavigate } from 'react-router-dom';
import LoadingElement from '../LoadingElement/LoadingElement';
import ErrorElement from '../ErrorElement/ErrorElement';
import { faTicket } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { socket } from '../../socket.js';

export default function StaffDeskKiosk() {

  // ok so we need the following things for the kiosk:
  // system that checks if staff can acess this and see which cinemas he can access -D
  // system that updates the movie and time upon value change -D
  // system that loads the booked seats -D
  // system that communicates with socket.io -D
  // system that updates the time -D
  // system for actual booking -D

  var { accessToken, setAccessToken } = getAccountContext();
  const NavigateTo = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loading2, setLoading2] = useState(false);
  const [error, setError] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString("en-GB", { "hour12": true }));

  const [cinemaOptions, setCinemaOptions] = useState([]);
  const [movieOptions, setMovieOptions] = useState([]);
  const [selectedCinema, setSelectedCinema] = useState("");
  const [selectedMovie, setSelectedMovie] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  const [showtimeData, setShowtimeData] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [seatTypes, setSeatTypes] = useState({});

  const [selectedSeats, setSelectedSeats] = useState([]);
  const [seatsLoaded, setSeatsLoaded] = useState(false);
  const [confirmPage, setConfirmPage] = useState(false);

  // time updating
  useEffect(() => {
    const a = setInterval(() => {
      const date = new Date().toLocaleTimeString("en-GB", { "hour12": true });
      setCurrentTime(date);
    }, 1000)
    return () => clearInterval(a);
  }, []);

  const loadSessionData = async () => {
    setLoading(true);
    setError(false);
    const token = accessToken || localStorage.getItem('accountToken');
    if (!token)
      NavigateTo("/staff/login");
    const response = await fetch('/api/staff/kiosk', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token }),
    });
    const isOk = response.ok;
    if (!isOk)
      throw new Error('Session check failed');
    const data = await response.json();
    console.log(data);
    setCinemaOptions(data.cinemas);
    setMovieOptions(data.movies);

    const cinema = data.cinemas[0].id;
    const movie = (data.movies) ? Object.entries(data.movies[cinema])[0][0] : null;
    const time = (data.movies) ? data.movies[cinema][movie].times[0].showtimeId : null;
    setSelectedCinema(cinema);
    setSelectedMovie(movie);
    setSelectedTime(time);
    setLoading(false);
  }

  useEffect(() => {
    loadSessionData();
  }, []);

  const handleCinemaChange = (e) => {
    const cinemaId = e.target.value;
    setSelectedCinema(cinemaId);
    if (movieOptions[cinemaId]) {
      const movieId = Object.keys(movieOptions[cinemaId])[0];
      setSelectedMovie(movieId);
      if (movieOptions[cinemaId][movieId].times.length > 0) {
        const timeId = movieOptions[cinemaId][movieId].times[0].showtimeId;
        setSelectedTime(timeId);
      }
    }
  };

  const handleMovieChange = (e) => {
    const movieId = e.target.value;
    setSelectedMovie(movieId);
    console.log(movieId);
    if (movieOptions[selectedCinema] && movieOptions[selectedCinema][movieId] && movieOptions[selectedCinema][movieId].times.length > 0) {
      const timeId = movieOptions[selectedCinema][movieId].times[0].showtimeId;
      setSelectedTime(timeId);
    }
  };

  const handleTimeChange = (e) => {
    const timeId = e.target.value;
    setSelectedTime(timeId);
  }

  const handleLoadShowtimeData = async () => {
    setLoading2(true);
    setSeatsLoaded(false);
    const response = await fetch('/api/staff/loadshowtime', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ showtimeId: selectedTime }),
    });
    const isOk = response.ok;
    if (!isOk) {
      throw new Error('Failed to load showtime data');
    }
    const data = await response.json();
    setShowtimeData(data.showtime);

    // we format booked seats from [{id,seatCode}] to [seatCode]
    const formattedBookedSeats = data.bookedSeats.map(seat => seat.seatCode);
    setBookedSeats(formattedBookedSeats);

    // we format seat types from [{nameEN,code,price,seatColor}] to code: {price:, color: };
    let formattedSeatTypes = {};
    data.seatTypes.forEach((seatType) => {
      formattedSeatTypes[seatType.code] = {
        price: seatType.price,
        color: seatType.seatColor
      };
    });
    setSeatTypes(formattedSeatTypes);
    console.log(data);
    setLoading2(false);
    setSeatsLoaded(true);
  }

  useEffect(() => {
    if (selectedCinema && selectedMovie && selectedTime) {
      handleLoadShowtimeData();
      setSelectedSeats([]); // Clear selected seats when changing cinema, movie, or time
    }
  }, [selectedCinema, selectedMovie, selectedTime]);

  const handleSeatClick = (seatCode, seatType) => {
    const isSelected = selectedSeats.some(seat => seat.seatCode === seatCode);
    if (isSelected) {
      setSelectedSeats(selectedSeats.filter(seat => seat.seatCode !== seatCode));
    } else {
      setSelectedSeats([...selectedSeats, { seatCode, seatType }]);
    }
    console.log(selectedSeats);
  };

  const handleConfirmBooking = async () => {
    // // Here you would typically send the booking data to your backend
    // console.log("Booking confirmed for seats:", selectedSeats);
    // setConfirmPage(false);
    // setSelectedSeats([]);
    setLoading(true);
    try {
      const response = await fetch('/api/staff/bookseats', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          showtimeId: selectedTime,
          seats: selectedSeats.map(seat => ({
            seatCode: seat.seatCode,
            seatType: seat.seatType
          })),
          token: accessToken,
          socketId: socket.id
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to confirm booking');
      }
      const data = await response.json();
      console.log('Booking confirmed:', data);
      const code = data.bookingCode;
      window.open(`${window.location.origin}/staff/print-ticket/${code}`, '_blank');
      // window.alert('Booking confirmed successfully!');
      
      setConfirmPage(false);
      setSelectedSeats([]);
      handleLoadShowtimeData(); // Refresh the showtime data to reflect the new bookings

    } catch (error) {
      console.error('Error confirming booking:', error);
      window.alert('Error confirming booking. Please try again.');
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    if (!selectedTime || !seatsLoaded) return;

    // server joins room `showtime_${showtimeId}` -> "showtime_123"

    const onConnect = () => {
      console.log("Socket connected! ID:", socket.id);
      socket.emit("join_showtime_room", selectedTime);
    };

    const onSeatsUpdated = (data) => {
      console.log("Raw seats_updated payload:", data);

      const { action, showtimeId: eventShowtimeId, seats, socketId } = data || {};
      if (String(eventShowtimeId) !== String(selectedTime)) return;

      // Check if the event is from the current user
      const isSelf = Boolean(socketId && socket.id && socketId === socket.id);
      if (isSelf) {
        console.log("Ignoring seats_updated event from self:", data);
        return;
      }

      if (action === "book") {
        console.log(`Broadcast: seats BOOKED for showtime ${eventShowtimeId}:`, seats);

        // get the filtered selectedSeats that are in the seats array
        const bookedSelectedSeats = selectedSeats.filter((seat) => seats.includes(seat.seatCode));

        if (bookedSelectedSeats.length > 0) {
          console.log("Some of your selected seats have been booked by another user:", bookedSelectedSeats);
        }

        // Remove any of these seats from the selectedSeats state if they were selected
        setSelectedSeats((prevSelectedSeats) =>
          prevSelectedSeats.filter((seat) => !seats.includes(seat.seatCode))
        );
        console.log(bookedSeats);
        setBookedSeats((prev) => Array.from(new Set([...prev, ...seats])));
      } else if (action === "release") {
        console.log(`Broadcast: seats RELEASED for showtime ${eventShowtimeId}:`, seats);

        const released = new Set(Array.isArray(seats) ? seats : []);
        setBookedSeats((prev) => prev.filter((seat) => !released.has(seat)));
      } else {
        console.log("Broadcast: unknown action:", action, data);
      }
    };

    // If already connected when showtimeId changes, join the new room immediately
    if (socket.connected) {
      onConnect();
    }

    socket.on("connect", onConnect);
    socket.on("seats_updated", onSeatsUpdated);

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.emit("leave_showtime_room", selectedTime);
      socket.off("connect", onConnect);
      socket.off("seats_updated", onSeatsUpdated);
      socket.disconnect();
    };
  }, [selectedTime, seatsLoaded]);

  return (
    <>
      <div className="bg-primary w-full h-full absolute left-0 top-0 right-0 bottom-0 flex gap-4">
        {loading && <LoadingElement />}
        <div className='absolute right-5 top-5 bg-secondary p-4 text-white rounded-2xl uppercase'>{currentTime}</div>
        <div className="w-1/4 h-full flex flex-col items-start justify-center relative p-4">
          <div className="absolute bg-gray-200 w-0.5 h-4/5 rounded right-0"></div>
          <div className="overflow-hidden rounded-xl w-5/6 mx-auto border-tertiary border-2 bg-white">
            <img src={selectedMovie ? movieOptions[selectedCinema]?.[selectedMovie]?.movieCover : "https://placehold.co/600x900?text=Loading"} alt="Movie Poster" className="aspect-2/3 w-full" />
          </div>
          <div className="w-full flex flex-col items-start justify-center p-2 gap-2 mt-4 text-white">
            <h1>Cinema:</h1>
            {cinemaOptions.length == 1 &&
              <select name="cinemaSelect" id="cinemaSelect" className="w-full p-2 rounded text-black bg-white disabled:cursor-not-allowed disabled:text-gray-500" disabled={true}>
                <option value={cinemaOptions[0].id}>{cinemaOptions[0].name}</option>
              </select>
            }
            {cinemaOptions.length > 1 &&
              <select name="cinemaSelect" id="cinemaSelect" className="w-full p-2 rounded text-black bg-white" onChange={handleCinemaChange}>
                {cinemaOptions.map((cinema) => (<option key={cinema.id} value={cinema.id}>{cinema.name}</option>))}
              </select>
            }
            <h1>Movie:</h1>
            {selectedCinema && movieOptions && movieOptions[selectedCinema] &&
              <select name="movieSelect" id="movieSelect" className="w-full p-2 rounded text-black bg-white" onChange={handleMovieChange}>
                {Object.values(movieOptions?.[selectedCinema]).map((movie) => (
                  <option key={movie.movieId} value={movie.movieId}>{movie.movieName}</option>
                ))}
              </select>
            }
            <h1>Time:</h1>
            <select name="timeSelect" id="timeSelect" className="w-full p-2 rounded text-black bg-white" onChange={handleTimeChange}>
              {selectedCinema && selectedMovie && movieOptions[selectedCinema] && movieOptions[selectedCinema][selectedMovie] && movieOptions[selectedCinema][selectedMovie].times.map((time) => (
                <option key={time.showtimeId} value={time.showtimeId}>{new Date(time.startTime).toLocaleTimeString("en-GB", { "day": "numeric", "month": "short", "hour12": true })}, {time.screen}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="w-3/4 h-full flex flex-col justify-center items-center p-4  gap-8">
          {loading2 && <p>Loading...</p>}
          {!loading2 && !showtimeData && <p className="text-white">No showtime data available.</p>}
          {showtimeData && <>
            <p className="w-full h-8 bg-black text-center text-white font-bold flex items-center justify-center">Screen</p>
            {showtimeData.screen && showtimeData.screen.seatLayout.map((row, rowIndex) => {
              const rowLetter = String.fromCharCode(65 + rowIndex);

              return (
                <div key={rowIndex} className="flex gap-8 w-full mx-auto justify-center relative" dir="ltr">
                  {row.row.map((seats, blockIndex) => {
                    // Calculate the starting seat number by adding all seats before this section
                    const startNumber = row.row
                      .slice(0, blockIndex)
                      .reduce((sum, count) => sum + count, 0);

                    const seatType = row.seatType;
                    return (
                      <div key={blockIndex} className="flex gap-4">
                        {Array.from({ length: seats }).map((_, seatIdx) => {
                          const seatNumber = startNumber + seatIdx + 1;
                          const seatCode = `${rowLetter}${seatNumber}`;
                          const seatClass = seatTypes[seatType]?.color || 'bg-gray-500';
                          const isSelected = selectedSeats.some(seat => seat.seatCode === seatCode);
                          const seatClassName = seatClass;
                          const isBooked = bookedSeats.includes(seatCode);

                          return (
                            <button
                              key={seatCode}
                              id={seatCode}
                              type="button"
                              disabled={isBooked}
                              className={`p-4 w-12 flex justify-center items-center text-white text-sm ${isBooked
                                ? "bg-gray-500 cursor-not-allowed opacity-75"
                                : isSelected
                                  ? "bg-yellow-600 cursor-pointer hover:bg-amber-500"
                                  : `${seatClassName} cursor-pointer hover:bg-amber-500`
                                }`}
                              onClick={() => {
                                if (!isBooked) handleSeatClick(seatCode, seatType);
                              }}
                            >
                              {isBooked ? "X" : seatCode}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}

                  {/* Row Letter on the left */}
                  <div className="absolute top-3 left-0 font-bold text-white">{rowLetter}</div>
                </div>
              );
            })}

          </>}
        </div>
        {selectedSeats.length > 0 && (
          <button className="absolute bottom-5 right-5 bg-tertiary flex justify-center items-center p-4 rounded-lg text-white hover:bg-amber-500 hover:cursor-pointer transition-all" onClick={() => setConfirmPage(true)}>
            <FontAwesomeIcon icon={faTicket} size="lg"></FontAwesomeIcon>
          </button>
        )}
      </div>
      {confirmPage && <div className="absolute top-0 left-0 w-full h-full bg-gray-500/80 flex justify-center items-center">
        <div className="absolute top-8 bottom-8 left-8 right-8 bg-tertiary grid grid-cols-2 gap-4 p-8 text-white rounded-2xl">
          <div>
            <h2 className="text-3xl font-bold">Confirm Booking</h2>
            <h2 className='text-xl my-2'>Cinema: {cinemaOptions.filter(cinema => cinema.id === selectedCinema)[0]?.name}</h2>
            <h2 className='text-xl my-2'>Movie: {movieOptions[selectedCinema][selectedMovie]?.movieName}</h2>
            <h2 className='text-xl my-2'>Showtime: {new Date(movieOptions[selectedCinema] && movieOptions[selectedCinema][selectedMovie] && movieOptions[selectedCinema][selectedMovie].times.filter(time => time.showtimeId === selectedTime)[0].startTime).toLocaleTimeString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true })}</h2>
            <h2 className='text-2xl my-4'>Selected Seats:</h2>
            {selectedSeats.map((seat, index) => (
              <p key={index} className='text-lg my-2'>{seat.seatCode} - {seat.seatType} - {seatTypes[seat.seatType].price.toFixed(2)} EGP</p>
            ))}
          </div>
          <div className="bg-secondary w-full h-full rounded-2xl flex flex-col justify-center items-center gap-4 p-4">
            <h2 className="text-4xl font-bold">Total Price:</h2>
            <p className="text-4xl font-bold">{selectedSeats.reduce((total, seat) => total + seatTypes[seat.seatType].price, 0).toFixed(2)} EGP</p>
            <button className="bg-tertiary p-4 rounded-lg text-white hover:bg-amber-500 hover:cursor-pointer transition-all" onClick={handleConfirmBooking}>Confirm Booking</button>
            <button className="bg-red-500 p-4 rounded-lg text-red-300 font-bold hover:bg-gray-900 hover:cursor-pointer transition-all" onClick={() => setConfirmPage(false)}>Cancel Booking</button>
          </div>
        </div>
      </div>}
    </>

  );
}