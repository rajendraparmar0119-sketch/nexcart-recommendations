'use client';

import { useState } from 'react';
import { Bell, Shield, Globe, Save, Info } from 'lucide-react';

export default function AdminSettingsPage() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    siteName: 'NexCart',
    siteEmail: 'support@nexcart.com',
    currency: 'USD',
    allowRegistration: true,
    maintenanceMode: false,
    emailNotifications: true,
    orderAlerts: true,
    lowStockAlert: true,
    requireEmailVerification: false,
    sessionTimeout: '480',
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const toggle = (key: keyof typeof settings) => setSettings(prev => ({ ...prev, [key]: !prev[key] }));

  const Toggle = ({ setting }: { setting: keyof typeof settings }) => (
    <button
      onClick={() => toggle(setting)}
      className={`relative w-11 h-6 rounded-full transition-colors ${settings[setting] ? 'bg-blue-600' : 'bg-slate-700'}`}
    >
      <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${settings[setting] ? 'translate-x-5' : ''}`} />
    </button>
  );

  const Section = ({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) => (
    <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-white/10">
        <Icon size={18} className="text-blue-400" />
        <h2 className="font-black text-white">{title}</h2>
      </div>
      <div className="p-6 space-y-5">{children}</div>
    </div>
  );

  const Field = ({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between gap-6">
      <div>
        <p className="text-slate-200 text-sm font-bold">{label}</p>
        {note && <p className="text-slate-500 text-xs mt-0.5">{note}</p>}
      </div>
      {children}
    </div>
  );

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Settings</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your store configuration</p>
        </div>
        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${saved ? 'bg-emerald-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
        >
          <Save size={15} /> {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
        <Info size={16} className="text-blue-400 mt-0.5 shrink-0" />
        <p className="text-blue-300 text-sm">These settings are for demonstration. Connect them to your backend configuration to make them functional.</p>
      </div>

      {/* General */}
      <Section title="General" icon={Globe}>
        <Field label="Site Name" note="Display name shown across the platform">
          <input value={settings.siteName} onChange={e => setSettings(p => ({ ...p, siteName: e.target.value }))}
            className="bg-slate-800 text-white rounded-xl px-3 py-2 text-sm border border-white/10 focus:outline-none focus:border-blue-500 w-48" />
        </Field>
        <Field label="Support Email" note="Contact email shown to customers">
          <input value={settings.siteEmail} onChange={e => setSettings(p => ({ ...p, siteEmail: e.target.value }))}
            className="bg-slate-800 text-white rounded-xl px-3 py-2 text-sm border border-white/10 focus:outline-none focus:border-blue-500 w-48" />
        </Field>
        <Field label="Currency" note="Default currency for pricing">
          <select value={settings.currency} onChange={e => setSettings(p => ({ ...p, currency: e.target.value }))}
            className="bg-slate-800 text-white rounded-xl px-3 py-2 text-sm border border-white/10 focus:outline-none focus:border-blue-500 cursor-pointer">
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
            <option value="INR">INR (₹)</option>
          </select>
        </Field>
        <Field label="Allow New Registrations" note="Let new users sign up">
          <Toggle setting="allowRegistration" />
        </Field>
        <Field label="Maintenance Mode" note="Temporarily disable the store for customers">
          <Toggle setting="maintenanceMode" />
        </Field>
      </Section>

      {/* Notifications */}
      <Section title="Notifications" icon={Bell}>
        <Field label="Email Notifications" note="Receive general platform email alerts">
          <Toggle setting="emailNotifications" />
        </Field>
        <Field label="New Order Alerts" note="Get notified when a new order is placed">
          <Toggle setting="orderAlerts" />
        </Field>
        <Field label="Low Stock Alerts" note="Warn when product inventory is low">
          <Toggle setting="lowStockAlert" />
        </Field>
      </Section>

      {/* Security */}
      <Section title="Security" icon={Shield}>
        <Field label="Require Email Verification" note="New users must verify their email before login">
          <Toggle setting="requireEmailVerification" />
        </Field>
        <Field label="Session Timeout (minutes)" note="Auto-logout after inactivity">
          <select value={settings.sessionTimeout} onChange={e => setSettings(p => ({ ...p, sessionTimeout: e.target.value }))}
            className="bg-slate-800 text-white rounded-xl px-3 py-2 text-sm border border-white/10 focus:outline-none focus:border-blue-500 cursor-pointer">
            <option value="60">60 min</option>
            <option value="240">4 hrs</option>
            <option value="480">8 hrs</option>
            <option value="1440">24 hrs</option>
          </select>
        </Field>
      </Section>
    </div>
  );
}
