import React from 'react';
import { Header } from './components/Header/Header';
import { HeroAbout } from './components/HeroAbout/HeroAbout';
import { Skills } from './components/Skills/Skills';
import { Projects } from './components/Projects/Projects';
import { Contacts } from './components/Contacts/Contacts';
import { Footer } from './components/Footer/Footer';

export const App: React.FC = () => {
  return (
    <>
      <Header />
      <main>
        <HeroAbout />
        <Skills />
        <Projects />
        <Contacts />
      </main>
      <Footer />
    </>
  );
};

export default App;
