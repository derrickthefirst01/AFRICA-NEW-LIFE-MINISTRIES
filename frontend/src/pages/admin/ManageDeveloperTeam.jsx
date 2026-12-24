import { useEffect, useState } from 'react';
import { Eye, EyeOff, Plus, Save, Trash2, RotateCcw, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import Loading from '../../components/Loading';
import api, { apiError } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const BLANK = { name: '', role: '', bio: '', skills: [], photo: '', email: '', phone: '' };
export default function ManageDeveloperTeam() {
  const toast = useToast();
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [skillsText, setSkillsText] = useState({});
  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/developers/admin');
      setTeam(data.team);
      setSkillsText(Object.fromEntries((data.team.members || []).map((m, i) => [i, (m.skills || []).join(', ')])));
    } catch (err) { toast.error(apiError(err, 'Could not load developer team settings.')); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  function change(field, value) { setTeam((current) => ({ ...current, [field]: value })); }
  function changeMember(index, field, value) {
    setTeam((current) => ({ ...current, members: current.members.map((m, i) => i === index ? { ...m, [field]: value } : m) }));
  }
  function addMember() { setTeam((current) => ({ ...current, members: [...current.members, { ...BLANK }] })); }
  function removeMember(index) { setTeam((current) => ({ ...current, members: current.members.filter((_, i) => i !== index) })); }
  async function save() {
    setSaving(true);
    try {
      const members = team.members.map((m, i) => ({ ...m, skills: (skillsText[i] ?? (m.skills || []).join(', ')).split(',').map((s) => s.trim()).filter(Boolean) }));
      const { data } = await api.put('/developers/admin', { title: team.title, intro: team.intro, contactHeading: team.contactHeading, members });
      setTeam(data.team); toast.success('Developer Team changes saved.');
      setSkillsText(Object.fromEntries((data.team.members || []).map((m, i) => [i, (m.skills || []).join(', ')])));
    } catch (err) { toast.error(apiError(err, 'Could not save the Developer Team page.')); }
    finally { setSaving(false); }
  }
  async function publish(published) {
    try { const { data } = await api.patch('/developers/admin/publish', { published }); setTeam(data.team); toast.success(data.message); }
    catch (err) { toast.error(apiError(err)); }
  }
  async function restore() {
    try { const { data } = await api.post('/developers/admin/restore'); setTeam(data.team); toast.success(data.message); }
    catch (err) { toast.error(apiError(err)); }
  }
  async function permanentlyRemove() {
    try { const { data } = await api.delete('/developers/admin'); setTeam(data.team); setConfirmDelete(false); toast.success(data.message); }
    catch (err) { toast.error(apiError(err)); }
  }
  if (loading) return <div className="admin-card"><Loading label="Loading Developer Team…" /></div>;
  if (!team) return <div className="admin-card p-6">Unable to load the Developer Team page. Refresh to try again.</div>;
  return <>
    <AdminPageHeader eyebrow="Content management" title="Developer Team" description="Edit team profiles and control whether the public Developer Team page is visible.">
      <Link to="/developers" target="_blank" className="admin-btn-ghost"><ExternalLink size={15}/> View page</Link>
      {team.deleted ? <button type="button" onClick={restore} className="admin-btn-primary"><RotateCcw size={15}/> Restore page</button> : team.published ? <button type="button" onClick={() => publish(false)} className="admin-btn-ghost"><EyeOff size={15}/> Hide page</button> : <button type="button" onClick={() => publish(true)} className="admin-btn-primary"><Eye size={15}/> Publish page</button>}
    </AdminPageHeader>
    <div className="admin-card mb-6 space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-brand-navy">Page details</h2><p className="mt-1 text-xs text-slate-500">Public title, introduction and contact section heading.</p></div><span className={`badge ${team.deleted ? 'bg-rose-100 text-rose-700' : team.published ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{team.deleted ? 'Removed' : team.published ? 'Published' : 'Hidden / Draft'}</span></div>
      <label className="block"><span className="admin-label">Page title</span><input className="admin-input" value={team.title} onChange={e=>change('title',e.target.value)}/></label>
      <label className="block"><span className="admin-label">Introduction</span><textarea rows="3" className="admin-input" value={team.intro} onChange={e=>change('intro',e.target.value)}/></label>
      <label className="block"><span className="admin-label">Contact section heading</span><input className="admin-input" value={team.contactHeading} onChange={e=>change('contactHeading',e.target.value)}/></label>
    </div>
    <div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="font-display text-xl font-bold text-brand-navy">Team members</h2><p className="text-xs text-slate-500">Names, roles, biographies, photos, skills and contact details.</p></div><button type="button" onClick={addMember} className="admin-btn-ghost"><Plus size={15}/> Add member</button></div>
    <div className="space-y-5">
      {team.members.map((member, index) => <section key={member._id || index} className="admin-card space-y-4 p-5">
        <div className="flex items-center justify-between"><h3 className="font-bold text-brand-navy">Member {index + 1}</h3><button type="button" onClick={()=>removeMember(index)} className="admin-btn-danger"><Trash2 size={14}/> Remove member</button></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="admin-label">Full name</span><input className="admin-input" value={member.name} onChange={e=>changeMember(index,'name',e.target.value)}/></label>
          <label><span className="admin-label">Role</span><input className="admin-input" value={member.role} onChange={e=>changeMember(index,'role',e.target.value)}/></label>
          <label><span className="admin-label">Email</span><input type="email" className="admin-input" value={member.email} onChange={e=>changeMember(index,'email',e.target.value)}/></label>
          <label><span className="admin-label">Phone</span><input className="admin-input" value={member.phone} onChange={e=>changeMember(index,'phone',e.target.value)}/></label>
          <label className="sm:col-span-2"><span className="admin-label">Photo URL or uploaded image path</span><input className="admin-input" placeholder="/uploads/filename.jpg or https://…" value={member.photo} onChange={e=>changeMember(index,'photo',e.target.value)}/></label>
          <label className="sm:col-span-2"><span className="admin-label">Biography</span><textarea rows="3" className="admin-input" value={member.bio} onChange={e=>changeMember(index,'bio',e.target.value)}/></label>
          <label className="sm:col-span-2"><span className="admin-label">Skills (comma-separated)</span><input className="admin-input" value={skillsText[index] ?? (member.skills || []).join(', ')} onChange={e=>setSkillsText(current=>({...current,[index]:e.target.value}))}/></label>
        </div>
      </section>)}
    </div>
    <div className="mt-6 flex flex-wrap justify-between gap-3"><button type="button" onClick={()=>setConfirmDelete(true)} disabled={team.deleted} className="admin-btn-danger"><Trash2 size={15}/> Permanently remove page</button><button type="button" onClick={save} disabled={saving} className="admin-btn-primary"><Save size={15}/>{saving ? 'Saving…' : 'Save changes'}</button></div>
    <ConfirmDialog open={confirmDelete} onClose={()=>setConfirmDelete(false)} onConfirm={permanentlyRemove} title="Permanently remove Developer Team page?" message="This hides the page from visitors and marks it as removed. You can restore it later from this admin screen." />
  </>;
}
