import { memo, useCallback, useDeferredValue, useMemo, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon, Search01Icon } from '@hugeicons/core-free-icons';
import Dialog from '../components/Dialog/Dialog.jsx';
import TraitGroup from '../components/TraitGroup/TraitGroup.jsx';
import { TRAITS } from '../lib/impTraits.js';
import { impPicture } from '../lib/wallet.js';
import ROWS from '../../api/metadata/traits.json'; // the file OpenSea's details come from: one row per Imp, in order
import './Models.css'; // the filter bar is shared with the 3D Models page
import './ImpCollection.css';

const TRAIT_NAMES = ['Background', 'Body', 'Head', 'Back', 'Clothing', 'Eyes', 'Tier']; // order of each row
const IMPS = ROWS.map((traits, i) => ({ id: i + 1, traits }));

// Ticks in one group mean "any of these"; different groups must all match.
function findImps(number, picked) {
  const groups = Object.entries(picked).filter(([, names]) => names.length);
  return IMPS.filter(({ id, traits }) =>
    String(id).startsWith(number) && groups.every(([group, names]) => names.includes(traits[TRAIT_NAMES.indexOf(group)])));
}

// Kept separate so opening a pop-up or typing doesn't redraw 2,222 pictures.
const Grid = memo(function Grid({ imps, onChoose }) {
  return (
    <ul className="collection__grid">
      {imps.map(({ id, traits }) => (
        <li key={id}>
          <button type="button" className="collection__imp" data-id={id} onClick={() => onChoose(id)}>
            <img src={impPicture(id)} alt="" width="64" height="64" loading="lazy" decoding="async" />
            <span className="collection__name"><span className="visually-hidden">Impling </span>#{id}</span>
            <span className="collection__tier">{traits.at(-1)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
});

export default function ImpCollection() {
  const [number, setNumber] = useState('');
  const [picked, setPicked] = useState({}); // { Body: ['Green'] }
  const [traitsOpen, setTraitsOpen] = useState(false); // phones only: wider screens always show the traits
  const [chosen, setChosen] = useState(null); // number of the Imp in the pop-up
  const close = useCallback(() => setChosen(null), []);

  const toggle = (group, name) => setPicked(old => {
    const names = old[group] ?? [];
    return { ...old, [group]: names.includes(name) ? names.filter(n => n !== name) : [...names, name] };
  });
  const filtering = number !== '' || Object.values(picked).flat().length > 0;
  const clear = () => { setNumber(''); setPicked({}); };
  const found = useMemo(() => findImps(number, picked), [number, picked]);
  const shown = useDeferredValue(found); // typing stays quick while the grid catches up

  return (
    <>
      <div className="models collection">
        <aside className="models__filters" aria-label="Filters">
          <h1>Implingz Collection</h1>
          <label className="models__label" htmlFor="collection-number">Imp number</label>
          <div className="models__search">
            <HugeiconsIcon icon={Search01Icon} size={18} aria-hidden="true" />
            <input
              id="collection-number" type="text" inputMode="numeric" autoComplete="off" maxLength={4} placeholder="1 to 2222"
              value={number} onChange={event => setNumber(event.target.value.replace(/\D/g, ''))}
            />
          </div>

          <div className="models__traits-head">
            <h2>Traits</h2>
            {filtering && <button type="button" className="models__clear" onClick={clear}>Clear all</button>}
            <button type="button" className="models__toggle" aria-expanded={traitsOpen} aria-controls="collection-traits" onClick={() => setTraitsOpen(open => !open)}>
              {traitsOpen ? 'Hide' : 'Show'}<span className="visually-hidden"> traits</span>
            </button>
          </div>
          <div id="collection-traits" className="models__traits" data-open={traitsOpen || undefined}>
            {Object.keys(TRAITS).map(group => <TraitGroup key={group} group={group} picked={picked[group] ?? []} onToggle={toggle} />)}
          </div>
        </aside>

        <section aria-label="Impz">
          <p className="collection__total" role="status">{found.length.toLocaleString()} {found.length === 1 ? 'Imp' : 'Impz'}</p>
          {found.length > 0
            ? <Grid imps={shown} onChoose={setChosen} />
            : <p className="collection__empty">No Impz match these filters.</p>}
        </section>
      </div>

      <Dialog open={chosen !== null} onClose={close} labelledBy="collection-chosen">
        {chosen !== null && (
          <>
            <button type="button" className="dialog__close" aria-label="Close" onClick={close}>
              <HugeiconsIcon icon={Cancel01Icon} size={20} aria-hidden="true" />
            </button>
            <h2 id="collection-chosen" className="dialog__title">IMPLINGZ #{chosen}</h2>
            <img className="collection__big" src={impPicture(chosen)} alt={`Picture of Impling number ${chosen}`} width="64" height="64" />
            <dl className="collection__traits">
              {TRAIT_NAMES.map((name, i) => <div key={name}><dt>{name}</dt><dd>{IMPS[chosen - 1].traits[i]}</dd></div>)}
            </dl>
          </>
        )}
      </Dialog>
    </>
  );
}
