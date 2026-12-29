import { useState } from 'react';
import { api } from '../lib/scoreStore';
import { decode, portable, templates, blank, type Score } from '../lib/score';
import { save } from '../lib/scoreOutput';

type Remote = Score & { history?: Remote[]; credit?: string };
export function ScoreLibrary({
  doc,
  local,
  open,
  remove,
  ml,
  replace,
  report,
  lock,
  dirty,
}: {
  dirty: boolean;
  doc: Score;
  local: Score[];
  open: (d: Score, preview?: boolean) => void;
  remove: (id: string) => void;
  ml: boolean;
  replace: (d: Score) => void;
  report: (msg: string) => void;
  lock: (b: boolean) => void;
}) {
  const [kind, setKind] = useState('Custom'),
    [query, setQuery] = useState(''),
    [list, setList] = useState<Remote[]>([]),
    [tab, setTab] = useState('Device'),
    [busy, setBusy] = useState(false),
    [offset, setOffset] = useState(0);
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    lock(true);
    try {
      await fn();
    } catch (e) {
      report(String(e));
    } finally {
      setBusy(false);
      lock(false);
    }
  }
  async function load(name: string, start = 0) {
    const rows =
      name === 'Device'
        ? []
        : name === 'History'
          ? (await api('/notations/' + doc.cloud)).history
          : await api(
              name === 'Community'
                ? '/score-library?offset=' + start
                : name === 'Class'
                  ? '/class-scores'
                  : name === 'Review'
                    ? '/score-review'
                    : '/notations',
            );
    setTab(name);
    setOffset(start);
    setList(rows || []);
  }
  async function sync() {
    // Older API versions silently discard unknown section fields.
    if (doc.sections.some(s => s.continuation || s.eduppu)) {
      const capabilities = await api('/notations/capabilities').catch(() => null);
      if (!capabilities?.section_timing) {
        throw Error('Could not verify section timing support. Check sign-in and API version. Export JSON to keep these edits.');
      }
    }
    if (
      doc.editorial_status === 'published' &&
      !confirm('Editing this published score makes it private until reviewed again. Continue?')
    )
      return;
    const result = await api(
      '/notations' + (doc.cloud ? '/' + doc.cloud : ''),
      doc.cloud ? 'PUT' : 'POST',
      doc,
    );
    replace({
      ...doc,
      cloud: result.id,
      version_number: result.version_number,
      editorial_status: result.editorial_status,
    });
    report('Saved to account · v' + result.version_number);
    if (tab === 'Account' || tab === 'History') await load('Account');
  }
  async function review(row: Remote, action: string) {
    if (row.id === doc.cloud && (dirty || row.version_number !== doc.version_number))
      throw Error('Save your edits and reload the current version first.');
    const credit =
      action === 'submit'
        ? prompt('Public attribution. Enter the creator and permission or licence.')
        : undefined;
    if (
      action === 'submit' &&
      (!credit || !confirm('I have permission to publish this score and its text publicly.'))
    )
      return;
    const result = await api('/notations/' + row.id + '/review', 'POST', {
      action,
      credit,
      rights_confirmed: !!credit,
      version_number: row.version_number,
    });
    if (doc.cloud === row.id) replace({ ...doc, ...result });
    report(result.editorial_status);
    await load(tab);
  }
  return (
    <fieldset disabled={busy} className="ns-panel">
      <div className="ns-row">
        <select aria-label="Template" value={kind} onChange={(e) => setKind(e.target.value)}>
          {Object.keys(templates).map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <button onClick={() => open(blank(doc.tonic, kind))}>{ml ? 'പുതിയത്' : '+ New'}</button>
        <button onClick={() => open(decode({ ...doc, title: doc.title.slice(0, 190) + ' · Copy' }))}>
          Save a copy
        </button>
        <button onClick={() => run(sync)} className="ns-gold">
          {ml ? 'അക്കൗണ്ടിൽ സൂക്ഷിക്കുക' : 'Save to account'} {doc.cloud ? '· v' + doc.version_number : ''}
        </button>
        <button
          onClick={() =>
            save(
              new Blob([JSON.stringify(portable(doc), null, 2)], { type: 'application/json' }),
              doc.title + '.json',
            )
          }
        >
          ↓ JSON
        </button>
        <label className="ns-file">
          ↑ Import JSON
          <input
            type="file"
            accept=".json"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f)
                run(async () => {
                  if (f.size > 5000000) throw Error('File over 5 MB');
                  open(decode(JSON.parse(await f.text())));
                });
            }}
          />
        </label>
      </div>
      <details>
        <summary>
          {ml ? 'എന്റെ കൃതികൾ' : 'My scripts'} · {local.length} on this device
        </summary>
        <p>
          Device drafts are accessible to anyone using this browser profile. Account drafts stay in
          memory until you make a device copy. Save before leaving.
        </p>
        <div className="ns-row">
          {['Device', 'Account', 'Community', 'Class', 'Review', ...(doc.cloud ? ['History'] : [])].map(
            (name) => (
              <button key={name} aria-pressed={tab === name} onClick={() => run(() => load(name))}>
                {name}
              </button>
            ),
          )}
          <input
            placeholder="Filter this page"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="ns-list">
          {(tab === 'Device' ? local : list)
            .filter((r) =>
              [r.title, r.collection, r.raga_slug, r.composer]
                .join(' ')
                .toLowerCase()
                .includes(query.toLowerCase()),
            )
            .map((r: Remote) => (
              <div key={r.id + '-' + r.version_number} className="ns-row">
                <button
                  onClick={() =>
                    run(async () => {
                      if (tab === 'Device') {
                        open(r);
                        return;
                      }
                      if (tab === 'Account') {
                        const row: Remote = await api('/notations/' + r.id);
                        open({
                          ...decode(row),
                          cloud: row.id,
                          version_number: row.version_number,
                          editorial_status: row.editorial_status,
                          shared_group_id: row.shared_group_id,
                        });
                        if (!row.tala_aksharas) report('Legacy score. Verify the tala before saving.');
                      } else open(decode(r), tab !== 'History');
                    })
                  }
                >
                  {r.title} · {r.raga_slug} {r.version_number && ' · v' + r.version_number}
                </button>
                <small>
                  {r.collection} {r.editorial_status} {r.credit}
                </small>
                {tab === 'Device' && (
                  <button onClick={() => confirm('Delete device draft?') && remove(r.id)}>Delete</button>
                )}
                {tab === 'Account' && (
                  <>
                    <button
                      onClick={() =>
                        run(() =>
                          review(r, r.editorial_status === 'private_draft' ? 'submit' : 'withdraw'),
                        )
                      }
                    >
                      {r.editorial_status === 'private_draft' ? 'Submit for review' : 'Withdraw'}
                    </button>
                    <button
                      onClick={() =>
                        run(async () => {
                          if (confirm('Delete the cloud score and its revisions?')) {
                            await api('/notations/' + r.id, 'DELETE');
                            if (doc.cloud === r.id) open(blank(doc.tonic));
                            await load(tab);
                          }
                        })
                      }
                    >
                      Delete
                    </button>
                  </>
                )}
                {tab === 'Review' &&
                  ['approve', 'reject'].map((a) => (
                    <button key={a} onClick={() => run(() => review(r, a))}>
                      {a}
                    </button>
                  ))}
                {(tab === 'Community' || r.editorial_status === 'published') && (
                  <button
                    onClick={() =>
                      run(async () => {
                        await navigator.clipboard.writeText(
                          location.origin + '/nadascript?score=' + r.id,
                        );
                        report('Link copied');
                      })
                    }
                  >
                    Copy public link
                  </button>
                )}
              </div>
            ))}
        </div>
        {tab === 'Community' && (
          <div className="ns-row">
            <button disabled={!offset} onClick={() => run(() => load(tab, offset - 24))}>
              Previous
            </button>
            <button disabled={list.length < 24} onClick={() => run(() => load(tab, offset + 24))}>
              Next
            </button>
          </div>
        )}
      </details>
    </fieldset>
  );
}
