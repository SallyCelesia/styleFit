import { useEffect, useState } from "react";
import { ArrowRight, Check, ClipboardList, Eye, Layers, LayoutDashboard, Package, Pencil, Plus, Scissors, Shirt, Store, Trash2, Upload, Users, X } from "lucide-react";
import { Link } from "react-router-dom";
import { apiRequest } from "./api";

const sections=[
  {id:"overview",label:"Dashboard",icon:LayoutDashboard},
  {id:"products",label:"Products",icon:Shirt},
  {id:"collections",label:"Collections",icon:Layers},
  {id:"components",label:"Outfit components",icon:Scissors},
  {id:"requests",label:"Design requests",icon:ClipboardList},
  {id:"customers",label:"Customers",icon:Users},
  {id:"orders",label:"Orders",icon:Package}
];
const componentTypes=["Neck","Sleeve","Bottom"];
const inputClass="mt-1.5 w-full rounded-xl border border-[#e4d7cb] bg-white px-3.5 py-2.5 text-sm text-[#30231d] outline-none focus:border-[#a15d3d]";
const buttonClass="inline-flex items-center justify-center gap-2 rounded-full bg-[#38251d] px-4 py-2.5 text-xs font-semibold tracking-wide text-white transition hover:bg-[#70432f]";
const secondaryButtonClass="inline-flex items-center justify-center gap-2 rounded-full border border-[#bca18f] px-4 py-2.5 text-xs font-semibold text-[#70432f] transition hover:bg-[#f4e8df]";

function ImagePicker({value,onChange,label="Upload image"}){
  const [error,setError]=useState("");
  const handleChange=event=>{
    const file=event.target.files?.[0];
    if(!file)return;
    if(!file.type.startsWith("image/")){
      setError("Choose an image file.");
      return;
    }
    if(file.size>5*1024*1024){
      setError("Images must be 5 MB or smaller.");
      return;
    }
    const reader=new FileReader();
    reader.onload=()=>{
      if(typeof reader.result!=="string"){
        setError("The image could not be read. Please try another file.");
        return;
      }
      onChange(reader.result);
      setError("");
    };
    reader.onerror=()=>setError("The image could not be read. Please try another file.");
    reader.readAsDataURL(file);
  };
  return <div>
    <label className="block text-xs font-semibold text-[#69544a]">{label}
      <span className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#cdb6a5] bg-[#fbf7f2] px-4 py-3 text-xs font-medium text-[#70432f] hover:bg-[#f4e8df]"><Upload size={15}/> Choose image<input type="file" accept="image/*" onChange={handleChange} className="sr-only"/></span>
    </label>
    {error&&<p role="alert" className="mt-1.5 text-xs text-red-700">{error}</p>}
    {value&&<img src={value} alt="Selected upload preview" className="mt-3 h-32 w-full rounded-xl bg-[#f3e9e0] object-contain p-2"/>}
  </div>;
}

function StatCard({label,value,detail,icon:Icon}){
  return <article className="rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-5">
    <div className="flex items-start justify-between gap-3"><div><p className="text-xs text-[#8a786d]">{label}</p><p className="mt-2 font-display text-3xl">{value}</p></div><span className="rounded-xl bg-[#f4e8df] p-2.5 text-[#8d4b31]"><Icon size={18}/></span></div>
    <p className="mt-2 text-[11px] text-[#8a786d]">{detail}</p>
  </article>;
}

