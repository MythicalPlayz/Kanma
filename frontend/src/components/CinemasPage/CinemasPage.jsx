import React from 'react';
import styles from './CinemasPage.module.css';
import { useLanguage } from '../../contexts/LanguageContext';
import translations from '../../lang/main.json';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useEffect } from 'react';
import LoadingElement from '../LoadingElement/LoadingElement';
import ErrorElement from '../ErrorElement/ErrorElement';

export default function CinemasPage() {

  const [cinemas, setCinemas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const fetchCinemas = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/cinemas');
      const data = await response.json();
      setCinemas(data);
      console.log('Fetched cinemas:', data);
    } catch (error) {
      console.error('Error fetching cinemas:', error);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCinemas();
  }, []);

  const { lang } = useLanguage();

  return (
    <div className="mx-auto w-5/6 lg:w-3/4 gap-16 my-8 min-h-screen max-w-7xl flex flex-col justify-start items-center">
      <h2 className="text-5xl font-bold">{translations.cinemas[lang]}</h2>
      <h3 className='font-bold text-2xl'>{lang === 'en' ? 'Find us on the map (Click on the image)' : 'ابحث عنّا على الخريطة (اضغط على الصورة)'}</h3>
      {loading && <LoadingElement />}
      {error && <ErrorElement />}
      { !loading && !error && (
        <div className='w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
          {cinemas.map((cinema, index) => (
            <Link key={index} to={cinema.googleMapsLink} target="_blank" rel="noopener noreferrer" className="flex flex-col gap-4 justify-start items-start p-4 border-tertiary border-4 bg-secondary rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
              <img src={cinema.image} alt={lang === 'en' ? cinema.nameEN : cinema.nameAR} className="w-full h-70 object-cover rounded-lg" />
              <h3 className='font-bold text-3xl text-white'>{lang === 'en' ? cinema.nameEN : cinema.nameAR}</h3>
              <p className='text-lg font-semibold text-white'>{lang === 'en' ? cinema.addressEN : cinema.addressAR}</p>
          </Link>
        ))}
      </div>)}
    </div>
  );
}