import { useCallback, useEffect, useState } from 'react';
import { Activity, Eye, Users, RefreshCw, TrendingUp } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import Loading from '../../components/Loading';
import api, { apiError } from '../../services/api';

function Metric({ icon: Icon, label, value, note }) {
  return <div className="admin-card flex items-start gap-4 p-5">
    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-greenLight text-brand-green"><Icon size={20}/></span>
    <div><p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold text-brand-navy">{Number(value || 0).toLocaleString()}</p>
      <p className="mt-1 text-[11px] text-slate-400">{note}</p></div>
  </div>;
}

export default function WebsiteAnalytics() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const response = await api.get('/website-analytics', { params: { days } }); setData(response.data.analytics); }
    catch (err) { setError(apiError(err, 'Unable to load website analytics.')); }
    finally { setLoading(false); }
  }, [days]);
  useEffect(() => { load(); }, [load]);
  return <>
    <AdminPageHeader eyebrow="Website performance" title="Website analytics" description="Understand how visitors use the public Bugesera Branch website." >
      <button type="button" onClick={load} className="admin-btn-ghost"><RefreshCw size={14}/> Refresh</button>
    </AdminPageHeader>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-slate-500">Traffic overview</p>
      <select aria-label="Analytics date range" value={days} onChange={e => setDays(Number(e.target.value))} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-brand-navy">
        <option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option>
      </select>
    </div>
    {loading ? <div className="admin-card p-8"><Loading label="Loading website analytics…"/></div> : error ? <div className="admin-card p-6"><p className="text-sm font-semibold text-brand-red">{error}</p><button onClick={load} className="admin-btn-primary mt-4">Try again</button></div> : <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={Users} label="Visitors" value={data?.visitors} note={`Unique visitors · last ${days} days`}/>
        <Metric icon={Eye} label="Page views" value={data?.pageViews} note={`Pages opened · last ${days} days`}/>
        <Metric icon={Activity} label="Active now" value={data?.activeVisitors} note="Visitors active in the last 5 minutes"/>
        <Metric icon={TrendingUp} label="All-time visitors" value={data?.allTimeVisitors} note="Unique browser identifiers recorded"/>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="admin-card p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold text-brand-navy">Daily traffic</h2>
          <p className="mt-1 text-xs text-slate-400">Visitors and page views by day.</p>
          <div className="mt-5 space-y-3">
            {(data?.daily || []).length ? data.daily.map(item => <div key={item.date} className="grid grid-cols-[78px_1fr_80px] items-center gap-3 text-xs">
              <span className="text-slate-500">{item.date.slice(5)}</span>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-green" style={{width:`${Math.min(100, item.views / Math.max(1, ...data.daily.map(x=>x.views))*100)}%`}}/></div>
              <span className="text-right font-semibold tabular-nums text-brand-navy">{item.views} views</span>
            </div>) : <p className="py-8 text-center text-sm text-slate-400">No visits recorded in this period yet.</p>}
          </div>
        </section>
        <section className="admin-card p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold text-brand-navy">Most visited pages</h2>
          <p className="mt-1 text-xs text-slate-400">Pages receiving the most views.</p>
          <div className="mt-4 divide-y divide-slate-100">
            {(data?.topPages || []).length ? data.topPages.map(item => <div key={item.page} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0 truncate text-sm font-semibold text-brand-navy">{item.page}</span>
              <span className="shrink-0 text-xs font-bold text-brand-green">{item.views} views</span>
            </div>) : <p className="py-8 text-center text-sm text-slate-400">No page data yet.</p>}
          </div>
        </section>
      </div>
      <p className="mt-4 text-[11px] text-slate-400">Updated {data?.updatedAt ? new Date(data.updatedAt).toLocaleString() : '—'}. Visitor counts use anonymous browser IDs; location and personal identity are not collected.</p>
    </>}
  </>;
}
