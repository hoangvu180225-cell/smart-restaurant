import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import MenuSection from '../components/MenuSection';
import DiningSpaces from '../components/DiningSpaces';
import FloorPlansCarousel from '../components/FloorPlansCarousel';
import ReservationSection from '../components/ReservationSection';
import MemberPrivileges from '../components/MemberPrivileges';
import Footer from '../components/Footer';
import { useRestaurant, AREAS } from '../context/RestaurantContext';

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

export default function HomePage() {
  const { websiteConfig } = useRestaurant();
  const [area, setArea] = useState(AREAS[0]);
  const [table, setTable] = useState(null);
  const [selectedMenu, setSelectedMenu] = useState('');

  const showMap = websiteConfig?.showFloorMapOnHome !== false;
  const allowPickTable = Boolean(websiteConfig?.allowPickTableOnMap);

  const changeArea = (a) => {
    setArea(a);
    if (table && table.area !== a) setTable(null);
  };

  return (
    <div className="homepage-wrapper">
      <Navbar onBookClick={() => scrollTo('dat-ban')} />

      <main>
        <Hero onBookClick={() => scrollTo('dat-ban')} />

        <MenuSection onSelectMenuToBook={(name) => { setSelectedMenu(name); scrollTo('dat-ban'); }} />

        <DiningSpaces onSelectSpace={(a) => { changeArea(a); scrollTo(showMap ? 'floor-plans' : 'dat-ban'); }} />

        {showMap && (
          <FloorPlansCarousel
            area={area}
            onAreaChange={changeArea}
            selectedTableId={allowPickTable ? table?.id : undefined}
            onPickTable={allowPickTable ? (t) => { setTable(t); scrollTo('dat-ban'); } : undefined}
          />
        )}

        <ReservationSection
          table={allowPickTable ? table : null}
          onSelectTable={allowPickTable ? setTable : undefined}
          onClearTable={() => setTable(null)}
          preselectedMenu={selectedMenu}
        />

        <MemberPrivileges />
      </main>

      <Footer />
    </div>
  );
}
