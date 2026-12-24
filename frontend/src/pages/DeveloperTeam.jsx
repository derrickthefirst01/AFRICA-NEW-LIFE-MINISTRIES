import { useEffect, useState } from 'react';
import { Mail, Phone, Code2, Sparkles, Users, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { apiError, mediaUrl } from '../services/api';
import Loading from '../components/Loading';
import { usePageMeta } from '../hooks/usePageMeta';

export default function DeveloperTeam() {
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  usePageMeta('Developer Team · Africa New Life Bugesera', 'Meet the developers behind the Africa New Life Bugesera website.');
  useEffect(() => {
    let active = true;
    api.get('/developers').then(({ data }) => { if (active) setTeam(data.team); })
      .catch((err) => { if (active) setError(apiError(err, 'The Developer Team page is not available.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <div className="min-h-[60vh] pt-32"><Loading label="Loading developer team…" /></div>;
  if (error || !team) return <section className="container-x py-36 text-center"><h1 className="font-display text-3xl font-bold text-brand-navy">Developer Team</h1><p className="mt-3 text-ink/60">{error || 'This page is not available right now.'}</p><Link to="/" className="btn-primary mt-6 inline-flex">Return home</Link></section>;

  return (
    <div className="bg-brand-cream">
      <section className="relative overflow-hidden bg-brand-navy pb-20 pt-36 text-white">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-green/20 blur-3xl" />
        <div className="container-x relative">
          <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-brand-gold">Behind the digital experience</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-6xl">{team.title || 'Developer Team'}</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-white/70">{team.intro}</p>
          <div className="mt-8 flex items-center gap-3 text-sm font-semibold text-white/60"><Users size={18} /> {team.members?.length || 0} team members</div>
        </div>
      </section>
      <section className="container-x py-16 sm:py-20">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {(team.members || []).map((member, index) => (
            <article key={member._id || member.name} className="group overflow-hidden rounded-3xl border border-brand-navy/5 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-xl">
              <div className="relative flex h-64 items-center justify-center overflow-hidden bg-gradient-to-br from-brand-greenLight to-brand-cream">
                {member.photo ? <img src={mediaUrl(member.photo)} alt={member.name} className="h-full w-full object-cover" /> : <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-brand-green text-4xl font-black text-white shadow-lg">{member.name.split(/\s+/).map((part) => part[0]).slice(0,2).join('').toUpperCase()}</div>}
                <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-brand-green">0{index + 1}</span>
              </div>
              <div className="p-7">
                <h2 className="font-display text-2xl font-bold text-brand-navy">{member.name}</h2>
                <p className="mt-1 text-sm font-bold text-brand-green">{member.role}</p>
                <p className="mt-4 text-sm leading-7 text-ink/65">{member.bio}</p>
                {!!member.skills?.length && <div className="mt-5 flex flex-wrap gap-2">{member.skills.map((skill) => <span key={skill} className="rounded-full bg-brand-greenLight px-3 py-1.5 text-[11px] font-bold text-brand-greenDark">{skill}</span>)}</div>}
                <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                  {member.email && <a href={`mailto:${member.email}`} className="flex items-center gap-2 break-all text-xs font-semibold text-slate-600 hover:text-brand-green"><Mail size={15}/>{member.email}</a>}
                  {member.phone && <a href={`tel:${member.phone.replace(/[^+\d]/g, '')}`} className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-brand-green"><Phone size={15}/>{member.phone}</a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="container-x pb-20">
        <div className="rounded-3xl bg-brand-green px-7 py-10 text-white sm:px-12 sm:py-14">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-white/70"><Sparkles size={14} className="mr-2 inline"/> {team.contactHeading || 'Get in Touch'}</p><h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Have a question about this website?</h2><p className="mt-3 max-w-xl text-sm leading-7 text-white/75">Reach out to the team behind this digital experience.</p></div>
            <a href="mailto:derrickkwizera771@gmail.com" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-extrabold text-brand-green shadow-lg transition hover:-translate-y-0.5">Contact the team <ArrowUpRight size={17}/></a>
          </div>
        </div>
      </section>
    </div>
  );
}