function ProductEditor({product,categoryNames,onSave,onCancel}){
  const [form,setForm]=useState(()=>product?{...product}:{name:"",category:categoryNames[0]??"Evening Gowns",price:"",old:"",sizes:"XS – XXL",fabric:"",color:"",tag:"New arrival",desc:"",image:""});
  const [error,setError]=useState("");
  const update=(key,value)=>setForm(current=>({...current,[key]:value}));
  const submit=event=>{
    event.preventDefault();
    if(!form.image){
      setError("Upload a product image before saving.");
      return;
    }
    const price=Number(form.price);
    const old=Number(form.old||form.price);
    if(!Number.isFinite(price)||price<=0||!Number.isFinite(old)||old<price){
      setError("Enter a valid price and a compare-at price equal to or higher than the selling price.");
      return;
    }
    onSave({...form,id:product?.id,price,old,discount:old?Math.round((old-price)/old*100):0,rating:Number(form.rating??5),reviews:Number(form.reviews??0)});
  };
  return <form onSubmit={submit} className="rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-5 sm:p-6">
    <div className="mb-5 flex items-center justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#a15d3d]">{product?"EDIT PRODUCT":"NEW PRODUCT"}</p><h3 className="mt-1 font-display text-2xl">{product?"Update product details":"Add a product card"}</h3></div><button type="button" aria-label="Close product form" onClick={onCancel} className="rounded-full p-2 text-[#806d62] hover:bg-[#f4e8df]"><X size={18}/></button></div>
    <div className="grid gap-4 md:grid-cols-2">
      <label className="text-xs font-semibold text-[#69544a]">Product name<input required value={form.name} onChange={event=>update("name",event.target.value)} className={inputClass}/></label>
      <label className="text-xs font-semibold text-[#69544a]">Category<input required list="admin-product-categories" value={form.category} onChange={event=>update("category",event.target.value)} className={inputClass}/><datalist id="admin-product-categories">{categoryNames.map(name=><option key={name}>{name}</option>)}</datalist></label>
      <label className="text-xs font-semibold text-[#69544a]">Selling price (₹)<input required type="number" min="1" value={form.price} onChange={event=>update("price",event.target.value)} className={inputClass}/></label>
      <label className="text-xs font-semibold text-[#69544a]">Compare-at price (₹)<input type="number" min="1" value={form.old} onChange={event=>update("old",event.target.value)} className={inputClass}/></label>
      <label className="text-xs font-semibold text-[#69544a]">Available sizes<input required value={form.sizes} onChange={event=>update("sizes",event.target.value)} className={inputClass}/></label>
      <label className="text-xs font-semibold text-[#69544a]">Fabric<input required value={form.fabric} onChange={event=>update("fabric",event.target.value)} className={inputClass}/></label>
      <label className="text-xs font-semibold text-[#69544a]">Colour<input required value={form.color} onChange={event=>update("color",event.target.value)} className={inputClass}/></label>
      <label className="text-xs font-semibold text-[#69544a]">Product tag<input value={form.tag} onChange={event=>update("tag",event.target.value)} className={inputClass}/></label>
      <label className="text-xs font-semibold text-[#69544a] md:col-span-2">Description<textarea required rows="3" value={form.desc} onChange={event=>update("desc",event.target.value)} className={inputClass}/></label>
      <div className="md:col-span-2"><ImagePicker value={form.image} onChange={image=>update("image",image)} label="Product card image"/></div>
    </div>
    {error&&<p role="alert" className="mt-4 text-xs text-red-700">{error}</p>}
    <div className="mt-5 flex flex-wrap gap-3"><button className={buttonClass} type="submit">{product?"SAVE PRODUCT":"PUBLISH PRODUCT"}</button><button type="button" onClick={onCancel} className={secondaryButtonClass}>Cancel</button></div>
  </form>;
}

function CollectionEditor({collection,categoryNames,onSave,onCancel}){
  const [form,setForm]=useState(()=>collection?{...collection}:{name:"",category:categoryNames[0]??"",description:"",image:"",published:true});
  const [error,setError]=useState("");
  const update=(key,value)=>setForm(current=>({...current,[key]:value}));
  const submit=event=>{
    event.preventDefault();
    if(!form.image){
      setError("Upload a collection image before saving.");
      return;
    }
    onSave({...form,id:collection?.id});
  };
  return <form onSubmit={submit} className="rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-5">
    <div className="mb-4 flex items-center justify-between gap-3"><h3 className="font-display text-2xl">{collection?"Edit collection":"Upload a collection"}</h3><button type="button" aria-label="Close collection form" onClick={onCancel} className="rounded-full p-2 text-[#806d62] hover:bg-[#f4e8df]"><X size={18}/></button></div>
    <div className="grid gap-4 md:grid-cols-2">
      <label className="text-xs font-semibold text-[#69544a]">Collection name<input required value={form.name} onChange={event=>update("name",event.target.value)} className={inputClass}/></label>
      <label className="text-xs font-semibold text-[#69544a]">Shop category<select value={form.category} onChange={event=>update("category",event.target.value)} className={inputClass}>{categoryNames.map(name=><option key={name}>{name}</option>)}</select></label>
      <label className="text-xs font-semibold text-[#69544a] md:col-span-2">Description<textarea required rows="2" value={form.description} onChange={event=>update("description",event.target.value)} className={inputClass}/></label>
      <div className="md:col-span-2"><ImagePicker value={form.image} onChange={image=>update("image",image)} label="Collection cover image"/></div>
    </div>
    <label className="mt-4 flex items-center gap-2 text-xs font-medium text-[#69544a]"><input type="checkbox" checked={form.published} onChange={event=>update("published",event.target.checked)} className="accent-[#8d4b31]"/> Publish this collection on the storefront</label>
    {error&&<p role="alert" className="mt-3 text-xs text-red-700">{error}</p>}
    <div className="mt-4 flex gap-3"><button className={buttonClass} type="submit">{collection?"SAVE CHANGES":"PUBLISH COLLECTION"}</button><button type="button" onClick={onCancel} className={secondaryButtonClass}>Cancel</button></div>
  </form>;
}

