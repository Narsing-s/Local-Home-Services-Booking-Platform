"use client";
import { useState } from "react";
import { ArrowLeft, CalendarDays, Flower2, MapPin, ShieldCheck } from "lucide-react";
import { hasSupabase, supabase } from "@/lib/supabase";
import { makeId, readDemoBookings, writeDemoBookings, Booking } from "@/lib/bookings";

const rituals = ["Satyanarayana Swamy Vratham","Gruhapravesam","Ganapathi Homam","Rudrabhishekam","Marriage ceremony","Naming ceremony","Lakshmi Pooja","Navagraha Shanti","Other"];
const initial = { customer_name:"", phone:"", work_type:rituals[0], language:"Telugu", samagri:"Need priest to arrange samagri", description:"", area:"", address:"", preferred_date:"", preferred_time:"Morning (8 AM – 12 PM)" };
export default function PoojariBookingPage(){
 const [form,setForm]=useState(initial),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const set=(key:keyof typeof initial,value:string)=>setForm(p=>({...p,[key]:value}));
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");
  try{
   const booking:Booking={...form,id:makeId(),created_at:new Date().toISOString(),service:"Poojari",description:form.description+" | Language: "+form.language+" | Samagri: "+form.samagri,status:"pending",booking_fee:100,payment_status:"unpaid"};
   if(hasSupabase&&supabase){const {error}=await supabase.from("bookings").insert(booking);if(error)throw error;}
   else writeDemoBookings([booking,...readDemoBookings()]);
   setMessage("Poojari request "+booking.id+" submitted. The team will confirm priest availability. No payment is taken now.");setForm(initial);
  }catch(err){setMessage(err instanceof Error?err.message:"Unable to submit. Please try again.");}finally{setBusy(false);}
 }
 return <main className="min-h-screen bg-[#f7f8f4] text-[#17251f]"><header className="bg-white border-b"><div className="container h-16 flex items-center justify-between"><a href="/" className="flex items-center gap-2 font-bold"><ArrowLeft size={17}/> KaamSetu</a><span className="text-xs font-bold text-[#176b50]">POOJARI SERVICES</span></div></header>
 <section className="container py-12 max-w-4xl"><div className="rounded-3xl bg-[#fff1e8] p-8 md:p-10 mb-8"><div className="w-14 h-14 rounded-2xl bg-white text-[#a34b20] grid place-items-center"><Flower2 size={28}/></div><p className="eyebrow text-[#a34b20] mt-5">TRADITION, WITH CONVENIENCE</p><h1 className="text-4xl md:text-5xl font-black mt-2">Book a Poojari</h1><p className="mt-4 text-[#72584a] leading-7 max-w-2xl">Request a priest for home rituals and ceremonies. Choose the pooja, preferred language and samagri arrangement. Our team will confirm availability before your booking is approved.</p></div>
 <form onSubmit={submit} className="card p-6 md:p-8"><div className="flex items-center gap-3 mb-6"><CalendarDays className="text-[#176b50]"/><div><h2 className="text-2xl font-black">Pooja booking request</h2><p className="text-sm text-gray-500">Required fields are marked *</p></div></div>{message&&<p role="status" className="p-4 rounded-xl bg-[#eff7e9] text-sm text-[#245b3d] mb-5">{message}</p>}
 <div className="grid sm:grid-cols-2 gap-5"><div><label className="label">Full name *</label><input className="field" required value={form.customer_name} onChange={e=>set("customer_name",e.target.value)}/></div><div><label className="label">Mobile number *</label><input className="field" required inputMode="tel" pattern="[0-9+() -]{10,15}" value={form.phone} onChange={e=>set("phone",e.target.value)}/></div>
 <div><label className="label">Pooja / ceremony *</label><select className="field" value={form.work_type} onChange={e=>set("work_type",e.target.value)}>{rituals.map(x=><option key={x}>{x}</option>)}</select></div><div><label className="label">Preferred language *</label><select className="field" value={form.language} onChange={e=>set("language",e.target.value)}>{["Telugu","Sanskrit","Hindi","Tamil","Kannada","English"].map(x=><option key={x}>{x}</option>)}</select></div>
 <div className="sm:col-span-2"><label className="label">Samagri arrangement *</label><select className="field" value={form.samagri} onChange={e=>set("samagri",e.target.value)}><option>Need priest to arrange samagri</option><option>Customer will arrange samagri</option><option>Discuss after confirmation</option></select></div>
 <div><label className="label">Preferred date *</label><input type="date" min={new Date().toISOString().slice(0,10)} className="field" required value={form.preferred_date} onChange={e=>set("preferred_date",e.target.value)}/></div><div><label className="label">Preferred time</label><select className="field" value={form.preferred_time} onChange={e=>set("preferred_time",e.target.value)}>{["Morning (8 AM – 12 PM)","Afternoon (12 PM – 4 PM)","Evening (4 PM – 7 PM)","Any time"].map(x=><option key={x}>{x}</option>)}</select></div>
 <div><label className="label">Area / locality *</label><input className="field" required value={form.area} onChange={e=>set("area",e.target.value)} placeholder="Your locality"/></div><div><label className="label">Full address *</label><input className="field" required value={form.address} onChange={e=>set("address",e.target.value)} placeholder="House, street, landmark, PIN"/></div>
 <div className="sm:col-span-2"><label className="label">Additional details</label><textarea className="field min-h-24" value={form.description} onChange={e=>set("description",e.target.value)} placeholder="Gotram, family details, number of participants or special requirements (optional)"/></div></div>
 <div className="mt-6 rounded-xl bg-[#f6f8f3] p-4 flex gap-3"><ShieldCheck className="shrink-0 text-[#176b50]"/><p className="text-xs text-gray-600 leading-5">₹100 booking fee is recorded only after admin approval. Priest dakshina and samagri costs are discussed and agreed separately with the priest. Submitting this form is a request, not a confirmed appointment.</p></div>
 <button disabled={busy} className="btn btn-primary w-full mt-6 disabled:opacity-60">{busy?"Submitting...":"Submit Poojari request"}</button></form></section></main>;
}
