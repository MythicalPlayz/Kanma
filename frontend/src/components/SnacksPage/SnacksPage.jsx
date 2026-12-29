import styles from './SnacksPage.module.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBowlFood, faPlay, faHotdog, faBlender, faCandyCane, faMugHot, faSnowflake } from '@fortawesome/free-solid-svg-icons';
import { useLanguage } from '../../contexts/LanguageContext';
import { useEffect, useState } from 'react';
import LoadingElement from '../LoadingElement/LoadingElement';
import ErrorElement from '../ErrorElement/ErrorElement';

  const fontAwesomeIcons = {
    "faBowlFood": faBowlFood,
    "faPlay": faPlay,
    "faHotdog": faHotdog,
    "faBlender": faBlender,
    "faCandyCane": faCandyCane,
    "faMugHot": faMugHot,
    "faSnowflake": faSnowflake
  };

export default function SnacksPage() {

  const [snacks, setSnacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchSnacks = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/snacks');
      const data = await response.json();
      setSnacks(data);
      console.log('Fetched snacks:', data);
    } catch (error) {
      console.error('Error fetching snacks:', error);
      setError(true);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSnacks();
  }, []);

  const { lang } = useLanguage();

  return (
    <div className="w-5/6 lg:w-3/4 mx-auto min-h-screen flex flex-col justify-start items-start gap-4 px-8 py-4 my-8" >
      <div className="w-full p-4 flex justify-center items-center gap-4">
        <FontAwesomeIcon icon={faBowlFood} size='3x' />
        <h2 className='font-bold text-5xl'>Snacks</h2>
        <FontAwesomeIcon icon={faBowlFood} size='3x' />
      </div>
      <div className="flex flex-col gap-8 justify-start items-start max-w-7xl mx-auto w-full">
        {loading && <LoadingElement/>}
        {error && <ErrorElement/>}
        {!loading && !error && snacks.map((items, index) => (
          <div key={index} className="flex flex-col gap-4">
            <div className="flex justify-start items-center gap-2 w-full">
              <FontAwesomeIcon icon={fontAwesomeIcons[items.category.faIcon]} size='xl' />
              <h3 className='font-bold text-3xl'>{lang === 'en' ? items.category.nameEN : items.category.nameAR}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
              {items.snacks.map((item, itemIndex) => (
                <div key={itemIndex} className="flex flex-col gap-2 justify-start items-start p-4 border-tertiary border-4 bg-secondary rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                  <img src={item.image} alt={lang === 'en' ? item.nameEN : item.nameAR} className="w-full h-50 object-cover rounded-lg" />
                  <h4 className='font-bold text-xl'>{lang === 'en' ? item.nameEN : item.nameAR}</h4>
                  <p className='text-lg font-semibold'>{lang === 'en' ? `EGP ${item.price.toFixed(2)}` : `${item.price.toFixed(2)} جنيه`}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div >
  );
}