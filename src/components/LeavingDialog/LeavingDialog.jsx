import Dialog from '../Dialog/Dialog.jsx';
import './LeavingDialog.css';

// The pop-up shown before a link leaves the site. `link` is { name, href }, or null when closed.
// Continue opens the address in a new tab, so the visitor keeps this page.
export default function LeavingDialog({ link, onClose }) {
  return (
    <Dialog open={!!link} onClose={onClose} labelledBy="leaving-title" className="leaving">
      {link && (
        <>
          <h2 id="leaving-title" className="dialog__title">Leaving Club Impz</h2>
          <p className="leaving__text">This link will take you to {link.name}. Do you want to continue?</p>
          <p className="leaving__address">{link.href}</p>
          <div className="leaving__buttons">
            <button type="button" className="leaving__cancel" onClick={onClose}>Cancel</button>
            <a className="button button--brand rounded-corners leaving__continue" href={link.href} target="_blank" rel="noopener noreferrer"
              onClick={onClose}>
              Continue<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </div>
        </>
      )}
    </Dialog>
  );
}
