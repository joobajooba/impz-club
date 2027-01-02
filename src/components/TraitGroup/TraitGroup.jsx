import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { TRAITS } from '../../lib/impTraits.js';

// One folding group of trait tick boxes, such as Body. Used by the 3D Models and Implingz Collection
// pages, and styled by pages/Models.css. `isOpen` says which traits can be ticked (all, if left out).
export default function TraitGroup({ group, picked, onToggle, isOpen = () => true }) {
  return (
    <details className="models__group" open={group === 'Body'}>
      <summary>
        {group}
        <span className="models__group-size">{TRAITS[group].length}</span>
        <HugeiconsIcon icon={ArrowDown01Icon} size={18} aria-hidden="true" />
      </summary>
      <ul>
        {TRAITS[group].map(([name, count]) => {
          const open = isOpen(name);
          return (
            <li key={name}>
              <label className="models__trait" data-off={!open || undefined}>
                <input type="checkbox" disabled={!open} checked={picked.includes(name)} onChange={() => onToggle(group, name)} />
                <span>{name}</span>
                <span className="models__count">{count.toLocaleString()}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
