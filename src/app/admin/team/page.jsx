'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import Container from '@/components/layout/Container';
import { addTeamMember, getTeam, removeTeamMember } from '@/lib/api';

// Only main admins can open this; the server refuses everyone else.
export default function TeamPage() {
  const [team, setTeam] = useState(null);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getTeam().then(setTeam).catch(e => setError(e.message || 'You do not have access to this page.'));
  }, []);

  const run = async action => {
    setBusy(true);
    try {
      await action();
      setTeam(await getTeam());
    } catch (e) {
      toast.error(e.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };
  const add = event => {
    event.preventDefault();
    run(async () => {
      await addTeamMember(email);
      setEmail('');
    });
  };

  return (
    <Container className="max-w-2xl py-6 sm:py-10">
      <h1 className="font-display text-3xl text-text sm:text-4xl">Admin team</h1>
      {error && <p className="mt-4 text-text-muted">{error}</p>}
      {team && (
        <>
          <form onSubmit={add} className="mt-6 flex flex-wrap gap-2">
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address" aria-label="Email address" className="field min-w-0 flex-1 basis-56" />
            <button type="submit" disabled={busy} className="btn btn-primary btn-sm">
              Add admin
            </button>
          </form>
          <ul className="mt-6 divide-y divide-border rounded-2xl border border-border bg-surface px-4">
            {team.map(member => (
              <li key={member.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p data-no-translate className="text-text">{member.name}</p>
                  <p data-no-translate className="break-all text-sm text-text-muted">{member.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs text-accent">
                    {member.level === 1 ? 'Main admin' : 'Second level'}
                  </span>
                  {member.level === 2 && (
                    <button type="button" disabled={busy} onClick={() => run(() => removeTeamMember(member.id))} className="btn btn-ghost btn-sm">
                      Remove
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Container>
  );
}
