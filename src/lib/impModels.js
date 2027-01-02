import greenImp from '../assets/models/green_imp.glb?url';
import blueImp from '../assets/models/blue_imp.glb?url';
import cyanImp from '../assets/models/cyan_imp.glb?url';
import khakiImp from '../assets/models/khaki_imp.glb?url';
import pinkImp from '../assets/models/pink_imp.glb?url';
import purpleImp from '../assets/models/purple_imp.glb?url';
import redImp from '../assets/models/red_imp.glb?url';
import silverImp from '../assets/models/silver_imp.glb?url';
import fireCapImp from '../assets/models/fire_cap_imp.glb?url';

// The 3D models we have so far. Add a new one here and the filters can find it.
// "number" is a test number for the search box, not the Imp's real number in the collection. Body colours have none.
// When several match, the first one is shown, so the plain bodies come before Impz wearing traits.
export const MODELS = [
  { number: 1, file: greenImp, alt: 'Green Imp with cream horns and purple eyes', traits: { Body: 'Green' } },
  { file: blueImp, alt: 'Blue Imp with cream horns and purple eyes', traits: { Body: 'Blue' } },
  { file: cyanImp, alt: 'Cyan Imp with cream horns and purple eyes', traits: { Body: 'Cyan' } },
  { file: khakiImp, alt: 'Khaki Imp with cream horns and purple eyes', traits: { Body: 'Khaki' } },
  { file: pinkImp, alt: 'Pink Imp with cream horns and purple eyes', traits: { Body: 'Pink' } },
  { file: purpleImp, alt: 'Purple Imp with cream horns and purple eyes', traits: { Body: 'Purple' } },
  { file: redImp, alt: 'Red Imp with cream horns and purple eyes', traits: { Body: 'Red' } },
  { file: silverImp, alt: 'Silver Imp with cream horns and purple eyes', traits: { Body: 'Silver' } },
  { number: 2, file: fireCapImp, alt: 'Pink Imp with a flaming orange cap, 3D glasses and silver chest armour', traits: { Body: 'Pink' } },
];

const bodyOrder = (picked, model) => (picked.Body ?? []).indexOf(model.traits.Body);

// picked: { Body: ['Green'], … }. Like OpenSea: any of the ticks within a group, and every group must match.
// The body ticked last comes first, so a new tick always changes the Imp on screen.
export const findModels = (number, picked) => MODELS.filter(model =>
  (number === '' || model.number === Number(number)) &&
  Object.entries(picked).every(([group, names]) => names.length === 0 || names.includes(model.traits[group])))
  .sort((a, b) => bodyOrder(picked, b) - bodyOrder(picked, a));
