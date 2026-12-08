import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import MenuSection from '../components/MenuSection';
import DiningSpaces from '../components/DiningSpaces';
import FloorPlansCarousel from '../components/FloorPlansCarousel';
import ReservationSection from '../components/ReservationSection';
import MemberPrivileges from '../components/MemberPrivileges';
import Footer from '../components/Footer';
import { AREAS } from '../context/RestaurantContext';

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

export default function HomePage() {
  const [area, setArea] = useState(AREAS[0]);
  const [table, setTable] = useState(null);
  const [selectedMenu, setSelectedMenu] = useState('');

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

        <DiningSpaces onSelectSpace={(a) => { changeArea(a); scrollTo('floor-plans'); }} />

        <FloorPlansCarousel
          area={area}
          onAreaChange={changeArea}
          selectedTableId={table?.id}
          onPickTable={(t) => { setTable(t); scrollTo('dat-ban'); }}
        />

        <ReservationSection
          area={area}
          onAreaChange={changeArea}
          table={table}
          onClearTable={() => setTable(null)}
          preselectedMenu={selectedMenu}
        />

        <MemberPrivileges />
      </main>

      <Footer />
    </div>
  );
}
