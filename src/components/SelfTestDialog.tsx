import { useEffect, useRef, useState } from 'react';
import { APP_VERSION } from '../config/settings';
import { reportText, runSelfTest, type SelfTestReport } from '../services/selfTest';
import type { CoverageRings } from '../types';
import { copyText } from '../utils/exportImage';

interface Props {
  open: boolean;
  coverage: Record<string, CoverageRings | 'none' | undefined>;
  onClose(): void;
}

const fmt = (value: number | null, digits: number) => (value == null ? 'n/a' : value.toFixed(digits));

export function SelfTestDialog({ open, coverage, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [count, setCount] = useState(30);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [report, setReport] = useState<SelfTestReport | null>(null);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function start() {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);
    setReport(null);
    setCopied('');
    setProgress({ done: 0, total: 0 });
    try {
      await runSelfTest({
        pointsPerSurvey: count,
        coverage,
        signal: controller.signal,
        onProgress: (current, done, total) => {
          setReport({ ...current, results: [...current.results] });
          setProgress({ done, total });
        },
      });
    } finally {
      setRunning(false);
    }
  }

  const totals = report
    ? report.summaries.reduce(
        (sum, item) => ({ pass: sum.pass + item.pass, note: sum.note + item.note, fail: sum.fail + item.fail, noAnswer: sum.noAnswer + item.noAnswer }),
        { pass: 0, note: 0, fail: 0, noAnswer: 0 },
      )
    : null;
  const finished = report?.finishedAt && !running;
  const problems = report ? report.results.filter((result) => result.verdict === 'fail' || result.verdict === 'note') : [];

  return (
    <dialog
      ref={ref}
      className="about selftest"
      aria-labelledby="selftest-title"
      onClose={() => {
        abortRef.current?.abort();
        onClose();
      }}
    >
      <div className="about-head">
        <h2 id="selftest-title">Accuracy test</h2>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>
      <p>
        Picks random points in every survey and asks the live service for each elevation three ways. If the three agree, the click path is sound. It does not
        check the surveys themselves.
      </p>

      <div className="selftest-controls">
        <label htmlFor="selftest-count">Points per survey</label>
        <select id="selftest-count" value={count} onChange={(event) => setCount(Number(event.target.value))} disabled={running}>
          <option value={10}>10 (quick, about 70 points)</option>
          <option value={30}>30 (about 210 points)</option>
          <option value={100}>100 (about 700 points, several minutes)</option>
        </select>
        {running ? (
          <button type="button" onClick={() => abortRef.current?.abort()}>
            Stop
          </button>
        ) : (
          <button type="button" className="primary" onClick={start}>
            {report ? 'Run again' : 'Start'}
          </button>
        )}
      </div>

      {(running || report) && (
        <p role="status" aria-live="polite" className="live reading">
          {running && <span className="spinner" aria-hidden="true" />}
          {running ? `Testing: ${progress.done} of ${progress.total || '...'} points` : report?.stopped ? 'Stopped early.' : 'Finished.'}
          {report ? ` ${report.checks} comparisons made.` : ''}
        </p>
      )}
      {running && progress.total > 0 && <progress value={progress.done} max={progress.total} aria-label="Test progress" />}

      {finished && totals && (
        <div className={`notice${totals.fail ? ' error' : ''}`}>
          <strong>
            {totals.fail
              ? `${totals.fail} point${totals.fail === 1 ? '' : 's'} failed. Copy the report and send it to the developer.`
              : totals.pass === 0
                ? 'No point could be confirmed. The services may be down. Try again later.'
                : 'No failures.'}
          </strong>{' '}
          {totals.pass} passed, {totals.note} noted, {totals.noAnswer} got no answer.
        </div>
      )}

      {report && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Survey</th>
                <th scope="col">Points</th>
                <th scope="col">Pass</th>
                <th scope="col">Note</th>
                <th scope="col">Fail</th>
                <th scope="col">No answer</th>
                <th scope="col">Largest difference between projections</th>
                <th scope="col">Largest position offset</th>
              </tr>
            </thead>
            <tbody>
              {report.summaries.map((item) => (
                <tr key={item.targetId}>
                  <th scope="row">{item.label}</th>
                  {item.skipped ? (
                    <td colSpan={7}>Skipped. {item.skipped}</td>
                  ) : (
                    <>
                      <td>{item.points}</td>
                      <td>{item.pass}</td>
                      <td>{item.note}</td>
                      <td>{item.fail}</td>
                      <td>{item.noAnswer}</td>
                      <td>
                        {fmt(item.maxRouteDifference, 2)} {item.units}
                      </td>
                      <td>
                        {fmt(item.maxPositionOffset, item.mapUnits === 'degrees' ? 6 : 2)} {item.mapUnits}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {report && (
        <details className="more">
          <summary>How to read this</summary>
          <ul>
            <li>
              <strong>Pass:</strong> all available routes agree, and the number the app prints matches the service.
            </li>
            <li>
              <strong>Note:</strong> the two ways of locating the point landed on slightly different ground. Normal on steep slopes and at data edges. A problem
              only if most points show it.
            </li>
            <li>
              <strong>Fail:</strong> the same spot gave two different answers, or the app would print the wrong number.
            </li>
            <li>
              <strong>No answer:</strong> the service did not respond. Not an accuracy problem.
            </li>
            <li>
              <strong>Position offset:</strong> how far apart the two projections put the same point on the ground.
            </li>
          </ul>
        </details>
      )}

      {problems.length > 0 && (
        <details className="more">
          <summary>
            Points with a note or failure ({problems.length})
          </summary>
          <ul className="selftest-list">
            {problems.slice(0, 40).map((result, index) => (
              <li key={index}>
                <strong>{result.verdict === 'fail' ? 'Fail' : 'Note'}</strong>, {result.targetId}, {result.point.lat.toFixed(5)}, {result.point.lon.toFixed(5)}.{' '}
                {result.reasons.join(' ')}
              </li>
            ))}
          </ul>
        </details>
      )}

      {report && (
        <div className="button-row">
          <button
            type="button"
            onClick={async () => setCopied((await copyText(reportText(report, APP_VERSION))) ? 'Report copied.' : 'Copy failed.')}
          >
            Copy full report
          </button>
          <span role="status">{copied}</span>
        </div>
      )}
    </dialog>
  );
}
