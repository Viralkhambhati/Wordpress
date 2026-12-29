'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';
import { Button, Input, Card } from '@/components/ui';


const defaults = {
  primary: '#4f46e5',
  secondary: '#6366f1',
  text: '#111827',
  background: '#ffffff',
  heading: { fontFamily: 'system-ui, sans-serif', fontSize: '2rem', fontWeight: '700', lineHeight: '1.2' },
  body: { fontFamily: 'system-ui, sans-serif', fontSize: '16px', lineHeight: '1.6' },
  button: { background: '#4f46e5', color: '#ffffff', padding: '10px 20px', borderRadius: '6px', fontWeight: '600' },
};

const merge = (saved) => {
  const s = saved || {};
  return {
    ...defaults,
    ...s,
    heading: { ...defaults.heading, ...(s.heading || {}) },
    body: { ...defaults.body, ...(s.body || {}) },
    button: { ...defaults.button, ...(s.button || {}) },
  };
};

export default function GlobalStylesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading...</div>}>
      <GlobalStyles />
    </Suspense>
  );
}

function GlobalStyles() {
  const { user } = useAuth();
  const params = useParams();
  const websiteId = params.websiteId;
  const [gs, setGs] = useState(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!user) return;
    api.websites.get(websiteId)
      .then((w) => setGs(merge(w.globalStyles)))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user, websiteId]);

  const set = (path, value) => {
    setGs((prev) => {
      if (path.includes('.')) {
        const [k, k2] = path.split('.');
        return { ...prev, [k]: { ...prev[k], [k2]: value } };
      }
      return { ...prev, [path]: value };
    });
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...gs,
        button: { ...gs.button, background: gs.button.background || gs.primary },
      };
      await api.websites.updateGlobalStyles(websiteId, payload);
      setGs(payload);
      setNotice('Global styles saved and applied to the public site.');
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  if (loading) return <div className="p-8 text-sm text-gray-500">Loading...</div>;

  return (
    <DashboardShell websiteId={websiteId}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Global Styles</h1>
          <p className="text-sm text-gray-500">Reusable colors and typography for your whole site. Individual elements can still override these values.</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/settings/${websiteId}`} className="rounded-md border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Site Settings</Link>
          <Link href={`/header-footer/${websiteId}`} className="rounded-md border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Header & Footer</Link>
        </div>
      </div>

      {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {notice && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}

      <form onSubmit={save}>
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <Card className="p-5">
              <h2 className="mb-3 text-sm font-semibold text-gray-900">Colors</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm text-gray-700">Primary color
                  <Input type="color" value={gs.primary} onChange={(e) => set('primary', e.target.value)} className="mt-1 h-10 w-full" />
                </label>
                <label className="block text-sm text-gray-700">Secondary color
                  <Input type="color" value={gs.secondary} onChange={(e) => set('secondary', e.target.value)} className="mt-1 h-10 w-full" />
                </label>
                <label className="block text-sm text-gray-700">Text color
                  <Input type="color" value={gs.text} onChange={(e) => set('text', e.target.value)} className="mt-1 h-10 w-full" />
                </label>
                <label className="block text-sm text-gray-700">Background color
                  <Input type="color" value={gs.background} onChange={(e) => set('background', e.target.value)} className="mt-1 h-10 w-full" />
                </label>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="mb-3 text-sm font-semibold text-gray-900">Heading typography</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm text-gray-700">Font family
                  <Input value={gs.heading.fontFamily} onChange={(e) => set('heading.fontFamily', e.target.value)} className="mt-1" />
                </label>
                <label className="block text-sm text-gray-700">Font size
                  <Input value={gs.heading.fontSize} onChange={(e) => set('heading.fontSize', e.target.value)} className="mt-1" />
                </label>
                <label className="block text-sm text-gray-700">Font weight
                  <select value={gs.heading.fontWeight} onChange={(e) => set('heading.fontWeight', e.target.value)} className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm mt-1">
                    {[400, 500, 600, 700, 800, 900].map((w) => <option key={w} value={w}>{w}</option>)}
                  </select>
                </label>
                <label className="block text-sm text-gray-700">Line height
                  <Input value={gs.heading.lineHeight} onChange={(e) => set('heading.lineHeight', e.target.value)} className="mt-1" />
                </label>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="mb-3 text-sm font-semibold text-gray-900">Body typography</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm text-gray-700">Font family
                  <Input value={gs.body.fontFamily} onChange={(e) => set('body.fontFamily', e.target.value)} className="mt-1" />
                </label>
                <label className="block text-sm text-gray-700">Font size
                  <Input value={gs.body.fontSize} onChange={(e) => set('body.fontSize', e.target.value)} className="mt-1" />
                </label>
                <label className="block text-sm text-gray-700 sm:col-span-2">Line height
                  <Input value={gs.body.lineHeight} onChange={(e) => set('body.lineHeight', e.target.value)} className="mt-1" />
                </label>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="mb-3 text-sm font-semibold text-gray-900">Default button</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm text-gray-700">Background color
                  <Input type="color" value={gs.button.background} onChange={(e) => set('button.background', e.target.value)} className="mt-1 h-10 w-full" />
                </label>
                <label className="block text-sm text-gray-700">Text color
                  <Input type="color" value={gs.button.color} onChange={(e) => set('button.color', e.target.value)} className="mt-1 h-10 w-full" />
                </label>
                <label className="block text-sm text-gray-700">Padding
                  <Input value={gs.button.padding} onChange={(e) => set('button.padding', e.target.value)} className="mt-1" />
                </label>
                <label className="block text-sm text-gray-700">Border radius
                  <Input value={gs.button.borderRadius} onChange={(e) => set('button.borderRadius', e.target.value)} className="mt-1" />
                </label>
                <label className="block text-sm text-gray-700 sm:col-span-2">Font weight
                  <select value={gs.button.fontWeight} onChange={(e) => set('button.fontWeight', e.target.value)} className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm mt-1">
                    {[400, 500, 600, 700, 800].map((w) => <option key={w} value={w}>{w}</option>)}
                  </select>
                </label>
              </div>
            </Card>

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save global styles'}</Button>
              <Link href={`/preview/${params.websiteId}`} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-[#5048E5] hover:underline">Preview site →</Link>
            </div>
            </div>

        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">Live preview</h2>
            <div className="rounded-lg border border-gray-200 p-4" style={{ background: gs.background, color: gs.text }}>
              <h1 style={{ fontFamily: gs.heading.fontFamily, fontSize: gs.heading.fontSize, fontWeight: Number(gs.heading.fontWeight), lineHeight: gs.heading.lineHeight }}>Heading sample</h1>
              <p style={{ fontFamily: gs.body.fontFamily, fontSize: gs.body.fontSize, lineHeight: gs.body.lineHeight }}>Body text sample that shows your global typography and colors across the site.</p>
              <span className="inline-block" style={{ background: gs.button.background, color: gs.button.color, padding: gs.button.padding, borderRadius: gs.button.borderRadius, fontWeight: Number(gs.button.fontWeight) }}>Button sample</span>
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="mb-2 text-sm font-semibold text-gray-900">How overrides work</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-gray-600">
              <li>Global values are the defaults for the whole site.</li>
              <li>Any element you style in the page, header or footer builder overrides the global value for that element only.</li>
              <li>Changing a global value updates every element that does not have its own override.</li>
            </ul>
          </Card>
        </div>
      </div>
      </form>
    </DashboardShell>
  );
}