function ComponentEditor({component,onSave,onCancel}){
  const [form,setForm]=useState(()=>component?{...component}:{name:"",type:"Neck",description:"",image:""});
  const [error,setError]=useState("");
  const update=(key,value)=>setForm(current=>({...current,[key]:value}));
  const submit=event=>{
    event.preventDefault();
    if(!form.image){
      setError("Upload an image for this outfit component.");
      return;
    }
    onSave({...form,id:component?.id});
  };
  return <form onSubmit={submit} className="rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-5">
    <div className="mb-4 flex items-center justify-between gap-3"><h3 className="font-display text-2xl">{component?"Edit outfit component":"Add outfit component"}</h3><button type="button" aria-label="Close component form" onClick={onCancel} className="rounded-full p-2 text-[#806d62] hover:bg-[#f4e8df]"><X size={18}/></button></div>
    <div className="grid gap-4 md:grid-cols-2">
      <label className="text-xs font-semibold text-[#69544a]">Component name<input required value={form.name} onChange={event=>update("name",event.target.value)} className={inputClass}/></label>
      <label className="text-xs font-semibold text-[#69544a]">Section<select value={form.type} onChange={event=>update("type",event.target.value)} className={inputClass}>{componentTypes.map(type=><option key={type}>{type}</option>)}</select></label>
      <label className="text-xs font-semibold text-[#69544a] md:col-span-2">Description<textarea required rows="2" value={form.description} onChange={event=>update("description",event.target.value)} className={inputClass}/></label>
      <div className="md:col-span-2"><ImagePicker value={form.image} onChange={image=>update("image",image)} label="Component image"/></div>
    </div>
    {error&&<p role="alert" className="mt-3 text-xs text-red-700">{error}</p>}
    <div className="mt-4 flex gap-3"><button className={buttonClass} type="submit">{component?"SAVE COMPONENT":"ADD COMPONENT"}</button><button type="button" onClick={onCancel} className={secondaryButtonClass}>Cancel</button></div>
  </form>;
}

