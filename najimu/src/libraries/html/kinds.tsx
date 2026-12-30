/** No library: the elements of the browser without styles. Shows what React and the browser cost alone. */
import { useState } from 'react';

export function Kinds() {
  const [tab, setTab] = useState('items');
  return (
    <main>
      <button type="button" popoverTarget="leave">
        Leave
      </button>
      <dialog id="leave" popover="auto" aria-label="Leave the team?">
        <p>You can come back later.</p>
        <button type="button" popoverTarget="leave">
          Cancel
        </button>
      </dialog>
      <button type="button" title="Everyone can see it">
        Publish
      </button>
      <label>
        <input type="checkbox" defaultChecked /> Send me news
      </label>
      <label>
        <input type="checkbox" role="switch" defaultChecked /> Sound
      </label>
      <label>
        Email <input type="email" name="email" />
      </label>
      <div role="tablist" aria-label="Order">
        {['items', 'history'].map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
          >
            {id}
          </button>
        ))}
      </div>
      <div role="tabpanel">{tab === 'items' ? 'Two coffees' : 'Ordered today'}</div>
      <span>New</span>
      <section>
        <h2>Report</h2>
        <p>Ready to read.</p>
      </section>
      <details open>
        <summary>When will it arrive?</summary>
        In 2 to 3 days.
      </details>
      <details>
        <summary>Can I send it back?</summary>
        Yes, within 30 days.
      </details>
      <span>AL</span>
      <progress value={40} max={100} aria-label="Upload" />
    </main>
  );
}
