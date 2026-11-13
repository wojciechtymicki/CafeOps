import { useEffect, useState } from 'react';
import { RecipeApp } from './recipes/RecipeApp';
import Specimen from './specimen/Specimen';

// #/specimen shows the design-system specimen; everything else is the recipe page.
export default function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const on = () => setHash(location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash.startsWith('#/specimen') ? <Specimen /> : <RecipeApp />;
}
