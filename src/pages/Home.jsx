import { useState } from 'react';
import clubPicture from '../assets/what_is_club_impz.webp';
import LeavingDialog from '../components/LeavingDialog/LeavingDialog.jsx';
import { impPicture } from '../lib/wallet.js';
import { LINKS } from '../siteLinks.js';
import usePageTitle from './usePageTitle.js';
import './Home.css';

// Where the buttons go. Each one opens the "Leaving Club Impz" pop-up first, then a new tab.
const GAME = { name: 'the Club Impz game', href: LINKS.play };
const DISCORD = { name: 'Discord', href: LINKS.discord };
const OPENSEA = { name: 'OpenSea', href: LINKS.collection };

// Real Impz from the collection. Every visitor first sees these nine, picked for a mix of
// backgrounds, hair, wings, outfits and eyes.
const FIRST_REAL_IMPS = [1, 3, 4, 30, 59, 73, 148, 160, 783];
const LAST_IMP = 2222;

// Nine different Impz from 1 to 2,222, none of them from the nine on show now.
function nextImps(shown) {
  const picked = new Set();
  while (picked.size < 9) {
    const id = 1 + Math.floor(Math.random() * LAST_IMP);
    if (!shown.includes(id)) picked.add(id);
  }
  return [...picked];
}

function TraitMixer() {
  const [imps, setImps] = useState(FIRST_REAL_IMPS);
  return (
    <div className="mixer">
      <ul className="mixer__grid" aria-label="Nine Impz from the collection">
        {imps.map(id => (
          <li key={id}>
            <img className="mixer__tile rounded-corners" src={impPicture(id)} alt={`Imp #${id}`} width="64" height="64" />
          </li>
        ))}
      </ul>
      <div className="mixer__bar">
        <button type="button" className="button button--dark rounded-corners" onClick={() => setImps(nextImps(imps))}>
          Show more Imps
        </button>
        <p className="mixer__note">These are real Imps from the collection of 2,222.</p>
      </div>
    </div>
  );
}

export default function Home() {
  usePageTitle('Club Impz');
  const [leaving, setLeaving] = useState(null); // the link the visitor picked, shown in the pop-up first
  return (
    <div className="home">
      <section className="hero">
        <div className="hero__inner">
          <h1 className="hero__title">Club <br />Impz</h1>
          <div className="hero__buttons">
            <button type="button" className="button button--light rounded-corners" onClick={() => setLeaving(GAME)}>Start Playing</button>
            <button type="button" className="button button--dark rounded-corners" onClick={() => setLeaving(DISCORD)}>Join the Community</button>
            <button type="button" className="button button--dark rounded-corners" onClick={() => setLeaving(OPENSEA)}>View Collection</button>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="about-title">
        <div className="section__inner">
          <img className="club-picture rounded-corners" src={clubPicture} width="1672" height="941"
            alt="A green imp and a blue imp shaking hands at sunset" />
          <div className="section__text">
            <h2 id="about-title">What is Club Impz?</h2>
            <p>
              Club Impz is a social gaming platform for the Implingz collection. It’s a place for
              the community to grow, with fun games to play, prizes to win and friends to make along the way.
            </p>
            <button type="button" className="button button--brand rounded-corners" onClick={() => setLeaving(DISCORD)}>Join the Community</button>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="collection-title">
        <div className="section__inner section__inner--flipped">
          <TraitMixer />
          <div className="section__text">
            <h2 id="collection-title">The Imp Collection</h2>
            <p>
              Meet the Implingz: 2,222 imps, each randomly generated from a wide mix of traits and first
              brought to life as pixel art. The collection launched as a free mint on Robinhood Chain
              through OpenSea.
            </p>
            <button type="button" className="button button--brand rounded-corners" onClick={() => setLeaving(OPENSEA)}>View Collection</button>
          </div>
        </div>
      </section>

      <LeavingDialog link={leaving} onClose={() => setLeaving(null)} />
    </div>
  );
}