function StatusBadge({status}){
  const styles={
    pending:"bg-[#fff3d8] text-[#876222]",
    approved:"bg-[#e6f3e8] text-[#347348]",
    "needs-response":"bg-[#f7e5df] text-[#914f35]",
    accepted:"bg-[#e6f3e8] text-[#347348]",
    cancelled:"bg-[#f0e9e3] text-[#806d62]"
  };
  const labels={pending:"Awaiting review",approved:"Approved","needs-response":"Suggestion sent",accepted:"Accepted",cancelled:"Cancelled"};
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles[status]??styles.pending}`}>{labels[status]??status}</span>;
}

function RequestManager({requests,onRespond}){
  const [suggestions,setSuggestions]=useState({});
  return <div className="space-y-4">
    {requests.length===0?<EmptyState title="No design requests yet" detail="Customer design requests will appear here for review."/>:requests.map(request=><article key={request.id} className="rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        {request.productImage&&<img src={request.productImage} alt={request.productName} className="h-28 w-24 rounded-xl bg-[#f3e9e0] object-contain p-2"/>}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#a15d3d]">{request.customerName||"Customer"} · {request.customerEmail||"Email not provided"}</p><h3 className="mt-1 font-display text-2xl">{request.productName}</h3></div><StatusBadge status={request.status}/></div>
          <p className="mt-1 text-xs text-[#8a786d]">{[request.category,request.size&&`Size ${request.size}`,request.color].filter(Boolean).join(" · ")} · Requests {request.requestCount}/3</p>
          {request.status==="cancelled"&&<p className="mt-3 rounded-xl border border-[#e7c9bd] bg-[#fbefeb] px-4 py-3 text-sm font-semibold text-[#914f35]">Order cancelled by {request.customerName||"the customer"}</p>}
          <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{Object.entries({Height:request.measurements?.height,Bust:request.measurements?.bust,Waist:request.measurements?.waist,Hips:request.measurements?.hip}).map(([label,value])=><div key={label} className="rounded-lg bg-[#f7f1eb] px-3 py-2"><dt className="text-[10px] text-[#8a786d]">{label}</dt><dd className="text-xs font-semibold">{value??"—"} cm</dd></div>)}</dl>
          {(request.stylePreferences?.neckline||request.stylePreferences?.sleeve||request.stylePreferences?.bottom)&&<p className="mt-3 rounded-lg bg-[#f7f1eb] px-3 py-2 text-xs text-[#69544a]">Style choices: {[request.stylePreferences.neckline&&`Neckline: ${request.stylePreferences.neckline}`,request.stylePreferences.sleeve&&`Sleeve: ${request.stylePreferences.sleeve}`,request.stylePreferences.bottom&&`Bottom: ${request.stylePreferences.bottom}`].filter(Boolean).join(" · ")}</p>}
          {request.suggestion&&<div className="mt-3 rounded-xl bg-[#f7f1eb] p-3"><p className="text-[10px] font-semibold uppercase text-[#a16b51]">Current designer suggestion</p><p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-[#69544a]">{request.suggestion}</p></div>}
          {request.referenceImage&&<div className="mt-3 flex items-center gap-3 rounded-xl border border-[#f0e7df] p-3"><img src={request.referenceImage.dataUrl} alt="Customer reference" className="h-16 w-16 rounded-lg bg-[#f3e9e0] object-contain"/><span className="text-xs text-[#69544a]">{request.referenceImage.name}</span></div>}
          {request.status==="pending"&&<div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
            <label className="text-xs font-semibold text-[#69544a]">Suggestion for customer<textarea value={suggestions[request.id]??""} onChange={event=>setSuggestions(current=>({...current,[request.id]:event.target.value}))} rows="2" placeholder="Suggest a design or fit adjustment..." className={inputClass}/></label>
            <button type="button" onClick={()=>onRespond(request.id,"approved","")} className={buttonClass}><Check size={14}/> Approve</button>
            <button type="button" disabled={!suggestions[request.id]?.trim()} onClick={()=>onRespond(request.id,"needs-response",suggestions[request.id].trim())} className={`${secondaryButtonClass} disabled:cursor-not-allowed disabled:opacity-45`}>Send suggestion</button>
          </div>}
        </div>
      </div>
    </article>)}
  </div>;
}

function EmptyState({title,detail}){
  return <div className="rounded-2xl border border-dashed border-[#d9c7b9] bg-[#fffdfa] px-6 py-12 text-center"><p className="font-display text-xl">{title}</p><p className="mt-2 text-xs text-[#8a786d]">{detail}</p></div>;
}

export default function AdminModule({products,collections,components,requests,customers,orders,onSaveProduct,onDeleteProduct,onSaveCollection,onDeleteCollection,onSaveComponent,onDeleteComponent,onRespondToRequest,onLoadRequests,onLoadComponents}){
  const [activeSection,setActiveSection]=useState("overview");
  const [editingProduct,setEditingProduct]=useState(null);
  const [showProductForm,setShowProductForm]=useState(false);
  const [editingCollection,setEditingCollection]=useState(null);
  const [showCollectionForm,setShowCollectionForm]=useState(false);
  const [editingComponent,setEditingComponent]=useState(null);
  const [showComponentForm,setShowComponentForm]=useState(false);
  const [componentFilter,setComponentFilter]=useState("Neck");
  const [customerSearch,setCustomerSearch]=useState("");
  const [selectedCustomer,setSelectedCustomer]=useState(null);
  const [loadError,setLoadError]=useState("");
  useEffect(()=>{
    const token=window.sessionStorage.getItem("stylefit-admin-token");
    if(!token)return undefined;
    let active=true;
    const options={headers:{Authorization:`Bearer ${token}`}};
    const refreshRequests=()=>apiRequest("/api/admin/design-requests",options)
      .then(payload=>{if(active)onLoadRequests(payload.data??[]);})
      .catch(error=>{if(active)setLoadError(error.message)});
    refreshRequests();
    apiRequest("/api/admin/components",options)
      .then(payload=>{if(active)onLoadComponents(payload.data??[]);})
      .catch(error=>{if(active)setLoadError(error.message)});
    const refreshTimer=window.setInterval(refreshRequests,10000);
    return ()=>{active=false;window.clearInterval(refreshTimer)};
  },[onLoadRequests,onLoadComponents]);
  const categoryNames=["Cocktail Dresses","Evening Gowns","Jumpsuits"];
  const pendingCount=requests.filter(request=>request.status==="pending").length;
  const visibleCustomers=customers.filter(customer=>`${customer.name} ${customer.email}`.toLowerCase().includes(customerSearch.toLowerCase()));
  const titles={
    overview:["Designer dashboard","A live overview of StyleFit operations."],
    products:["Product cards","Create and maintain the styles customers can shop."],
    collections:["Collections","Curate image-led collections for the storefront."],
    components:["Outfit components","Manage reusable neck, sleeve, and bottom designs."],
    requests:["Design requests","Review customer measurements and respond as the designer."],
    customers:["Customers","Review customer profiles and design history."],
    orders:["Orders","Track demo orders placed through the customer storefront."]
  };
  const chooseSection=id=>{
    setActiveSection(id);
    setShowProductForm(false);
    setShowCollectionForm(false);
    setShowComponentForm(false);
    setEditingProduct(null);
    setEditingCollection(null);
    setEditingComponent(null);
  };
  return <div className="min-h-screen bg-[#fbf7f2] text-[#30231d]">
    <header className="sticky top-0 z-30 border-b border-[#eadfd5] bg-[#fffdfa]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-360 items-center justify-between gap-4 px-4 sm:px-7">
        <Link to="/" className="font-display text-2xl tracking-['1em']">STYLEFIT<span className="text-[#a85e3e]">.</span><span className="ml-2 hidden text-[10px] font-semibold tracking-[.14em] text-[#8a786d] sm:inline">DESIGNER STUDIO</span></Link>
        <div className="flex items-center gap-2 text-xs font-medium"><Link to="/" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[#70432f] hover:bg-[#f4e8df]"><Store size={15}/> Storefront</Link><span className="hidden text-[#d9c7b9] sm:inline">|</span><span className="hidden text-[#8a786d] sm:inline">Fashion designer · Admin</span></div>
      </div>
    </header>
    <div className="mx-auto grid max-w-360 gap-6 px-4 py-5 sm:px-7 lg:grid-cols-[230px_minmax(0,1fr)] lg:py-8">
      <aside className="h-fit rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-3 lg:sticky lg:top-24">
        <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-[.16em] text-[#a16b51]">Studio</p>
        <nav aria-label="Admin modules" className="flex gap-1 overflow-x-auto lg:flex-col">
          {sections.map(({id,label,icon:Icon})=><button key={id} type="button" onClick={()=>chooseSection(id)} aria-current={activeSection===id?"page":undefined} className={`flex flex-none items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition lg:w-full ${activeSection===id?"bg-[#f4e8df] text-[#70432f]":"text-[#776359] hover:bg-[#fbf7f2]"}`}><Icon size={16}/>{label}{id==="requests"&&pendingCount>0&&<span className="ml-auto rounded-full bg-[#9b4f3b] px-2 py-0.5 text-[9px] text-white">{pendingCount}</span>}</button>)}
        </nav>
        <div className="my-3 border-t border-[#f0e7df]"/>
        <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-[.16em] text-[#a16b51]">Customer modules</p>
        <nav className="grid grid-cols-2 gap-1 lg:grid-cols-1">
          {[["Storefront","/"],["Virtual fitting","/virtualfit"],["Design requests","/design-request"],["Shopping bag","/cart"],["Wishlist","/wishlist"],["Orders","/orders"]].map(([label,to])=><Link key={to} to={to} className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-[#776359] transition hover:bg-[#fbf7f2] hover:text-[#70432f]">{label}<ArrowRight size={12}/></Link>)}
        </nav>
        <p className="mt-3 px-3 text-[10px] leading-4 text-[#9a8b81]">Admin edits are shared with the storefront for this browser session.</p>
      </aside>
      <main className="min-w-0">
        {loadError&&<p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Could not load admin data: {loadError}</p>}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#a15d3d]">FASHION DESIGNER · ADMIN</p><h1 className="mt-1 font-display text-3xl sm:text-4xl">{titles[activeSection][0]}</h1><p className="mt-2 text-sm text-[#8a786d]">{titles[activeSection][1]}</p></div>{activeSection==="requests"&&<span className="rounded-full bg-[#fffdfa] px-4 py-2 text-xs text-[#70432f]">{pendingCount} awaiting review</span>}</div>
        {activeSection==="overview"&&<div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Products" value={products.length} detail="Active product cards" icon={Shirt}/>
            <StatCard label="Collections" value={collections.length} detail={`${collections.filter(item=>item.published).length} published to storefront`} icon={Layers}/>
            <StatCard label="Outfit components" value={components.length} detail="Neck, sleeve, and bottom options" icon={Scissors}/>
            <StatCard label="Requests to review" value={pendingCount} detail={`${requests.length} total design requests`} icon={ClipboardList}/>
            <StatCard label="Customers" value={customers.length} detail="Customer profiles from requests" icon={Users}/>
          </div>
          <section className="rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-5">
            <div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="font-display text-2xl">Needs your attention</h2><p className="mt-1 text-xs text-[#8a786d]">Customer requests waiting for your design decision.</p></div><button onClick={()=>chooseSection("requests")} className="text-xs font-semibold text-[#70432f] hover:underline">View requests <ArrowRight className="ml-1 inline" size={13}/></button></div>
            {requests.filter(request=>request.status==="pending").length===0?<EmptyState title="All caught up" detail="There are no pending design requests right now."/>:<div className="divide-y divide-[#f0e7df]">{requests.filter(request=>request.status==="pending").slice(0,4).map(request=><div key={request.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1"><div><p className="text-sm font-medium">{request.productName}</p><p className="mt-1 text-[11px] text-[#8a786d]">{request.customerName||"Customer"} · {request.customerEmail||"Email not provided"}</p></div><button onClick={()=>chooseSection("requests")} className={secondaryButtonClass}>Review <ArrowRight size={13}/></button></div>)}</div>}
          </section>
          <div className="grid gap-4 xl:grid-cols-2">
            <section className="rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-5"><h2 className="font-display text-xl">Studio shortcuts</h2><div className="mt-4 grid grid-cols-2 gap-2">{[["Add product","products"],["Publish collection","collections"],["Manage components","components"],["View customers","customers"]].map(([label,id])=><button key={id} onClick={()=>chooseSection(id)} className={`${secondaryButtonClass} justify-start` }><Plus size={13}/>{label}</button>)}</div></section>
            <section className="rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-5"><h2 className="font-display text-xl">Recent orders</h2>{orders.slice(0,3).length===0?<p className="mt-3 text-xs text-[#8a786d]">No orders have been placed yet.</p>:<div className="mt-3 space-y-3">{orders.slice(0,3).map(order=><div key={order.id} className="flex justify-between gap-3 border-t border-[#f0e7df] pt-3 text-xs"><span>{order.id} · {order.items.length} styles</span><b>₹{order.total.toLocaleString("en-IN")}</b></div>)}</div>}</section>
          </div>
        </div>}
        {activeSection==="products"&&<div className="space-y-5">
          {!showProductForm&&!editingProduct&&<div className="flex justify-end"><button onClick={()=>setShowProductForm(true)} className={buttonClass}><Plus size={15}/> ADD PRODUCT CARD</button></div>}
          {(showProductForm||editingProduct)&&<ProductEditor key={editingProduct?.id??"new-product"} product={editingProduct} categoryNames={categoryNames} onCancel={()=>{setEditingProduct(null);setShowProductForm(false)}} onSave={product=>{onSaveProduct(product);setEditingProduct(null);setShowProductForm(false)}}/>}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{products.map(product=><article key={product.id} className="overflow-hidden rounded-2xl border border-[#eadfd5] bg-[#fffdfa]">
            <img src={product.image} alt={product.name} className="h-52 w-full bg-[#f3e9e0] object-contain p-3"/>
            <div className="p-4"><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#a16b51]">{product.category}</p><h3 className="mt-1 font-display text-xl">{product.name}</h3><p className="mt-2 text-sm font-semibold">₹{product.price.toLocaleString("en-IN")} <del className="ml-1 text-xs font-normal text-[#9a8e86]">₹{product.old.toLocaleString("en-IN")}</del></p><p className="mt-2 text-[11px] text-[#8a786d]">{product.fabric} · {product.sizes}</p><div className="mt-4 flex gap-2"><button onClick={()=>{setEditingProduct(product);setShowProductForm(false)}} className={`${secondaryButtonClass} flex-1`}><Pencil size={13}/> Edit</button><button onClick={()=>onDeleteProduct(product.id)} aria-label={`Delete ${product.name}`} className="rounded-full border border-[#e7d6cf] px-3 text-[#9b4f3b] hover:bg-[#fbf0eb]"><Trash2 size={14}/></button></div></div>
          </article>)}</div>
        </div>}
        {activeSection==="collections"&&<div className="space-y-5">
          {!showCollectionForm&&!editingCollection&&<div className="flex justify-end"><button onClick={()=>setShowCollectionForm(true)} className={buttonClass}><Plus size={15}/> UPLOAD COLLECTION</button></div>}
          {(showCollectionForm||editingCollection)&&<CollectionEditor key={editingCollection?.id??"new-collection"} collection={editingCollection} categoryNames={categoryNames} onCancel={()=>{setEditingCollection(null);setShowCollectionForm(false)}} onSave={collection=>{onSaveCollection(collection);setEditingCollection(null);setShowCollectionForm(false)}}/>}
          {collections.length===0?<EmptyState title="No collections yet" detail="Upload a collection cover, choose a shop category, and publish it to the storefront."/>:<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{collections.map(collection=><article key={collection.id} className="overflow-hidden rounded-2xl border border-[#eadfd5] bg-[#fffdfa]"><img src={collection.image} alt={collection.name} className="h-48 w-full bg-[#f3e9e0] object-cover"/><div className="p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="font-display text-xl">{collection.name}</h3><p className="mt-1 text-[10px] uppercase tracking-wide text-[#a16b51]">{collection.category}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${collection.published?"bg-[#e6f3e8] text-[#347348]":"bg-[#f0e9e3] text-[#806d62]"}`}>{collection.published?"Published":"Draft"}</span></div><p className="mt-3 line-clamp-2 text-xs leading-5 text-[#776359]">{collection.description}</p><div className="mt-4 flex gap-2"><button onClick={()=>{setEditingCollection(collection);setShowCollectionForm(false)}} className={`${secondaryButtonClass} flex-1`}><Pencil size={13}/> Edit</button><button onClick={()=>onDeleteCollection(collection.id)} aria-label={`Delete ${collection.name}`} className="rounded-full border border-[#e7d6cf] px-3 text-[#9b4f3b] hover:bg-[#fbf0eb]"><Trash2 size={14}/></button></div></div></article>)}</div>}
        </div>}
        {activeSection==="components"&&<div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex gap-2">{componentTypes.map(type=><button key={type} onClick={()=>setComponentFilter(type)} className={`rounded-full px-4 py-2 text-xs font-semibold ${componentFilter===type?"bg-[#38251d] text-white":"border border-[#ddcabe] text-[#70432f] hover:bg-[#f4e8df]"}`}>{type} <span className="ml-1 opacity-70">{components.filter(component=>component.type===type).length}</span></button>)}</div><button onClick={()=>{setEditingComponent(null);setShowComponentForm(true)}} className={buttonClass}><Plus size={15}/> ADD COMPONENT</button></div>
          {showComponentForm||editingComponent?<ComponentEditor key={editingComponent?.id??"new-component"} component={editingComponent} onCancel={()=>{setEditingComponent(null);setShowComponentForm(false)}} onSave={component=>{onSaveComponent(component);setEditingComponent(null);setShowComponentForm(false)}}/>:null}
          <div className="rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-4"><p className="font-display text-xl">{componentFilter} designs</p><p className="mt-1 text-xs text-[#8a786d]">Upload, edit, or remove individual {componentFilter.toLowerCase()} options.</p></div>
          {components.filter(component=>component.type===componentFilter).length===0?<EmptyState title={`No ${componentFilter.toLowerCase()} components yet`} detail={`Add a component to start building your ${componentFilter.toLowerCase()} library.`}/>:<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{components.filter(component=>component.type===componentFilter).map(component=><article key={component.id} className="overflow-hidden rounded-2xl border border-[#eadfd5] bg-[#fffdfa]"><img src={component.image} alt={component.name} className="h-48 w-full bg-[#f3e9e0] object-contain p-3"/><div className="p-4"><h3 className="font-display text-xl">{component.name}</h3><p className="mt-2 text-xs leading-5 text-[#776359]">{component.description}</p><div className="mt-4 flex gap-2"><button onClick={()=>{setEditingComponent(component);setShowComponentForm(false)}} className={`${secondaryButtonClass} flex-1`}><Pencil size={13}/> Edit</button><button onClick={()=>onDeleteComponent(component.id)} aria-label={`Delete ${component.name}`} className="rounded-full border border-[#e7d6cf] px-3 text-[#9b4f3b] hover:bg-[#fbf0eb]"><Trash2 size={14}/></button></div></div></article>)}</div>}
        </div>}
        {activeSection==="requests"&&<RequestManager requests={requests} onRespond={onRespondToRequest}/>}
        {activeSection==="customers"&&<section className="overflow-hidden rounded-2xl border border-[#eadfd5] bg-[#fffdfa]">
          <div className="border-b border-[#f0e7df] p-4"><input type="search" value={customerSearch} onChange={event=>setCustomerSearch(event.target.value)} placeholder="Search customer name or email" className="w-full rounded-xl border border-[#e4d7cb] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#a15d3d]"/></div>
          {visibleCustomers.length===0?<EmptyState title="No customers found" detail="Customers appear here when they submit a design request."/>:<div className="divide-y divide-[#f0e7df]">{visibleCustomers.map(customer=><article key={customer.email} className="p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-display text-xl">{customer.name}</h3><a href={`mailto:${customer.email}`} className="mt-1 block text-xs text-[#70432f] hover:underline">{customer.email}</a></div><span className="rounded-full bg-[#f4e8df] px-3 py-1 text-[10px] font-semibold text-[#70432f]">{customer.requestCount} design {customer.requestCount===1?"request":"requests"}</span></div><button onClick={()=>setSelectedCustomer(selectedCustomer?.email===customer.email?null:customer)} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#70432f] hover:underline"><Eye size={14}/>{selectedCustomer?.email===customer.email?"Hide":"View"} customer details</button>{selectedCustomer?.email===customer.email&&<div className="mt-4 grid gap-3 rounded-xl bg-[#f7f1eb] p-4 sm:grid-cols-2"><div><p className="text-[10px] uppercase tracking-wide text-[#8a786d]">Customer name</p><p className="mt-1 text-sm font-medium">{customer.name}</p></div><div><p className="text-[10px] uppercase tracking-wide text-[#8a786d]">Email address</p><p className="mt-1 text-sm font-medium">{customer.email}</p></div><div><p className="text-[10px] uppercase tracking-wide text-[#8a786d]">Latest request</p><p className="mt-1 text-sm font-medium">{customer.latestRequest?.productName??"—"}</p></div><div><p className="text-[10px] uppercase tracking-wide text-[#8a786d]">Latest measurements (cm)</p><p className="mt-1 text-xs">Height {customer.latestRequest?.measurements?.height??"—"} · Bust {customer.latestRequest?.measurements?.bust??"—"} · Waist {customer.latestRequest?.measurements?.waist??"—"} · Hips {customer.latestRequest?.measurements?.hip??"—"}</p></div><div className="sm:col-span-2"><p className="text-[10px] uppercase tracking-wide text-[#8a786d]">Request history</p><div className="mt-2 flex flex-wrap gap-2">{customer.requests.map(request=><span key={request.id} className="rounded-full bg-white px-3 py-1.5 text-[10px]">{request.productName} · {request.requestCount}/3 · {request.status}</span>)}</div></div></div>}</article>)}</div>}
        </section>}
        {activeSection==="orders"&&(orders.length===0?<EmptyState title="No orders yet" detail="Orders placed from the customer storefront will be tracked here."/>:<div className="space-y-3">{orders.map(order=><article key={order.id} className="rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-display text-xl">{order.id}</h3><p className="mt-1 text-xs text-[#8a786d]">{new Date(order.createdAt).toLocaleString("en-IN")} · {order.items.reduce((sum,item)=>sum+item.quantity,0)} pieces</p></div><strong>₹{order.total.toLocaleString("en-IN")}</strong></div><div className="mt-4 space-y-2 border-t border-[#f0e7df] pt-3">{order.items.map(({product,quantity})=><div key={product.id} className="flex justify-between gap-3 text-xs"><span>{product.name} × {quantity}</span><span>₹{(product.price*quantity).toLocaleString("en-IN")}</span></div>)}</div></article>)}</div>)}
      </main>
    </div>
  </div>;
}
