"use client";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Clock3, Hammer, House, MapPin, Paintbrush, ShieldCheck, Wrench, Zap, Menu, X, BadgeCheck, Flower2, Sparkles } from "lucide-react";
import { hasSupabase, supabase } from "@/lib/supabase";
import { Booking, makeId, readDemoBookings, writeDemoBookings } from "@/lib/bookings";

const services = [
  { name: "Painter", detail: "Interior, exterior & touch-ups", icon: Paintbrush, tone: "bg-orange-50 text-orange-700" },
  { name: "Plumber", detail: "Leaks, fittings & repairs", icon: Wrench, tone: "bg-sky-50 text-sky-700" },
  { name: "Mason", detail: "Brickwork, plaster & tiling", icon: Hammer, tone: "bg-amber-50 text-amber-800" },
  { name: "Electrician", detail: "Wiring, fans & installations", icon: Zap, tone: "bg-violet-50 text-violet-700" },
  { name: "Poojari", detail: "Home poojas, vrathams & homams", icon: Flower2, tone: "bg-rose-50 text-rose-700" },
  { name: "Carpenter", detail: "Furniture, doors & woodwork", icon: Hammer, tone: "bg-amber-50 text-amber-800" },
  { name: "AC technician", detail: "AC service & installation", icon: Zap, tone: "bg-cyan-50 text-cyan-700" },
  { name: "Cleaner", detail: "Deep cleaning & maintenance", icon: Sparkles, tone: "bg-lime-50 text-lime-700" }
];
const empty = { customer_name:"", phone:"", service:"Painter", work_type:"", description:"", area:"", address:"", preferred_date:"", preferred_time:"Any time", photo_url:"" };

