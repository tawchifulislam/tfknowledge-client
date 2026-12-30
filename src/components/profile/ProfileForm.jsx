'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { saveMyProfile } from '@/lib/api';
import { uploadImage } from '@/lib/uploadImage';
import { cdnImage } from '@/lib/images';
import Avatar from '@/components/shared/Avatar';
import Req from '@/components/shared/Req';
import {
  IconCamera,
  IconClose,
  IconSpinner,
} from '@/components/shared/icons';

const INDEPENDENT = 'Independent Researcher';
const LIMITS = { fullName: 80, bio: 300, affiliation: 120, major: 80, currentlyResearching: 200 };

export default function ProfileForm({ initial, defaults }) {
  const router = useRouter();
  const [values, setValues] = useState({
    fullName: initial?.fullName || defaults.fullName || '',
    photo: initial?.photo ?? null,
    bio: initial?.bio || '',
    affiliation: initial?.affiliation || '',
    major: initial?.major || '',
    interests: (initial?.interests || []).join(', '),
    currentlyResearching: initial?.currentlyResearching || '',
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (field, value) => setValues(prev => ({ ...prev, [field]: value }));

  const interestList = values.interests
    .split(',')
    .map(t => t.trim())
    .filter(Boolean);

  const handlePhoto = async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      set('photo', await uploadImage(file));
    } catch (err) {
      toast.error(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!values.fullName.trim()) {
      toast.error('Please add your full name.');
      return;
    }
    if (!values.affiliation.trim()) {
      toast.error('Please add your affiliation or institution.');
      return;
    }
    setSaving(true);
    try {
      await saveMyProfile({
        fullName: values.fullName,
        photo: values.photo,
        bio: values.bio,
        affiliation: values.affiliation,
        major: values.major,
        interests: interestList,
        currentlyResearching: values.currentlyResearching,
      });
      toast.success('Profile saved.');
      router.push('/profile');
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  };

  const shownPhoto = values.photo || defaults.photo;

  const isIndependent = values.affiliation.trim().toLowerCase() === INDEPENDENT.toLowerCase();

  return (
    <div className="space-y-6">
      <p className="text-xs text-text-muted">
        <Req /> required
      </p>

      <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div>
          <h2 className="font-display text-xl text-text">Basic information</h2>
          <p className="text-sm text-text-muted">Your photo, name and a few words about you.</p>
        </div>
      <div className="flex items-center gap-4">
        <div className="relative">
          {shownPhoto ? (
            <img
              src={cdnImage(shownPhoto, { w: 240 })}
              alt="Profile photo"
              referrerPolicy="no-referrer"
              className="depth-1 h-24 w-24 rounded-full object-cover ring-1 ring-border"
            />
          ) : (
            <Avatar name={values.fullName} size={96} />
          )}
          <label className="icon-btn absolute -bottom-1 -right-1 h-10 w-10 cursor-pointer border border-border bg-surface text-text shadow-md">
            {uploading ? <IconSpinner size={18} className="animate-spin" /> : <IconCamera size={20} />}
            <input
              type="file"
              accept="image/*"
              onChange={handlePhoto}
              disabled={uploading}
              className="hidden"
              aria-label="Upload profile photo"
            />
          </label>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-text">Profile photo</p>
          <p className="text-xs text-text-muted">
            Your Google photo is used until you upload your own.
          </p>
          {values.photo && (
            <button
              type="button"
              onClick={() => set('photo', null)}
              className="mt-1 inline-flex min-h-9 items-center gap-1 text-xs text-text-muted hover:text-destructive"
            >
              <IconClose size={12} />
              Remove my photo
            </button>
          )}
        </div>
      </div>

      <Field label="Full name" required counter={`${values.fullName.length}/${LIMITS.fullName}`}>
        <input
          type="text"
          lang="bn"
          value={values.fullName}
          maxLength={LIMITS.fullName}
          onChange={e => set('fullName', e.target.value)}
          className="field"
          autoComplete="name"
        />
      </Field>

      <Field label="Short bio" optional counter={`${values.bio.length}/${LIMITS.bio}`}>
        <textarea
          lang="bn"
          value={values.bio}
          maxLength={LIMITS.bio}
          onChange={e => set('bio', e.target.value)}
          rows={3}
          placeholder="Who are you, and what draws you to history and literature?"
          className="field resize-none"
        />
      </Field>

      </section>

      <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div>
          <h2 className="font-display text-xl text-text">Study and work</h2>
          <p className="text-sm text-text-muted">Where you are and what you study.</p>
        </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border px-4 text-sm text-text">
        <input
          type="checkbox"
          className="h-4 w-4 accent-accent"
          checked={isIndependent}
          onChange={e => {
            set('affiliation', e.target.checked ? INDEPENDENT : '');
            if (e.target.checked) set('major', '');
          }}
        />
        I am an independent researcher
      </label>

      {!isIndependent && (
        <>
      <Field label="Current affiliation or institution" required>
        <input
          type="text"
          lang="bn"
          value={values.affiliation}
          maxLength={LIMITS.affiliation}
          onChange={e => set('affiliation', e.target.value)}
          placeholder="University, school or organisation"
          className="field"
        />
      </Field>
      <Field label="Subject or major" optional>
        <input
          type="text"
          lang="bn"
          value={values.major}
          maxLength={LIMITS.major}
          onChange={e => set('major', e.target.value)}
          placeholder="History, Bangla, Political science"
          className="field"
        />
      </Field>
        </>
      )}

      </section>

      <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div>
          <h2 className="font-display text-xl text-text">Research</h2>
          <p className="text-sm text-text-muted">What you like to explore.</p>
        </div>
      <Field label="Areas of interest" optional hint="Separate with commas. Up to 8.">
        <input
          type="text"
          lang="bn"
          value={values.interests}
          onChange={e => set('interests', e.target.value)}
          placeholder="Medieval Bengal, Partition, Modern poetry"
          className="field"
        />
        {interestList.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {interestList.slice(0, 8).map(tag => (
              <span data-no-translate key={tag} className="rounded-full bg-surface-2 px-2.5 py-1 text-xs text-text-muted">
                {tag}
              </span>
            ))}
            {interestList.length > 8 && (
              <span className="px-1 py-1 text-xs text-destructive">
                Only the first 8 will be saved
              </span>
            )}
          </div>
        )}
      </Field>

      <Field
        label="Currently researching"
        optional
       
        counter={`${values.currentlyResearching.length}/${LIMITS.currentlyResearching}`}
      >
        <textarea
          lang="bn"
          value={values.currentlyResearching}
          maxLength={LIMITS.currentlyResearching}
          onChange={e => set('currentlyResearching', e.target.value)}
          rows={2}
          placeholder="What are you working on right now?"
          className="field resize-none"
        />
      </Field>

      </section>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 sm:sticky sm:bottom-4 sm:flex-row sm:justify-end">
        <button type="button" onClick={() => router.push('/profile')} className="btn btn-ghost">
          Cancel
        </button>
        <button type="button" onClick={handleSave} disabled={saving} className="btn btn-primary">
          {saving && <IconSpinner size={16} className="animate-spin" />}
          Save profile
        </button>
      </div>
    </div>
  );
}

function Field({ label, hint, counter, icon: Icon, required, optional, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between gap-2 text-sm font-medium text-text">
        <span className="flex items-center gap-2">
          {Icon && <Icon size={18} className="text-accent" />}
          {label}
          {required && <Req />}
          {optional && <span className="font-normal text-text-muted">(optional)</span>}
        </span>
        {counter && <span className="text-xs font-normal tabular-nums text-text-muted">{counter}</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-text-muted">{hint}</span>}
    </label>
  );
}
