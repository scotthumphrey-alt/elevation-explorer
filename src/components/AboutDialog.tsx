import { useEffect, useRef } from 'react';
import { DATASETS } from '../config/datasets';
import { APP_TITLE, BASEMAPS, SUPPORT_LINKS } from '../config/settings';
import { STATUS_LABEL } from '../types';
import { verticalLabel } from '../utils/format';

export function AboutDialog({ open, onClose }: { open: boolean; onClose(): void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className="about" onClose={onClose} aria-labelledby="about-title">
      <div className="about-head">
        <h2 id="about-title">Data sources and limitations</h2>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>
      <p>
        {APP_TITLE} reads elevation data straight from government map services. The website stores no elevation data and runs no server of its own.
      </p>

      <h3>Elevation surveys</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Survey</th>
              <th scope="col">Data collected</th>
              <th scope="col">Vertical reference</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {DATASETS.map((dataset) => (
              <tr key={dataset.id}>
                <th scope="row">
                  {dataset.metadataUrl ? (
                    <a href={dataset.metadataUrl} target="_blank" rel="noopener noreferrer">
                      {dataset.displayName}
                    </a>
                  ) : (
                    dataset.displayName
                  )}
                  <br />
                  <span className="small">{dataset.sourceOrganization}</span>
                </th>
                <td>{dataset.surveyLabel}</td>
                <td>{verticalLabel(dataset)}</td>
                <td>{STATUS_LABEL[dataset.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>What the app does not do</h3>
      <ul>
        <li>It does not subtract elevations from surveys whose vertical references differ or are not stated. It shows each value and explains why.</li>
        <li>It does not model flooding. Elevation alone ignores levees, floodwalls, drainage, waves and flow paths.</li>
        <li>It does not treat a service publication date as a survey date.</li>
        <li>The 2020 Baylands Habitat Map is a habitat product, not an elevation survey, and is not used here.</li>
        <li>Government services can go offline. The app tells you when one does and never swaps in another survey silently.</li>
      </ul>

      <h3>Background maps</h3>
      <ul>
        {BASEMAPS.map((basemap) => (
          <li key={basemap.id}>
            <a href={basemap.url} target="_blank" rel="noopener noreferrer">
              {basemap.label}
            </a>
          </li>
        ))}
      </ul>
      <p className="small">Place-name search uses OpenStreetMap Nominatim. Search text goes to that service only when you press Go.</p>

      <h3>Related resources</h3>
      <ul>
        {SUPPORT_LINKS.map((link) => (
          <li key={link.url}>
            <a href={link.url} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          </li>
        ))}
      </ul>

      <p className="small">Project sponsor context: Marine Exchange of the San Francisco Bay Region. The app collects no personal information and uses no tracking.</p>
    </dialog>
  );
}
