import { useEffect,useState } from "react";

export default function AdminSettings(){

 const [form,setForm]=useState({});

 const load=async()=>{
  const res=await fetch("http://localhost:5000/api/settings");
  setForm(await res.json());
 };

 useEffect(()=>{ load(); },[]);

 const save=async e=>{
  e.preventDefault();

  await fetch("http://localhost:5000/api/settings",{
   method:"PUT",
   headers:{ "Content-Type":"application/json" },
   body:JSON.stringify(form)
  });

  alert("Settings Saved");
 };

 return(
 <div className="p-6 space-y-6">

 <h2 className="text-2xl font-bold">System Settings</h2>

 <form onSubmit={save} className="bg-white p-6 rounded shadow space-y-4">

 <div>
 <label>Email</label>
 <input
 className="border p-2 w-full"
 value={form.systemEmail||""}
 onChange={e=>setForm({...form,systemEmail:e.target.value})}/>
 </div>

 <div>
 <label>Prediction Threshold</label>
 <input type="number"
 step="0.1"
 className="border p-2 w-full"
 value={form.predictionThreshold||0}
 onChange={e=>setForm({...form,predictionThreshold:e.target.value})}/>
 </div>

 <div>
 <label>API Limit</label>
 <input type="number"
 className="border p-2 w-full"
 value={form.apiLimit||0}
 onChange={e=>setForm({...form,apiLimit:e.target.value})}/>
 </div>

 <div>
 <label>Backup Frequency</label>
 <select
 className="border p-2 w-full"
 value={form.backupFrequency||""}
 onChange={e=>setForm({...form,backupFrequency:e.target.value})}>
 <option>Daily</option>
 <option>Weekly</option>
 <option>Monthly</option>
 </select>
 </div>

 <div className="flex items-center gap-2">
 <input type="checkbox"
 checked={form.maintenanceMode||false}
 onChange={e=>setForm({...form,maintenanceMode:e.target.checked})}/>
 Maintenance Mode
 </div>

 <button className="bg-blue-600 text-white px-6 py-2 rounded">
 Save Settings
 </button>

 </form>

 </div>
 );
}