export default function Home() {
  const [form,setForm] = useState(empty);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [menu,setMenu] = useState(false);
  const [trackPhone,setTrackPhone] = useState("");
  const [trackId,setTrackId] = useState("");
  const [tracked,setTracked] = useState<Booking[]>([]);
  const [demo,setDemo] = useState(false);
  const [catalog,setCatalog] = useState<Array<{name:string;detail:string;icon:any;tone:string}>>(services);
  useEffect(()=>setDemo(!hasSupabase),[]);
  useEffect(()=>{ if(hasSupabase && supabase){ supabase.from("service_categories").select("name,description").eq("active",true).order("name").then(({data})=>{ if(data?.length){ const icons:Record<string,any>={Painter:Paintbrush,Plumber:Wrench,Mason:Hammer,Electrician:Zap,Poojari:Flower2,Carpenter:Hammer,"AC technician":Zap,Cleaner:Sparkles}; setCatalog(data.map(x=>({name:x.name,detail:x.description,icon:icons[x.name]||House,tone:"bg-[#eff5e9] text-forest"}))); } }); } },[]);
  const update = (key: keyof typeof empty, value:string) => setForm(p=>({...p,[key]:value}));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      let customerUserId: string | null = null;
      if (hasSupabase && supabase) { const { data } = await supabase.auth.getUser(); customerUserId = data.user?.id ?? null; }
      const booking = { ...form, customer_user_id: customerUserId, id: makeId(), created_at: new Date().toISOString(), status:"pending" as const, booking_fee:100, payment_status:"unpaid" as const };
      if (hasSupabase && supabase) {
        const { error } = await supabase.from("bookings").insert(booking);
        if (error) throw error;
      } else {
        writeDemoBookings([booking as Booking, ...readDemoBookings()]);
      }
      setMessage(`Request ${booking.id} submitted! Our team will review it and contact you. No payment is taken now.`);
      setForm(empty);
    } catch (err) { setMessage(err instanceof Error ? err.message : "Could not submit your request. Please try again."); }
    finally { setBusy(false); }
  };
  const track = async () => {
    if (!trackPhone.trim() || !trackId.trim()) return;
    if (hasSupabase && supabase) {
      const { data } = await supabase.rpc("track_customer_booking", { lookup_phone: trackPhone.trim(), lookup_booking_id: trackId.trim() });
      setTracked((data || []) as Booking[]);
    } else setTracked(readDemoBookings().filter(b=>b.phone===trackPhone.trim() && b.id.toLowerCase()===trackId.trim().toLowerCase()));
  };
  return <main>
    <header className="bg-paper border-b border-[#e8ece5] sticky top-0 z-30">
      <div className="container h-[76px] flex items-center justify-between">
        <a href="#" className="flex items-center gap-3"><span className="w-10 h-10 rounded-2xl bg-forest text-lime grid place-items-center"><House size={21}/></span><span className="font-black text-xl tracking-tight">kaam<span className="text-forest">setu</span><small className="block text-[9px] tracking-[.2em] text-gray-500 font-bold -mt-1">LOCAL WORK. TRUSTED HANDS.</small></span></a>
        <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-[#526158]"><a href="#services" className="hover:text-forest">Services</a><a href="/poojari" className="hover:text-forest">Poojari booking</a><a href="/customer" className="hover:text-forest">My account</a><a href="/provider" className="hover:text-forest">Join as professional</a><a href="#how" className="hover:text-forest">How it works</a><a href="#book" className="hover:text-forest">Book a professional</a><a href="#track" className="hover:text-forest">Track request</a></nav>
        <div className="hidden md:flex gap-3"><a className="btn btn-light text-sm" href="/admin">Admin login</a><a className="btn btn-primary text-sm" href="#book">Book a service <ArrowRight size={16}/></a></div>
        <button className="md:hidden p-2" onClick={()=>setMenu(!menu)} aria-label="Toggle menu">{menu?<X/>:<Menu/>}</button>
      </div>
feat/advanced-marketplace-portals
      {menu&&<div className="md:hidden px-5 pb-5 grid gap-3 font-semibold"><a href="#services" onClick={()=>setMenu(false)}>Services</a><a href="/poojari" onClick={()=>setMenu(false)}>Poojari booking</a><a href="/customer" onClick={()=>setMenu(false)}>My account</a><a href="/provider" onClick={()=>setMenu(false)}>Join as professional</a><a href="#how" onClick={()=>setMenu(false)}>How it works</a><a href="#book" onClick={()=>setMenu(false)}>Book now</a><a href="/admin">Admin login</a></div>}
=======
      {menu&&<div className="md:hidden px-5 pb-5 grid gap-3 font-semibold"><a href="#services" onClick={()=>setMenu(false)}>Services</a><a href="/poojari" onClick={()=>setMenu(false)}>Poojari booking</a><a href="#how" onClick={()=>setMenu(false)}>How it works</a><a href="#book" onClick={()=>setMenu(false)}>Book now</a><a href="/customer">My bookings</a><a href="/provider">Partner portal</a><a href="/admin">Admin login</a></div>}
main
    </header>

    <section className="relative overflow-hidden bg-[#edf2e9]">
      <div className="absolute -right-24 -top-32 w-[520px] h-[520px] rounded-full border border-[#d7e1d4] hidden lg:block"/><div className="absolute right-16 top-20 w-72 h-72 rounded-full bg-lime/40 blur-3xl"/>
      <div className="container grid lg:grid-cols-[1.05fr_.95fr] gap-12 items-center py-16 md:py-24 relative">
        <div><div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 text-xs font-extrabold text-forest mb-7"><span className="w-2 h-2 rounded-full bg-forest"/> YOUR NEIGHBOURHOOD, SORTED</div>
          <h1 className="text-[46px] sm:text-6xl lg:text-[68px] leading-[1.04] font-black tracking-[-.055em] max-w-[650px]">Good work.<br/><span className="text-forest">Right at</span> your doorstep.</h1>
          <p className="text-[#637168] text-lg leading-8 mt-6 max-w-[510px]">Book local home-service professionals, cleaners and Poojaris. Tell us what you need — we’ll help connect you with the right person.</p>
          <div className="flex flex-wrap gap-3 mt-8"><a href="#book" className="btn btn-primary">Request a professional <ArrowRight size={17}/></a><a href="#how" className="btn btn-light">See how it works</a></div>
          <div className="flex flex-wrap gap-5 mt-9 text-xs font-bold text-[#637168]"><span className="flex items-center gap-2"><ShieldCheck size={16} className="text-forest"/> Admin-reviewed requests</span><span className="flex items-center gap-2"><MapPin size={16} className="text-forest"/> Local area service</span></div>
        </div>
        <div className="relative max-w-[520px] lg:justify-self-end w-full">
          <div className="rounded-[30px] overflow-hidden bg-[#dbe5d8] aspect-[5/4] relative shadow-soft">
            <img src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=85" alt="Professional home maintenance worker" className="w-full h-full object-cover"/>
            <div className="absolute inset-0 bg-gradient-to-t from-[#17251f]/50 via-transparent to-transparent"/>
            <div className="absolute bottom-5 left-5 right-5 bg-white/95 backdrop-blur rounded-2xl p-4 flex items-center justify-between"><div><p className="text-xs text-gray-500 font-semibold">YOUR HOME, IN GOOD HANDS</p><p className="font-black text-lg">One request. A helping hand.</p></div><span className="w-11 h-11 bg-lime rounded-full grid place-items-center"><Check size={22}/></span></div>
          </div>
          <div className="absolute -left-7 top-8 bg-white rounded-2xl p-4 shadow-soft hidden sm:block"><div className="flex -space-x-2 mb-2"><span className="w-8 h-8 rounded-full bg-orange-100 grid place-items-center">🧑‍🔧</span><span className="w-8 h-8 rounded-full bg-sky-100 grid place-items-center">👨‍🎨</span><span className="w-8 h-8 rounded-full bg-lime grid place-items-center">🧱</span></div><p className="font-black text-sm">Skilled local pros</p><p className="text-xs text-gray-500">Across everyday home jobs</p></div>
        </div>
      </div>
    </section>

    <section id="services" className="container py-20"><div className="flex flex-wrap justify-between items-end gap-4 mb-9"><div><p className="eyebrow text-forest mb-3">WHAT CAN WE HELP WITH?</p><h2 className="text-3xl md:text-4xl font-black tracking-tight">The right person for<br className="hidden sm:block"/> the job.</h2></div><p className="text-[#68756d] max-w-sm leading-7">Choose a service to get started. Share the details and your preferred time — we’ll take it from there.</p></div>
feat/advanced-marketplace-portals
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{catalog.map(({name,detail,icon:Icon,tone})=><button key={name} onClick={()=>{update("service",name);document.getElementById("book")?.scrollIntoView({behavior:"smooth"});}} className="card p-6 text-left hover:-translate-y-1 hover:shadow-soft transition group"><span className={`w-14 h-14 rounded-2xl grid place-items-center ${tone}`}><Icon size={26}/></span><h3 className="font-black text-xl mt-5">{name}</h3><p className="text-sm text-gray-500 mt-2">{detail}</p><span className="flex items-center gap-2 text-forest font-bold text-sm mt-6">Book this service <ArrowRight size={15} className="group-hover:translate-x-1 transition"/></span></button>)}</div>
=======
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{services.map(({name,detail,icon:Icon,tone})=><button key={name} onClick={()=>{if(name==="Poojari"){window.location.href="/poojari";return;}update("service",name);document.getElementById("book")?.scrollIntoView({behavior:"smooth"});}} className="card p-6 text-left hover:-translate-y-1 hover:shadow-soft transition group"><span className={`w-14 h-14 rounded-2xl grid place-items-center ${tone}`}><Icon size={26}/></span><h3 className="font-black text-xl mt-5">{name}</h3><p className="text-sm text-gray-500 mt-2">{detail}</p><span className="flex items-center gap-2 text-forest font-bold text-sm mt-6">Book this service <ArrowRight size={15} className="group-hover:translate-x-1 transition"/></span></button>)}</div>
main
    </section>

    <section id="how" className="bg-[#17251f] text-white py-20"><div className="container"><p className="eyebrow text-lime mb-3">SIMPLE FROM START TO FINISH</p><h2 className="text-3xl md:text-4xl font-black tracking-tight">A better way to get<br/>the work done.</h2><div className="grid md:grid-cols-3 gap-8 mt-12">{[{n:"01",t:"Tell us what you need",d:"Choose a service, describe the work and share your area and address."},{n:"02",t:"We review your request",d:"Our admin team checks the details, confirms availability and approves the booking."},{n:"03",t:"Meet and agree on site",d:"The professional visits your location. You discuss and agree the actual work price directly on site."}].map(x=><div key={x.n} className="border-t border-white/20 pt-5"><span className="text-lime font-black text-sm">{x.n}</span><h3 className="font-black text-xl mt-5">{x.t}</h3><p className="text-white/60 leading-7 mt-3">{x.d}</p></div>)}</div></div></section>

    <section id="book" className="container py-20"><div className="grid lg:grid-cols-[.72fr_1.28fr] gap-12 items-start"><div className="lg:sticky lg:top-28"><p className="eyebrow text-forest mb-3">LET'S GET IT SORTED</p><h2 className="text-4xl md:text-5xl font-black tracking-tight leading-[1.08]">Tell us about<br/>your <span className="text-forest">work.</span></h2><p className="text-[#68756d] leading-7 mt-5 max-w-sm">A few details help us understand the job and find the right professional in your area.</p><div className="card p-5 mt-8"><div className="flex items-center gap-3"><span className="w-10 h-10 rounded-xl bg-lime grid place-items-center"><BadgeCheck size={20}/></span><div><p className="font-black">No surprise labour pricing</p><p className="text-xs text-gray-500 mt-1">Work cost is discussed at your site.</p></div></div><div className="border-t mt-4 pt-4 flex justify-between items-center"><span className="text-sm text-gray-500">Booking fee after approval</span><strong className="text-2xl">₹100</strong></div><p className="text-[11px] text-gray-400 mt-2">Fee is not collected at request submission. Admin confirms the booking first.</p></div></div>
      <form onSubmit={submit} className="card p-6 md:p-8"><div className="flex justify-between items-center mb-7"><div><h3 className="font-black text-2xl">Booking request</h3><p className="text-sm text-gray-500 mt-1">Fields marked * are required.</p></div><span className="bg-[#eff5e9] text-forest text-xs font-extrabold rounded-full px-3 py-2">REQUEST FORM</span></div>
        {message&&<div role="status" className="mb-6 rounded-xl bg-[#eff7e9] border border-[#d7e9cc] p-4 text-sm text-[#245b3d]">{message}</div>}
        <div className="grid sm:grid-cols-2 gap-5">
          <div><label className="label">Your full name *</label><input className="field" required value={form.customer_name} onChange={e=>update("customer_name",e.target.value)} placeholder="Enter your name"/></div>
          <div><label className="label">Mobile number *</label><input className="field" required inputMode="tel" pattern="[0-9+() -]{10,15}" value={form.phone} onChange={e=>update("phone",e.target.value)} placeholder="10-digit mobile number"/></div>
feat/advanced-marketplace-portals
          <div><label className="label">Service required *</label><select className="field" value={form.service} onChange={e=>update("service",e.target.value)}>{[...catalog.map(s=>s.name),"Other"].map(s=><option key={s}>{s}</option>)}</select></div>
=======
          <div><label className="label">Service required *</label><select className="field" value={form.service} onChange={e=>update("service",e.target.value)}>{[...services.filter(s=>s.name!=="Poojari").map(s=>s.name),"Other"].map(s=><option key={s}>{s}</option>)}</select></div>
main
          <div><label className="label">Type of work *</label><input className="field" required value={form.work_type} onChange={e=>update("work_type",e.target.value)} placeholder="e.g. Bathroom pipe repair"/></div>
          <div className="sm:col-span-2"><label className="label">Describe the work *</label><textarea className="field min-h-28 resize-y" required minLength={10} value={form.description} onChange={e=>update("description",e.target.value)} placeholder="Explain what needs to be done, approximate size, materials or any special requirements..."/></div>
          <div><label className="label">Area / locality *</label><input className="field" required value={form.area} onChange={e=>update("area",e.target.value)} placeholder="e.g. Madhurawada"/></div>
          <div><label className="label">Preferred date *</label><input type="date" min={new Date().toISOString().slice(0,10)} className="field" required value={form.preferred_date} onChange={e=>update("preferred_date",e.target.value)}/></div>
          <div className="sm:col-span-2"><label className="label">Full work address *</label><textarea className="field min-h-20 resize-y" required value={form.address} onChange={e=>update("address",e.target.value)} placeholder="House / flat, street, landmark, city, PIN code"/></div>
          <div><label className="label">Preferred time</label><select className="field" value={form.preferred_time} onChange={e=>update("preferred_time",e.target.value)}>{["Any time","Morning (8 AM – 12 PM)","Afternoon (12 PM – 4 PM)","Evening (4 PM – 7 PM)"].map(x=><option key={x}>{x}</option>)}</select></div>
          <div><label className="label">Work photo URL (optional)</label><input className="field" type="url" value={form.photo_url} onChange={e=>update("photo_url",e.target.value)} placeholder="Paste a photo link if available"/></div>
        </div>
        <div className="bg-[#f6f8f3] rounded-xl p-4 mt-6 flex gap-3"><ShieldCheck size={19} className="text-forest shrink-0 mt-0.5"/><p className="text-xs text-[#647168] leading-5">Submitting this form sends a request, not a confirmed appointment. Our admin team will review it. The ₹100 booking fee is due only after approval; actual labour charges are agreed directly with the professional at your location.</p></div>
        <button disabled={busy} className="btn btn-primary w-full mt-6 disabled:opacity-60">{busy?"Submitting request...":"Submit booking request"} <ArrowRight size={17}/></button>
      </form></div></section>

    <section id="track" className="bg-[#edf2e9] py-16"><div className="container max-w-3xl"><div className="text-center"><p className="eyebrow text-forest mb-3">KEEP IN THE LOOP</p><h2 className="text-3xl font-black">Track your request</h2><p className="text-gray-500 mt-2">Enter your booking reference and the mobile number used.</p></div><div className="grid sm:grid-cols-[1fr_1fr_auto] gap-2 mt-7"><input className="field" value={trackId} onChange={e=>setTrackId(e.target.value)} placeholder="Booking reference (e.g. KS-1234567)"/><input className="field" value={trackPhone} onChange={e=>setTrackPhone(e.target.value)} placeholder="Your mobile number"/><button className="btn btn-dark shrink-0" onClick={track}>Find booking</button></div>{tracked.length>0&&<div className="grid gap-3 mt-5">{tracked.map(b=><div key={b.id} className="card p-4 flex flex-wrap justify-between gap-3"><div><p className="font-black">{b.service} · {b.work_type}</p><p className="text-xs text-gray-500 mt-1">{b.id} · {b.area}</p></div><span className="text-xs font-bold rounded-full bg-[#eff5e9] text-forest px-3 py-2 self-center">{b.status}</span></div>)}</div>}{tracked.length===0&&trackPhone&&<p className="text-center text-sm text-gray-500 mt-4">No matching bookings found yet. Check the mobile number and try again.</p>}</div></section>

feat/advanced-marketplace-portals
    <footer className="bg-[#17251f] text-white py-10"><div className="container flex flex-col sm:flex-row justify-between gap-6"><div><p className="font-black text-2xl">kaam<span className="text-lime">setu</span></p><p className="text-white/50 text-sm mt-2">Local work. Trusted hands.</p></div><div className="text-sm text-white/60 flex flex-col sm:items-end gap-2"><a href="/customer" className="hover:text-lime">Customer portal</a><a href="/provider" className="hover:text-lime">Professional portal</a><a href="/admin" className="hover:text-lime">Admin portal</a><p>© {new Date().getFullYear()} KaamSetu. All rights reserved.</p></div></div></footer>
=======
    <footer className="bg-[#17251f] text-white py-10"><div className="container flex flex-col sm:flex-row justify-between gap-6"><div><p className="font-black text-2xl">kaam<span className="text-lime">setu</span></p><p className="text-white/50 text-sm mt-2">Local work. Trusted hands.</p></div><div className="text-sm text-white/60 flex flex-col sm:items-end gap-2"><a href="/customer" className="hover:text-lime">Customer portal</a><a href="/provider" className="hover:text-lime">Professional portal</a><a href="/poojari/provider" className="hover:text-lime">Poojari partner portal</a><a href="/admin" className="hover:text-lime">Admin portal</a><p>© {new Date().getFullYear()} KaamSetu. All rights reserved.</p></div></div></footer>
    main
    {demo&&<div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:w-auto bg-[#17251f] text-white text-[11px] px-4 py-3 rounded-xl shadow-xl z-40">Demo storage active · Add Supabase credentials for shared live bookings.</div>}
  </main>;
}