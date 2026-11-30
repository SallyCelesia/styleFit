import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Search, Heart, ShoppingBag, SlidersHorizontal, ArrowRight, Sparkles, Menu, X, Check, Minus, Plus, Trash2, Bell, Eye, EyeOff } from "lucide-react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import AdminModule from "./AdminModule";
import gowns from "./assets/prom.png";
import mauveGown from "./assets/dress2.jpg";
import ruffleDress from "./assets/5777f84217fe2b8c9acdbdaccad4f718.jpg";
import ivoryDress from "./assets/30d16ad020d650f978f819df07c2d75b.png";
import cocktail from "./assets/short-black-party-dress-with-long-side-sash.jpg";
import jumpsuit from "./assets/pool_party_dressup.jpg";
import evening from "./assets/Cocktail-Prom-Ballgown-Vintage-Dress-Wedding-Guest-Dresses-forWomen-Bride-Navy-L_edbeee14-bbaa-430c-8f38-c94c51339c89.b2dd3d0751db74a6433d70d79a1c2990.avif";
import { apiRequest } from "./api";

const categories = [
  { name:"Cocktail Dresses", image:cocktail },
  { name:"Evening Gowns", image:evening },
  { name:"Jumpsuits", image:jumpsuit }
];
const products = [
  {id:1,name:"Rosewood Layered Gown",category:"Evening Gowns",price:7999,old:10999,discount:27,rating:4.8,reviews:124,sizes:"XS – XXL",fabric:"Georgette · Satin",image:gowns,tag:"Bestseller",color:"Rose",desc:"A flowing layered silhouette with a graceful off-shoulder neckline."},
  {id:2,name:"Mauve Satin Evening Gown",category:"Evening Gowns",price:9499,old:12999,discount:27,rating:4.9,reviews:86,sizes:"XS – XXL",fabric:"Silk · Net",image:mauveGown,tag:"New arrival",color:"Mauve",desc:"A floor-length evening gown with delicate detailing and a statement finish."},
  {id:3,name:"Sage Ruffle Cocktail Dress",category:"Cocktail Dresses",price:6999,old:9999,discount:30,rating:4.7,reviews:102,sizes:"S – XXL",fabric:"Chiffon · Crepe",image:ruffleDress,tag:"Trending",color:"Sage",desc:"Soft ruffles and a modern silhouette for effortless occasion dressing."},
  {id:4,name:"Ivory Organza Occasion Dress",category:"Cocktail Dresses",price:8499,old:11999,discount:29,rating:4.8,reviews:73,sizes:"XS – XXL",fabric:"Organza · Silk",image:ivoryDress,tag:"Editor's pick",color:"Ivory",desc:"A contemporary occasion dress with a modern fitted bodice."},
  {id:5,name:"Midnight Cocktail Dress",category:"Cocktail Dresses",price:5999,old:7999,discount:25,rating:4.6,reviews:67,sizes:"XS – XL",fabric:"Satin",image:cocktail,tag:"Party edit",color:"Blush",desc:"A sleek occasion silhouette designed for evenings and celebrations."},
  {id:6,name:"Modern Pleat Jumpsuit",category:"Jumpsuits",price:6499,old:8999,discount:28,rating:4.7,reviews:59,sizes:"XS – XXL",fabric:"Crepe",image:jumpsuit,tag:"Limited",color:"Sand",desc:"A tailored one-piece with a fluid wide-leg finish."},
  {id:7,name:"Evening Bloom Gown",category:"Evening Gowns",price:8999,old:12499,discount:28,rating:4.9,reviews:91,sizes:"XS – XXL",fabric:"Net · Satin",image:evening,tag:"Popular",color:"Champagne",desc:"An elegant full-length gown for your most special occasions."},
  {id:8,name:"Blush Celebration Gown",category:"Evening Gowns",price:7499,old:9999,discount:25,rating:4.8,reviews:48,sizes:"XS – XXL",fabric:"Georgette",image:gowns,tag:"Made to order",color:"Blush",desc:"A romantic layered gown with a softly defined waist."}
];
const CustomerSessionContext = createContext(null);
function AccountAction({compact=false}){
  const session=useContext(CustomerSessionContext);
  if(!session?.onLogout)return null;
  return <button type="button" onClick={session.onLogout} className={compact?"text-left text-sm":"rounded-full px-2 py-1 text-xs hover:text-[#8d4b31]"}>Sign out</button>;
}
const isValidRegistrationPassword = password => password.length <= 6 && /[A-Z]/.test(password) && /[^A-Za-z0-9]/.test(password);
const money = n => "₹" + n.toLocaleString("en-IN");
const VirtualFittingRoom = lazy(() => import("./VirtualFittingRoom"));const initialDemoAlterationRequest = {
  id:"demo-alteration",
  product:products[1],
  productName:products[1].name,
  productImage:products[1].image,
  category:products[1].category,
  size:products[1].sizes,
  color:products[1].color,
  measurements:{height:165,bust:88,waist:70,hip:94},
  requestCount:1,
  revisions:[{number:1,details:"Initial design request submitted."}],
  suggestion:"Consider a slightly higher neckline and 2 cm more ease at the waist for a more comfortable fit.",
  status:"needs-response",
  isSample:true
};
function NotificationsMenu({addToCart,alterationRequest}){
  const navigate=useNavigate();
  const [isOpen,setIsOpen]=useState(false);
  const menuRef=useRef(null);
  const session=useContext(CustomerSessionContext);
  const storedNotifications=(session?.notifications??[]).map(notification=>({
    id:String(notification._id),
    status:notification.status,
    product:{id:notification.designRequestId,name:notification.productName,category:notification.category,image:notification.productImage,price:0,old:0,fabric:"Custom design",sizes:"Custom"},
    requestId:notification.designRequestId,
    suggestion:notification.suggestion,
    requestCount:notification.requestCount,
    isSample:false
  }));
  const allNotifications=storedNotifications;
  // Notifications the customer has finished with (e.g. approved design added to the bag) are hidden.
  const notifications=allNotifications.filter(notification=>!session?.dismissedNotificationIds?.includes(notification.id));
  useEffect(()=>{
    if(!isOpen)return undefined;
    const closeOnOutsideClick=event=>{
      if(!menuRef.current?.contains(event.target))setIsOpen(false);
    };
    const closeOnEscape=event=>{
      if(event.key==="Escape")setIsOpen(false);
    };
    document.addEventListener("pointerdown",closeOnOutsideClick);
    document.addEventListener("keydown",closeOnEscape);
    return ()=>{
      document.removeEventListener("pointerdown",closeOnOutsideClick);
      document.removeEventListener("keydown",closeOnEscape);
    };
  },[isOpen]);

  return <div ref={menuRef} className="relative">
    <button type="button" aria-label={`Notifications, ${notifications.length} designer responses`} aria-expanded={isOpen} aria-controls="admin-notifications" onClick={()=>setIsOpen(open=>!open)} className="relative rounded-full p-1 transition hover:text-[#8d4b31] focus-visible:outline-2 focus-visible:outline-[#995638]">
      <Bell size={20}/>
      <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9b4f3b] px-1 text-[9px] font-semibold text-white">{notifications.length}</span>
    </button>
    {isOpen&&<section id="admin-notifications" aria-label="Admin design request notifications" className="absolute right-0 top-full z-50 mt-3 max-h-[70vh] w-72 overflow-y-auto rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-4 shadow-[0_15px_40px_rgba(80,49,32,.16)] sm:w-80">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div><h2 className="font-display text-lg">Notifications</h2><p className="mt-0.5 text-[10px] text-[#8a786d]">Designer responses to your requests</p></div>
        <button type="button" onClick={()=>setIsOpen(false)} aria-label="Close notifications" className="rounded-full p-1 text-[#8a786d] hover:bg-[#f3e9e0]"><X size={16}/></button>
      </div>
      <div className="divide-y divide-[#f0e7df]">
        {notifications.map(notification=>{
          const request=notification.request;
          const status=request?.status??notification.status;
          const requestCount=request?.requestCount??notification.requestCount??1;
          return <article key={notification.id} className="py-3 first:pt-1 last:pb-1">
          {status==="pending"
            ? <div className="flex items-start justify-between gap-3">
                <div><p className="text-sm font-medium leading-5">Request sent · {notification.product.name}</p><p className="mt-1 text-[10px] text-[#8a786d]">Waiting for the designer to review design request {requestCount} of 3.</p></div>
                <span className="flex-none rounded-full bg-[#fff3d8] px-2.5 py-1 text-[10px] font-semibold text-[#876222]">Pending</span>
              </div>
          : notification.status==="approved"
            ? <div>
                <div className="flex items-start justify-between gap-3">
                  <div><p className="text-sm font-medium leading-5">Your design for {notification.product.name} is approved.</p><p className="mt-1 text-[10px] text-[#8a786d]">Designer response{notification.isSample?" · Sample":""}</p></div>
                  <span className="flex flex-none items-center gap-1 rounded-full bg-[#e6f3e8] px-2.5 py-1 text-[10px] font-semibold text-[#347348]"><Check size={12}/> Approved</span>
                </div>
                <button type="button" onClick={()=>{addToCart(notification.product);session?.dismissNotification?.(notification.id);setIsOpen(false);navigate("/orders")}} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#38251d] px-4 py-2 text-[10px] font-semibold tracking-wide text-white transition hover:bg-[#70432f]"><ShoppingBag size={13}/> ADD APPROVED DESIGN TO BAG</button>
              </div>
            : status==="accepted"
              ? <div className="flex items-start justify-between gap-3">
                  <div><p className="text-sm font-medium leading-5">Suggestion accepted · {notification.product.name}</p><p className="mt-1 text-[10px] text-[#8a786d]">Your design review is complete.</p></div>
                  <span className="flex flex-none items-center gap-1 rounded-full bg-[#e6f3e8] px-2.5 py-1 text-[10px] font-semibold text-[#347348]"><Check size={12}/> Accepted</span>
                </div>
              : status==="cancelled"
                ? <div className="flex items-start justify-between gap-3">
                    <div><p className="text-sm font-medium leading-5">Design order cancelled · {notification.product.name}</p><p className="mt-1 text-[10px] text-[#8a786d]">This design request is closed.</p></div>
                    <span className="flex-none rounded-full bg-[#f7f1eb] px-2.5 py-1 text-[10px] font-semibold text-[#806d62]">Closed</span>
                  </div>
                : <div>
                    <p className="text-sm font-medium leading-5">Suggested alteration · {notification.product.name}</p>
                    <div className="mt-2 rounded-xl border border-[#eadfd5] bg-[#f7f1eb] p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#a16b51]">Designer suggestion</p>
                      <p className="mt-1.5 text-xs leading-5 text-[#69544a]">{request?.suggestion??notification.suggestion}</p>
                    </div>
                    <p className="mt-1.5 text-[10px] text-[#8a786d]">Designer response{notification.isSample?" · Sample":""}</p>
                    <button type="button" onClick={()=>{setIsOpen(false);navigate(`/design-request/review/${notification.requestId}`)}} className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#7b4b36] px-4 py-2 text-[10px] font-semibold tracking-wide text-[#70432f] transition hover:bg-[#f4e8df]"><ArrowRight size={13}/> REVIEW SUGGESTION · {requestCount}/3</button>
                  </div>}
        </article>;
        })}
      </div>
      <p className="mt-3 border-t border-[#f0e7df] pt-3 text-[10px] leading-4 text-[#8a786d]">Notifications are saved to your account.</p>
    </section>}
  </div>;
}

function CollectionPage({cartCount,favorites,addToCart,toggleFavorite,alterationRequest,designRequests=[],products,collections}){
  const navigate = useNavigate();
  const favoriteCount=favorites.length;
  const [category,setCategory]=useState("Cocktail Dresses");
  const [sort,setSort]=useState("Recommended");
  const [search,setSearch]=useState("");
  const [serverSearchIds,setServerSearchIds]=useState(null);
  const [mobileMenu,setMobileMenu]=useState(false);
  const categoryOptions=categories;
  const filtered=useMemo(()=>{
    let list=products.filter(p=>p.category===category&&[p.name,p.desc,p.category,p.fabric,p.color,p.tag].filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase())&&(serverSearchIds===null||typeof p.id!=="string"||serverSearchIds.includes(p.id)));
    if(sort==="Price: Low to High") list=[...list].sort((a,b)=>a.price-b.price);
    if(sort==="Price: High to Low") list=[...list].sort((a,b)=>b.price-a.price);
    if(sort==="Top Rated") list=[...list].sort((a,b)=>b.rating-a.rating);
    return list;
  },[category,sort,search,products,serverSearchIds]);
  const customize=p=>navigate("/virtualfit",{state:{product:p}});
  useEffect(()=>{
    let active=true;
    const sortValue=sort==="Price: Low to High"?"price-asc":sort==="Price: High to Low"?"price-desc":sort==="Top Rated"?"rating":"";
    const query=new URLSearchParams({search,category,sort:sortValue});
    apiRequest(`/api/dresses?${query.toString()}`)
      .then(payload=>{if(active)setServerSearchIds(Array.isArray(payload.data)?payload.data.map(dress=>dress.id):[]);})
      .catch(()=>{if(active)setServerSearchIds(null);});
    return ()=>{active=false};
  },[search,category,sort]);
  return <div className="min-h-screen bg-[#fbf7f2] text-[#30231d]">
    <header className="sticky top-0 z-30 border-b border-[#eadfd5] bg-[#fbf7f2]/95 backdrop-blur">
      <div className="mx-auto flex h-19 w-full max-w-360 items-center justify-between px-5 md:px-10">
        <a href="#" className="font-display text-[29px] tracking-[.12em]">STYLEFIT<span className="text-[#a85e3e]">.</span></a>
        <nav className="hidden items-center gap-7 text-[14px] md:flex"><a className="border-b border-[#8c4b30] pb-1 font-semibold" href="#">Collections</a><Link to="/virtualfit">Customize</Link><Link to="/design-request">Design Request</Link><a href="#how">How It Works</a></nav>
        <div className="flex items-center gap-4">
          <NotificationsMenu addToCart={addToCart} alterationRequest={alterationRequest} designRequests={designRequests}/>
          <Link to="/wishlist" aria-label="Wishlist" className="relative"><Heart size={20}/>{favoriteCount>0&&<span className="absolute -right-2 -top-2 rounded-full bg-[#8d4b31] px-1.5 text-[10px] text-white">{favoriteCount}</span>}</Link>
          <Link to="/cart" aria-label="Shopping bag" className="relative"><ShoppingBag size={20}/><span className="absolute -right-2 -top-2 rounded-full bg-[#8d4b31] px-1.5 text-[10px] text-white">{cartCount}</span></Link>
          <div className="hidden sm:block"><AccountAction/></div>
          <button className="md:hidden" onClick={()=>setMobileMenu(!mobileMenu)}>{mobileMenu?<X/>:<Menu/>}</button>
        </div>
      </div>
      {mobileMenu&&<div className="flex flex-col gap-4 border-t border-[#eadfd5] px-6 py-4 text-sm md:hidden"><a href="#">Collections</a><Link to="/virtualfit" onClick={()=>setMobileMenu(false)}>Customize</Link><Link to="/design-request" onClick={()=>setMobileMenu(false)}>Design Request</Link><Link to="/wishlist" onClick={()=>setMobileMenu(false)}>Wishlist ({favoriteCount})</Link><Link to="/cart" onClick={()=>setMobileMenu(false)}>Shopping Bag ({cartCount})</Link><a href="#how">How It Works</a></div>}
    </header>

    <section className="relative isolate overflow-hidden bg-[#ead9cc]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_40%,#d4b9a6_0%,#ead9cc_45%,#f5eae0_100%)]"/>
      <div className="relative mx-auto flex min-h-71.25 w-full max-w-360 items-center px-7 py-12 md:min-h-85 md:px-16">
        <div className="max-w-xl">
          <p className="mb-4 text-[11px] font-semibold tracking-[.22em] text-[#995638]">THE STYLEFIT COLLECTIONS</p>
          <h1 className="font-display text-5xl leading-[1.05] md:text-7xl">Your Style<br/><i>your</i> <i>fit</i></h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-[#69544a] md:text-base">Celebrate in style with thoughtfully curated looks, made personal to you.</p>
          <a href="#collection" className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#38251d] px-6 py-3 text-xs font-semibold tracking-wide text-white transition hover:bg-[#70432f]">EXPLORE COLLECTION <ArrowRight size={15}/></a>
        </div>
        <div className="absolute -right-5 bottom-0 hidden h-full w-12/25 items-end justify-center md:flex">
          <div className="absolute bottom-0 right-[18%] h-43/50 w-27/50 rounded-t-[48%] bg-[#d6b9a8]/55 blur-2xl"/>
          <img src={gowns} alt="Party wear gown illustration" className="relative h-23/25 max-w-full object-contain mix-blend-multiply opacity-90"/>
        </div>
        <span className="absolute bottom-5 right-8 hidden font-display text-xs italic tracking-widest text-[#8b6959] md:block">Designed for your moments</span>
      </div>
    </section>

    <main id="collection" className="mx-auto w-full max-w-360 px-5 pb-20 pt-9 md:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] font-semibold tracking-[.22em] text-[#a15d3d]">FIND YOUR OCCASION LOOK</p><h2 className="mt-1 font-display text-3xl md:text-4xl">Shop by category</h2></div><span className="hidden text-xs text-[#8b7a70] sm:block">A little something for every celebration</span></div>
      <div className="mb-10 flex gap-3 overflow-x-auto pb-3">
        {categoryOptions.map(c=><button key={c.name} onClick={()=>setCategory(c.name)} className={`group flex min-w-28 flex-col items-stretch rounded-xl border p-2 transition md:min-w-35.5 ${category===c.name?"border-[#995638] bg-[#f3e7dd] shadow-sm":"border-[#eadfd5] bg-[#fffdfa] hover:border-[#c6a18c]"}`}>
          <div className="flex h-28 w-full items-center justify-center rounded-lg bg-[#f4ebe3]"><img src={c.image} alt={`${c.name} fashion sketch`} className="h-full w-full object-contain mix-blend-multiply"/></div>
          <span className="mt-2 block whitespace-nowrap text-center text-xs font-medium">{c.name}</span>
        </button>)}
      </div>

      {collections.some(collection=>collection.published)&&<section className="mb-10">
        <div className="mb-4"><p className="text-[10px] font-semibold tracking-[.2em] text-[#a15d3d]">CURATED BY OUR DESIGNER</p><h2 className="mt-1 font-display text-2xl">Featured collections</h2></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{collections.filter(collection=>collection.published).map(collection=><button type="button" key={collection.id} onClick={()=>{setCategory(collection.category);setSearch("")}} className="group flex min-h-32 overflow-hidden rounded-2xl border border-[#eadfd5] bg-[#fffdfa] text-left transition hover:-translate-y-0.5 hover:shadow-md">
          <img src={collection.image} alt="" className="h-32 w-28 flex-none bg-[#f3e9e0] object-cover"/>
          <span className="flex min-w-0 flex-col justify-center p-4"><span className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#a16b51]">{collection.category}</span><span className="mt-1 font-display text-lg">{collection.name}</span><span className="mt-1 line-clamp-2 text-[11px] leading-4 text-[#8a786d]">{collection.description}</span></span>
        </button>)}</div>
      </section>}

      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-[#e9ddd2] pb-4">
        <div><p className="text-[10px] font-semibold tracking-[.2em] text-[#a15d3d]">THE WESTERN EDIT</p><h2 className="font-display text-3xl">{category}</h2><p className="mt-1 text-xs text-[#8a786d]">Showing {filtered.length} thoughtfully designed styles</p></div>
        <div className="flex flex-wrap items-center gap-3"><label className="flex items-center gap-2 rounded-full border border-[#e4d7cb] bg-[#fffdfa] px-4 py-2.5"><Search size={16}/><input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search outfits" className="w-44 bg-transparent text-xs outline-none"/></label><label className="flex items-center gap-2 rounded-lg border border-[#e3d6cb] bg-white/60 px-3 py-2 text-xs"><SlidersHorizontal size={14}/><span>Sort by</span><select value={sort} onChange={e=>setSort(e.target.value)} className="bg-transparent font-semibold outline-none"><option>Recommended</option><option>Top Rated</option><option>Price: Low to High</option><option>Price: High to Low</option></select></label></div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map(p=><article key={p.id} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e9ddd2] bg-[#fffdfa] transition duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(80,49,32,.09)]">
          <div className="relative">
            <Link to={`/product/${p.id}`} aria-label={`View details for ${p.name}`} className="relative block h-71.25 w-full overflow-hidden bg-[#f3e9e0] focus-visible:outline-2 focus-visible:outline-[#995638]">
              <img src={p.image} alt={p.name} className="h-full w-full object-contain p-3 mix-blend-multiply transition duration-500 group-hover:scale-[1.04]"/>
              {p.discount>0&&<span className="absolute left-3 top-3 rounded-full bg-[#f7d6cf] px-3 py-1 text-[10px] font-bold tracking-wide text-[#85432f]">{p.discount}% OFF</span>}
              <span className="absolute bottom-3 left-3 rounded-full bg-white/85 px-3 py-1 text-[10px] text-[#72594d]">{p.tag}</span>
            </Link>
            <button onClick={()=>toggleFavorite(p.id)} aria-label={`Toggle ${p.name} favorite`} className="absolute right-3 top-3 rounded-full bg-white/90 p-2 transition hover:bg-white"><Heart size={17} fill={favorites.includes(p.id)?"#9b4f3b":"none"} color={favorites.includes(p.id)?"#9b4f3b":"#49352b"}/></button>
          </div>
          <Link to={`/product/${p.id}`} className="flex flex-1 flex-col p-4 focus-visible:outline focus-visible:outline-inset focus-visible:outline-[#995638]">
            <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#a16b51]">{p.category}</p>
            <h3 className="mt-1 min-h-12 font-display text-[19px] leading-6">{p.name}</h3>
            <p className="mt-1 line-clamp-2 min-h-9 text-[11px] leading-4 text-[#8b7b71]">{p.desc}</p>
            <div className="mt-2 flex items-center gap-1 text-[11px]"><span className="text-[#c47b35]">★</span><b>{p.rating}</b><span className="text-[#9b8c82]">({p.reviews} reviews)</span></div>
            <div className="mt-auto pt-3">
              <div className="flex min-h-7 flex-wrap items-baseline gap-2"><b className="text-lg">{money(p.price)}</b>{p.old>p.price&&<><del className="text-xs text-[#9a8e86]">{money(p.old)}</del><span className="text-[10px] font-semibold text-[#9b5438]">Save {p.discount}%</span></>}</div>
              <div className="mt-2 flex min-h-8.5 justify-between gap-3 border-t border-[#f0e7df] pt-2 text-[10px] text-[#8a786d]"><span>{p.fabric}</span><span className="text-right">{p.sizes}</span></div>
            </div>
          </Link>
          <div className="grid grid-cols-2 gap-2 px-4 pb-4">
            <button onClick={()=>customize(p)} className="flex items-center justify-center gap-1.5 rounded-full border border-[#7b4b36] px-2 py-2.5 text-[11px] font-semibold text-[#70432f] transition hover:bg-[#f4e8df]"><Sparkles size={13}/> Customize</button>
            <button onClick={()=>addToCart(p)} className="flex items-center justify-center gap-1.5 rounded-full bg-[#38251d] px-2 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#70432f]"><ShoppingBag size={13}/> Add to Cart</button>
          </div>
        </article>)}
      </div>
      {filtered.length===0&&<div className="py-20 text-center text-sm text-[#8b7b71]">No outfits found. Try another category or search term.</div>}
      <div className="mt-12 flex justify-center"><button className="rounded-full border border-[#8b5238] px-7 py-3 text-xs font-semibold tracking-wide text-[#70432f] transition hover:bg-[#70432f] hover:text-white">VIEW MORE COLLECTIONS <ArrowRight className="ml-2 inline" size={14}/></button></div>
    </main>

    <section id="how" className="border-y border-[#e8dbd0] bg-[#f2e8df] px-6 py-12"><div className="mx-auto max-w-5xl text-center"><p className="text-[10px] font-semibold tracking-[.22em] text-[#9b5a3d]">MADE PERSONAL</p><h2 className="mt-2 font-display text-3xl md:text-4xl">Your style, your measurements.</h2><p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#776359]">Choose a design, personalize the details, and share your measurements. Our designer will help bring your occasion look to life.</p><Link to="/virtualfit" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#38251d] px-6 py-3 text-xs font-semibold text-white">START CUSTOMIZING <ArrowRight size={14}/></Link></div></section>
    <footer id="footer" className="bg-[#38251d] px-6 py-10 text-[#f8eee6]"><div className="mx-auto grid w-full max-w-360 gap-8 md:grid-cols-4"><div className="md:col-span-2"><div className="font-display text-3xl tracking-[.12em]">STYLEFIT<span className="text-[#c77e58]">.</span></div><p className="mt-3 font-display text-lg italic text-[#d9c3b4]">Thoughtful design. A personal fit.</p></div><div><h4 className="mb-3 text-xs font-bold uppercase tracking-widest">Explore</h4><div className="space-y-2 text-xs text-[#d9c9bd]"><p>Collections</p><p>Customize</p><p>How It Works</p></div></div><div><h4 className="mb-3 text-xs font-bold uppercase tracking-widest">Stay connected</h4><p className="text-xs text-[#d9c9bd]">Follow our latest collection drops and style stories.</p><p className="mt-5 text-[10px] text-[#bca99c]">© 2026 StyleFit. All rights reserved.</p></div></div></footer>
  </div>
}

function SecondaryHeader({cartCount,favoriteCount,addToCart,alterationRequest,designRequests=[]}){
  return <header className="sticky top-0 z-30 border-b border-[#eadfd5] bg-[#fbf7f2]/95 backdrop-blur">
    <div className="mx-auto flex h-19 w-full max-w-360 items-center justify-between px-5 md:px-10">
      <Link to="/" className="font-display text-[29px] tracking-[.12em]">STYLEFIT<span className="text-[#a85e3e]">.</span></Link>
      <nav className="hidden items-center gap-7 text-sm sm:flex">
        <Link to="/">Collections</Link>
        <Link to="/design-request">Design Request</Link>
      </nav>
      <div className="flex items-center gap-5">
        <NotificationsMenu addToCart={addToCart} alterationRequest={alterationRequest} designRequests={designRequests}/>
        <Link to="/wishlist" aria-label="Wishlist" className="relative"><Heart size={20}/>{favoriteCount>0&&<span className="absolute -right-2 -top-2 rounded-full bg-[#8d4b31] px-1.5 text-[10px] text-white">{favoriteCount}</span>}</Link>
        <Link to="/cart" aria-label="Shopping bag" className="relative"><ShoppingBag size={20}/><span className="absolute -right-2 -top-2 rounded-full bg-[#8d4b31] px-1.5 text-[10px] text-white">{cartCount}</span></Link>
        <AccountAction/>
      </div>
    </div>
  </header>;
}

function LoginPage({onLogin}){
  const navigate=useNavigate();
  const location=useLocation();
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const handleSubmit=async event=>{
    event.preventDefault();
    setError("");
    try{
      const response=await apiRequest("/api/auth/login",{method:"POST",body:JSON.stringify({email,password})});
      const token=response.data?.token;
      if(!token)throw new Error("The server did not return a sign-in session.");
      onLogin(token,response.data?.user?.role??"customer");
      navigate(response.data?.user?.role==="admin"?"/admin":location.state?.from?.pathname??"/",{replace:true});
    }catch(requestError){
      setError(requestError.message);
    }
  };

  return <div className="min-h-screen bg-[#fbf7f2] text-[#30231d]">
    <main className="mx-auto grid w-full max-w-6xl items-center gap-8 px-5 py-12 md:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(340px,440px)]">
      <section className="rounded-3xl bg-[#ead9cc] p-7 sm:p-10">
        <p className="text-[10px] font-semibold tracking-[.22em] text-[#995638]">WELCOME BACK</p>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Your style,<br/><i>your fit.</i></h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-[#69544a]">Sign in to continue exploring your saved designs and personalized fitting experience.</p>
      </section>
      <section className="rounded-3xl border border-[#eadfd5] bg-[#fffdfa] p-6 shadow-sm sm:p-8">
        <p className="text-[10px] font-semibold tracking-[.2em] text-[#a15d3d]">STYLEFIT ACCOUNT</p>
        <h2 className="mt-2 font-display text-3xl">Sign in</h2>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-xs font-semibold text-[#69544a]">Email address
            <input required type="email" autoComplete="username" value={email} onChange={event=>{setEmail(event.target.value);setError("")}} placeholder="you@example.com" className="mt-2 w-full rounded-xl border border-[#e4d7cb] bg-white px-4 py-3 text-sm font-normal text-[#30231d] outline-none focus:border-[#a15d3d]"/>
          </label>
          <PasswordField id="login-password" label="Password" autoComplete="current-password" value={password} onChange={event=>{setPassword(event.target.value);setError("")}} placeholder="Enter your password"/>
          {error&&<p role="alert" className="text-xs text-red-700">{error}</p>}
          <button type="submit" className="w-full rounded-full bg-[#38251d] px-5 py-3.5 text-xs font-semibold tracking-wide text-white transition hover:bg-[#70432f]">SIGN IN</button>
        </form>
        <p className="mt-6 text-center text-sm text-[#776359]">New to StyleFit? <Link to="/register" className="font-semibold text-[#70432f] hover:underline">Create an account</Link></p>
      </section>
    </main>
  </div>;
}

function RegisterPage({cartCount,favoriteCount,addToCart,alterationRequest,designRequests=[],onLogin}){
  const navigate=useNavigate();
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [confirmPassword,setConfirmPassword]=useState("");
  const [error,setError]=useState("");
  const [isSubmitting,setIsSubmitting]=useState(false);
  const handleSubmit=async event=>{
    event.preventDefault();
    if(!isValidRegistrationPassword(password)){
      setError("Password must be 6 characters or fewer and include at least one symbol and one uppercase letter.");
      return;
    }
    if(password!==confirmPassword){
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try{
      const response=await apiRequest("/api/auth/register",{method:"POST",body:JSON.stringify({name,email,password})});
      const token=response.data?.token;
      if(!token)throw new Error("The server did not return a sign-in session.");
      onLogin(token,response.data?.user?.role??"customer");
      navigate("/",{replace:true});
    }catch(requestError){
      setError(requestError.message);
    }finally{
      setIsSubmitting(false);
    }
  };
  const clearFeedback=()=>{
    setError("");
  };

  return <div className="min-h-screen bg-[#fbf7f2] text-[#30231d]">
    <SecondaryHeader cartCount={cartCount} favoriteCount={favoriteCount} addToCart={addToCart} alterationRequest={alterationRequest} designRequests={designRequests}/>
    <main className="mx-auto grid w-full max-w-6xl items-center gap-8 px-5 py-12 md:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(340px,440px)]">
      <section className="rounded-3xl bg-[#ead9cc] p-7 sm:p-10">
        <p className="text-[10px] font-semibold tracking-[.22em] text-[#995638]">JOIN STYLEFIT</p>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Made personal,<br/><i>from the start.</i></h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-[#69544a]">Create an account to keep your occasion styles and fitting experience together.</p>
        <div className="mt-8 rounded-2xl border border-white/60 bg-white/70 p-5 text-xs leading-5 text-[#776359]">Your password is stored only as a secure hash on the server. Use at most 6 characters, including one uppercase letter and one symbol.</div>
      </section>
      <section className="rounded-3xl border border-[#eadfd5] bg-[#fffdfa] p-6 shadow-sm sm:p-8">
        <p className="text-[10px] font-semibold tracking-[.2em] text-[#a15d3d]">STYLEFIT ACCOUNT</p>
        <h2 className="mt-2 font-display text-3xl">Create an account</h2>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-xs font-semibold text-[#69544a]">Full name
            <input required autoComplete="name" value={name} onChange={event=>{setName(event.target.value);clearFeedback()}} placeholder="Your name" className="mt-2 w-full rounded-xl border border-[#e4d7cb] bg-white px-4 py-3 text-sm font-normal text-[#30231d] outline-none focus:border-[#a15d3d]"/>
          </label>
          <label className="block text-xs font-semibold text-[#69544a]">Email address
            <input required type="email" autoComplete="email" value={email} onChange={event=>{setEmail(event.target.value);clearFeedback()}} placeholder="you@example.com" className="mt-2 w-full rounded-xl border border-[#e4d7cb] bg-white px-4 py-3 text-sm font-normal text-[#30231d] outline-none focus:border-[#a15d3d]"/>
          </label>
          <div>
            <PasswordField id="register-password" label="Password" autoComplete="new-password" value={password} onChange={event=>{setPassword(event.target.value);clearFeedback()}} placeholder="Create a password" maxLength={6}/>
            <PasswordRequirements password={password}/>
          </div>
          <PasswordField id="confirm-password" label="Confirm password" autoComplete="new-password" value={confirmPassword} onChange={event=>{setConfirmPassword(event.target.value);clearFeedback()}} placeholder="Re-enter your password" maxLength={6}/>
          {error&&<p role="alert" className="text-xs text-red-700">{error}</p>}
          <button type="submit" disabled={isSubmitting} className="w-full rounded-full bg-[#38251d] px-5 py-3.5 text-xs font-semibold tracking-wide text-white transition hover:bg-[#70432f] disabled:opacity-60">{isSubmitting?"CREATING ACCOUNT…":"CREATE ACCOUNT"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-[#776359]">Already have an account? <Link to="/login" className="font-semibold text-[#70432f] hover:underline">Sign in</Link></p>
      </section>
    </main>
  </div>;
}

function PasswordField({id,label,value,onChange,autoComplete,placeholder,maxLength}){
  const [isVisible,setIsVisible]=useState(false);
  return <div>
    <label htmlFor={id} className="block text-xs font-semibold text-[#69544a]">{label}</label>
    <span className="relative mt-2 block">
      <input id={id} required type={isVisible?"text":"password"} autoComplete={autoComplete} value={value} onChange={onChange} placeholder={placeholder} maxLength={maxLength} className="w-full rounded-xl border border-[#e4d7cb] bg-white px-4 py-3 pr-12 text-sm font-normal text-[#30231d] outline-none focus:border-[#a15d3d]"/>
      <button type="button" onClick={()=>setIsVisible(visible=>!visible)} aria-label={isVisible?"Hide password":"Show password"} aria-pressed={isVisible} className="absolute inset-y-0 right-0 flex items-center px-4 text-[#806d62] hover:text-[#70432f]">
        {isVisible?<EyeOff size={17}/>:<Eye size={17}/>}
      </button>
    </span>
  </div>;
}

function PasswordRequirements({password}){
  const requirements=[
    {label:"Maximum 6 characters",met:password.length>0&&password.length<=6},
    {label:"At least one symbol",met:/[^A-Za-z0-9]/.test(password)},
    {label:"At least one uppercase letter",met:/[A-Z]/.test(password)}
  ];
  return <ul aria-label="Password requirements" className="mt-2 grid gap-1 text-[11px] sm:grid-cols-2">
    {requirements.map(requirement=><li key={requirement.label} className={`flex items-center gap-1.5 ${requirement.met?"text-[#347348]":"text-[#8a786d]"}`}>
      {requirement.met?<Check size={13} aria-hidden="true"/>:<span aria-hidden="true" className="h-3 w-3 rounded-full border border-current"/>}
      {requirement.label}
    </li>)}
  </ul>;
}

function ProductDetailsPage({cartCount,favoriteCount,favorites,toggleFavorite,addToCart,alterationRequest,designRequests=[],products}){
  const {productId}=useParams();
  const navigate=useNavigate();
  const localProduct=products.find(item=>String(item.id)===String(productId));
  const [backendDress,setBackendDress]=useState(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    let active=true;
    setLoading(true);
    setBackendDress(null);
    apiRequest(`/api/dresses/${encodeURIComponent(productId)}`)
      .then(payload=>{if(active)setBackendDress(payload.data??null);})
      .catch(()=>{if(active)setBackendDress(null);})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false};
  },[productId]);
  const fallbackIndex={gown:0,skater:1,slip:2}[productId];
  const baseProduct=localProduct??(fallbackIndex===undefined?null:products[fallbackIndex]);
  const imageByDressId={gown:gowns,skater:mauveGown,slip:ruffleDress};
  const product=backendDress?{
    ...baseProduct,
    id:backendDress.id,
    name:backendDress.name,
    category:backendDress.category||baseProduct?.category,
    price:backendDress.price||baseProduct?.price,
    old:backendDress.oldPrice||baseProduct?.old,
    discount:backendDress.discount||baseProduct?.discount,
    rating:backendDress.rating||baseProduct?.rating,
    reviews:backendDress.reviews||baseProduct?.reviews,
    fabric:backendDress.fabric||baseProduct?.fabric,
    sizes:backendDress.sizes||baseProduct?.sizes,
    color:backendDress.color||backendDress.colors?.[0]?.name||baseProduct?.color,
    tag:backendDress.tag||baseProduct?.tag,
    image:backendDress.image||baseProduct?.image||imageByDressId[backendDress.id],
    desc:backendDress.description||baseProduct?.desc,
  }:baseProduct;
  if(loading&&!product)return <div className="grid min-h-screen place-items-center text-sm text-[#6f655c]">Loading product details…</div>;
  if(!product)return <main className="grid min-h-screen place-items-center bg-[#fbf7f2] px-5 text-center"><div><h1 className="font-display text-3xl">Product not found</h1><p className="mt-2 text-sm text-[#8a786d]">This style may have been removed from the collection.</p><Link to="/" className="mt-5 inline-flex rounded-full bg-[#38251d] px-5 py-3 text-xs font-semibold text-white">Back to collections</Link></div></main>;

  const customize=()=>navigate("/virtualfit",{state:{product}});
  const isFavorite=favorites.includes(product.id);
  return <div className="min-h-screen bg-[#fbf7f2] text-[#30231d]">
    <SecondaryHeader cartCount={cartCount} favoriteCount={favoriteCount} addToCart={addToCart} alterationRequest={alterationRequest} designRequests={designRequests}/>
    <main className="mx-auto w-full max-w-360 px-5 pb-20 pt-8 md:px-10 md:pt-12">
      <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-xs text-[#8a786d]">
        <Link to="/" className="hover:text-[#70432f]">Collections</Link><span aria-hidden="true">/</span><span>{product.category}</span><span aria-hidden="true">/</span><span className="font-medium text-[#49352b]">{product.name}</span>
      </nav>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="relative flex min-h-96 items-center justify-center overflow-hidden rounded-3xl bg-[#f3e9e0] p-6 sm:min-h-120">
          <img src={product.image} alt={product.name} className="h-full max-h-140 w-full object-contain mix-blend-multiply"/>
          {product.discount>0&&<span className="absolute left-5 top-5 rounded-full bg-[#f7d6cf] px-4 py-2 text-[10px] font-bold tracking-wide text-[#85432f]">{product.discount}% OFF</span>}
          <button onClick={()=>toggleFavorite(product.id)} aria-pressed={isFavorite} aria-label={isFavorite?`Remove ${product.name} from wishlist`:`Add ${product.name} to wishlist`} className="absolute right-5 top-5 rounded-full bg-white/90 p-3 text-[#9b4f3b] transition hover:bg-white">
            <Heart size={19} fill={isFavorite?"#9b4f3b":"none"}/>
          </button>
          <span className="absolute bottom-5 left-5 rounded-full bg-white/85 px-4 py-2 text-[10px] text-[#72594d]">{product.tag}</span>
        </div>
        <section className="flex flex-col justify-center py-2">
          <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#a15d3d]">{product.category}</p>
          <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-[#c47b35]" aria-hidden="true">★</span><b>{product.rating}</b><span className="text-[#8a786d]">({product.reviews} reviews)</span><span className="mx-1 text-[#d9c7b9]" aria-hidden="true">|</span><span className="text-[#8a786d]">{product.tag}</span>
          </div>
          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-semibold">{money(product.price)}</span>
            {product.old>product.price&&<><del className="text-sm text-[#9a8e86]">{money(product.old)}</del><span className="rounded-full bg-[#f7e1d8] px-3 py-1 text-xs font-semibold text-[#9b5438]">Save {money(product.old-product.price)}</span></>}
          </div>
          <p className="mt-6 max-w-xl text-sm leading-7 text-[#776359]">{product.desc}</p>
          <dl className="mt-7 grid gap-4 border-y border-[#e9ddd2] py-5 sm:grid-cols-2">
            <div><dt className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#a16b51]">Fabric</dt><dd className="mt-1 text-sm">{product.fabric}</dd></div>
            <div><dt className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#a16b51]">Colour</dt><dd className="mt-1 text-sm">{product.color}</dd></div>
            <div className="sm:col-span-2"><dt className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#a16b51]">Available sizes</dt><dd className="mt-1 text-sm">{product.sizes}</dd></div>
          </dl>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <button onClick={()=>addToCart(product)} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#38251d] px-6 py-3.5 text-xs font-semibold tracking-wide text-white transition hover:bg-[#70432f]"><ShoppingBag size={15}/> ADD TO BAG</button>
            <button onClick={customize} className="inline-flex items-center justify-center gap-2 rounded-full border border-[#7b4b36] px-6 py-3.5 text-xs font-semibold tracking-wide text-[#70432f] transition hover:bg-[#f4e8df]"><Sparkles size={15}/> CUSTOMIZE THIS DESIGN</button>
          </div>
          <p className="mt-5 text-xs leading-5 text-[#8a786d]">Personalize the fit in our virtual fitting room, or add this style to your bag.</p>
        </section>
      </div>
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#e9ddd2] pt-6">
        <p className="text-sm text-[#8a786d]">Thoughtful design, made personal to you.</p>
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#70432f] hover:underline"><ArrowRight className="rotate-180" size={15}/> Back to collections</Link>
      </div>
    </main>
  </div>;
}

function CartPage({cart,cartCount,updateQuantity,removeFromCart,favoriteCount,addToCart,onPlaceOrder,alterationRequest,designRequests=[],isOrderReview=false}){
  const subtotal=cart.reduce((sum,{product,quantity})=>sum+product.price*quantity,0);
  return <div className="min-h-screen bg-[#fbf7f2] text-[#30231d]">
    <SecondaryHeader cartCount={cartCount} favoriteCount={favoriteCount} addToCart={addToCart} alterationRequest={alterationRequest} designRequests={designRequests}/>
    <main className="mx-auto w-full max-w-360 px-5 pb-20 pt-10 md:px-10 md:pt-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-[10px] font-semibold tracking-[.22em] text-[#a15d3d]">{isOrderReview?"READY TO CHECK OUT":"YOUR SELECTION"}</p><h1 className="mt-1 font-display text-4xl">{isOrderReview?"Order details":"Shopping bag"}</h1><p className="mt-2 text-sm text-[#8a786d]">{cartCount} {cartCount===1?"item":"items"} in your {isOrderReview?"order":"bag"}</p></div>
        <Link to="/" className="text-sm font-semibold text-[#70432f] hover:underline">Continue shopping <ArrowRight className="ml-1 inline" size={15}/></Link>
      </div>
      {cart.length===0
        ? <div className="flex min-h-96 flex-col items-center justify-center rounded-3xl border border-[#eadfd5] bg-[#fffdfa] px-6 text-center">
            <ShoppingBag size={32} strokeWidth={1.4} className="text-[#a15d3d]"/>
            <h2 className="mt-5 font-display text-2xl">{isOrderReview?"No items to order yet":"Your bag is empty"}</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-[#8a786d]">Find a piece for your next celebration and it will be waiting here.</p>
            <Link to="/" className="mt-6 rounded-full bg-[#38251d] px-6 py-3 text-xs font-semibold tracking-wide text-white transition hover:bg-[#70432f]">EXPLORE COLLECTIONS</Link>
          </div>
        : <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <section className="space-y-4">
              {cart.map(({product,quantity})=><article key={product.id} className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-4 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:items-center sm:gap-6">
                <div className="flex h-32 items-center justify-center rounded-xl bg-[#f3e9e0]"><img src={product.image} alt={product.name} className="h-full w-full object-contain p-2 mix-blend-multiply"/></div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#a16b51]">{product.category}</p>
                  <h2 className="mt-1 font-display text-lg">{product.name}</h2>
                  <p className="mt-1 text-xs text-[#8a786d]">{product.fabric} · {product.sizes}</p>
                  <button onClick={()=>removeFromCart(product.id)} className="mt-3 inline-flex items-center gap-1 text-xs text-[#8b6757] hover:text-[#8d4b31]"><Trash2 size={13}/> Remove</button>
                </div>
                <div className="col-start-2 flex items-center justify-between gap-4 sm:col-start-auto sm:flex-col sm:items-end">
                  <div className="flex items-center gap-3 rounded-full border border-[#e4d7cb] px-2 py-1">
                    <button aria-label={`Decrease quantity of ${product.name}`} onClick={()=>updateQuantity(product.id,-1)} className="rounded-full p-1 hover:bg-[#f3e9e0]"><Minus size={13}/></button>
                    <span className="min-w-4 text-center text-xs">{quantity}</span>
                    <button aria-label={`Increase quantity of ${product.name}`} onClick={()=>updateQuantity(product.id,1)} className="rounded-full p-1 hover:bg-[#f3e9e0]"><Plus size={13}/></button>
                  </div>
                  <b className="text-sm">{money(product.price*quantity)}</b>
                </div>
              </article>)}
            </section>
            <aside className="h-fit rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-6">
              <h2 className="font-display text-2xl">Order summary</h2>
              <div className="mt-5 flex justify-between border-b border-[#f0e7df] pb-4 text-sm text-[#776359]"><span>Subtotal</span><span>{money(subtotal)}</span></div>
              <div className="mt-4 flex justify-between text-sm font-semibold"><span>Total</span><span>{money(subtotal)}</span></div>
              <p className="mt-3 text-xs leading-5 text-[#8a786d]">Shipping and any applicable taxes will be confirmed when your order is placed.</p>
              <button type="button" onClick={onPlaceOrder} className="mt-6 flex w-full items-center justify-center rounded-full bg-[#38251d] px-5 py-3 text-xs font-semibold tracking-wide text-white transition hover:bg-[#70432f]">PLACE ORDER</button>
              <p className="mt-3 text-center text-[10px] leading-4 text-[#8a786d]">Demo checkout only. No payment is processed.</p>
              <Link to="/" className="mt-6 flex items-center justify-center rounded-full bg-[#38251d] px-5 py-3 text-xs font-semibold tracking-wide text-white transition hover:bg-[#70432f]">CONTINUE SHOPPING</Link>
            </aside>
          </div>}
    </main>
  </div>;
}

function OrderConfirmationDialog({order,onClose}){
  if(!order)return null;
  return <div className="fixed inset-0 z-60 flex items-center justify-center bg-[#211711]/55 p-4" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="order-confirmation-title" onClick={event=>event.stopPropagation()} className="w-full max-w-lg rounded-3xl bg-[#fffdfa] p-6 shadow-2xl sm:p-8">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-[#e6f3e8] text-[#347348]"><Check size={24}/></span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#347348]">Order confirmed</p>
          <h2 id="order-confirmation-title" className="mt-1 font-display text-3xl">Order placed!</h2>
          <p className="mt-2 text-sm leading-6 text-[#776359]">Your order has been placed successfully.</p>
        </div>
      </div>
      <div className="mt-6 rounded-2xl border border-[#eadfd5] bg-[#fbf7f2] p-4">
        <div className="mb-3 flex justify-between gap-3 text-xs"><span className="text-[#8a786d]">Order number</span><span className="font-semibold">{order.id}</span></div>
        <div className="space-y-2 border-t border-[#eadfd5] pt-3">
          {order.items.map(({product,quantity})=><div key={product.id} className="flex justify-between gap-4 text-xs"><span>{product.name} × {quantity}</span><span className="flex-none font-medium">{money(product.price*quantity)}</span></div>)}
        </div>
        <div className="mt-3 flex justify-between border-t border-[#eadfd5] pt-3 text-sm font-semibold"><span>Total</span><span>{money(order.total)}</span></div>
      </div>
      <p className="mt-4 text-[10px] leading-4 text-[#8a786d]">Demo checkout only. No payment was processed.</p>
      <button type="button" onClick={onClose} className="mt-6 w-full rounded-full bg-[#38251d] px-5 py-3 text-xs font-semibold tracking-wide text-white transition hover:bg-[#70432f]">BACK TO COLLECTIONS</button>
    </section>
  </div>;
}

function WishlistPage({favorites,toggleFavorite,addToCart,cartCount,favoriteCount,alterationRequest,designRequests=[],products}){
  const savedProducts=products.filter(product=>favorites.includes(product.id));
  return <div className="min-h-screen bg-[#fbf7f2] text-[#30231d]">
    <SecondaryHeader cartCount={cartCount} favoriteCount={favoriteCount} addToCart={addToCart} alterationRequest={alterationRequest} designRequests={designRequests}/>
    <main className="mx-auto w-full max-w-360 px-5 pb-20 pt-10 md:px-10 md:pt-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-[10px] font-semibold tracking-[.22em] text-[#a15d3d]">SAVED FOR YOUR MOMENTS</p><h1 className="mt-1 font-display text-4xl">Your wishlist</h1><p className="mt-2 text-sm text-[#8a786d]">{savedProducts.length} {savedProducts.length===1?"piece":"pieces"} saved</p></div>
        {savedProducts.length>0&&<Link to="/" className="text-sm font-semibold text-[#70432f] hover:underline">Continue exploring <ArrowRight className="ml-1 inline" size={15}/></Link>}
      </div>
      {savedProducts.length===0
        ? <div className="flex min-h-96 flex-col items-center justify-center rounded-3xl border border-[#eadfd5] bg-[#fffdfa] px-6 text-center">
            <Heart size={34} strokeWidth={1.4} className="text-[#a15d3d]"/>
            <h2 className="mt-5 font-display text-2xl">Your wishlist is waiting</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-[#8a786d]">Save the styles you love and keep your occasion favourites close.</p>
            <Link to="/" className="mt-6 rounded-full bg-[#38251d] px-6 py-3 text-xs font-semibold tracking-wide text-white transition hover:bg-[#70432f]">FIND YOUR FAVOURITES</Link>
          </div>
        : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {savedProducts.map(product=><article key={product.id} className="group overflow-hidden rounded-2xl border border-[#e9ddd2] bg-[#fffdfa] transition duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(80,49,32,.09)]">
              <div className="relative flex h-64 items-center justify-center bg-[#f3e9e0]">
                <Link to={`/product/${product.id}`} aria-label={`View details for ${product.name}`} className="h-full w-full focus-visible:outline-2 focus-visible:outline-[#995638]"><img src={product.image} alt={product.name} className="h-full w-full object-contain p-4 mix-blend-multiply transition duration-500 group-hover:scale-[1.03]"/></Link>
                <button onClick={()=>toggleFavorite(product.id)} aria-label={`Remove ${product.name} from wishlist`} className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-[#9b4f3b] transition hover:bg-white"><Heart size={17} fill="#9b4f3b"/></button>
              </div>
              <div className="p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#a16b51]">{product.category}</p>
                <Link to={`/product/${product.id}`} className="block rounded-sm focus-visible:outline-2 focus-visible:outline-[#995638]"><h2 className="mt-1 min-h-12 font-display text-lg leading-6">{product.name}</h2></Link>
                <p className="mt-2 text-sm font-semibold">{money(product.price)} {product.old>product.price&&<del className="ml-1 text-xs font-normal text-[#9a8e86]">{money(product.old)}</del>}</p>
                <button onClick={()=>addToCart(product)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#38251d] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#70432f]"><ShoppingBag size={14}/> Add to bag</button>
              </div>
            </article>)}
          </div>}
    </main>
  </div>;
}

function DesignRequestCard({request,index}){
  const measurements=[
    ["Height",request.measurements.height],
    ["Bust",request.measurements.bust],
    ["Waist",request.measurements.waist],
    ["Hips",request.measurements.hip],
  ];
  return <article className="rounded-2xl border border-[#eadfd5] bg-[#fffdfa] p-5 sm:p-6">
    <div className="flex flex-col gap-5 sm:flex-row">
      {request.productImage&&<div className="flex h-32 w-28 flex-none items-center justify-center rounded-xl bg-[#f3e9e0]"><img src={request.productImage} alt={request.productName} className="h-full w-full object-contain p-2 mix-blend-multiply"/></div>}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#a15d3d]">Design request {index+1} · {request.requestCount??1}/3</p>
          <time className="text-xs text-[#8a786d]" dateTime={new Date(request.createdAt).toISOString()}>{new Date(request.createdAt).toLocaleDateString("en-IN")}</time>
        </div>
        <h3 className="mt-2 font-display text-2xl">{request.productName}</h3>
        <p className="mt-1 text-sm text-[#8a786d]">{[request.category,request.styleName&&request.styleName!==request.productName&&`3D style ${request.styleName}`,request.size&&`Size ${request.size}`,request.color].filter(Boolean).join(" · ")}</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {measurements.map(([label,value])=><div key={label} className="rounded-xl bg-[#f7f1eb] px-3 py-2"><dt className="text-[10px] uppercase tracking-wide text-[#8a786d]">{label}</dt><dd className="mt-1 text-sm font-semibold">{value} cm</dd></div>)}
        </dl>
        {request.suggestion&&<div className="mt-4"><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#a16b51]">Additional suggestion</p><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#69544a]">{request.suggestion}</p></div>}
      </div>
    </div>
    {request.referenceImage&&<div className="mt-5 border-t border-[#f0e7df] pt-5">
      <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.14em] text-[#a16b51]">Reference image · {request.referenceImage.name}</p>
      <img src={request.referenceImage.dataUrl} alt={`Reference for ${request.productName}`} className="max-h-72 max-w-full rounded-xl border border-[#eadfd5] object-contain"/>
    </div>}
  </article>;
}

function DesignRequestReviewPage({request,cartCount,favoriteCount,addToCart,alterationRequest,designRequests=[],onAccept,onCancel,onSendAdditional}){
  const [additionalDetails,setAdditionalDetails]=useState("");
  const [notice,setNotice]=useState("");
  if(!request)return <Navigate to="/design-request" replace/>;
  const atLimit=request.requestCount>=3;
  const handleSendAdditional=event=>{
    event.preventDefault();
    const details=additionalDetails.trim();
    if(!details||atLimit)return;
    onSendAdditional(request.id,details);
    setAdditionalDetails("");
    setNotice(`Design request ${request.requestCount+1} of 3 sent.`);
  };

  return <div className="min-h-screen bg-[#fbf7f2] text-[#30231d]">
    <SecondaryHeader cartCount={cartCount} favoriteCount={favoriteCount} addToCart={addToCart} alterationRequest={alterationRequest} designRequests={designRequests}/>
    <main className="mx-auto w-full max-w-360 px-5 pb-20 pt-10 md:px-10 md:pt-14">
      <Link to="/design-request" className="inline-flex items-center gap-2 text-sm font-semibold text-[#70432f] hover:underline"><ArrowRight className="rotate-180" size={15}/> Back to design requests</Link>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-[10px] font-semibold tracking-[.2em] text-[#a15d3d]">DESIGN REVIEW{request.isSample?" · SAMPLE":""}</p><h1 className="mt-1 font-display text-4xl">Designer suggestion</h1><p className="mt-2 text-sm text-[#8a786d]">{request.productName}</p></div>
        <span className="rounded-full border border-[#eadfd5] bg-[#fffdfa] px-4 py-2 text-xs font-semibold text-[#70432f]">Design requests {request.requestCount} of 3</span>
      </div>
      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="rounded-3xl border border-[#eadfd5] bg-[#fffdfa] p-5 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row">
            {request.productImage&&<div className="flex h-36 w-32 flex-none items-center justify-center rounded-2xl bg-[#f3e9e0]"><img src={request.productImage} alt={request.productName} className="h-full w-full object-contain p-3 mix-blend-multiply"/></div>}
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#a16b51]">{request.category}</p>
              <h2 className="mt-1 font-display text-2xl">{request.productName}</h2>
              <p className="mt-2 text-xs text-[#8a786d]">{[request.color,request.size].filter(Boolean).join(" · ")}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {Object.entries({Height:request.measurements.height,Bust:request.measurements.bust,Waist:request.measurements.waist,Hips:request.measurements.hip}).map(([label,value])=><div key={label} className="rounded-xl bg-[#f7f1eb] px-3 py-2"><dt className="text-[10px] text-[#8a786d]">{label}</dt><dd className="mt-1 text-sm font-semibold">{value} cm</dd></div>)}
              </dl>
            </div>
          </div>
          <div className="mt-7 rounded-2xl border border-[#eadfd5] bg-[#f7f1eb] p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#a16b51]">Designer suggestion</p>
            <p className="mt-2 text-sm leading-6 text-[#69544a]">{request.suggestion}</p>
          </div>
          <div className="mt-7">
            <h2 className="font-display text-xl">Request history</h2>
            <ol className="mt-3 space-y-3">
              {request.revisions.map(revision=><li key={revision.number} className="flex gap-3 rounded-xl border border-[#f0e7df] p-3">
                <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-[#f3e9e0] text-xs font-semibold text-[#70432f]">{revision.number}</span>
                <div><p className="text-xs font-semibold">Design request {revision.number} of 3</p><p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-[#776359]">{revision.details}</p></div>
              </li>)}
            </ol>
          </div>
        </section>
        <aside className="h-fit rounded-3xl border border-[#eadfd5] bg-[#fffdfa] p-5 sm:p-6">
          {request.status==="accepted"
            ? <div role="status" className="rounded-2xl bg-[#e6f3e8] p-5 text-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#347348]"><Check size={16}/> Suggestion accepted</span>
                <p className="mt-3 text-xs leading-5 text-[#486a50]">The designer's suggestion is accepted for this design.</p>
              </div>
            : request.status==="pending"
              ? <div role="status" className="rounded-2xl bg-[#fbf7f2] p-5 text-center">
                  <p className="font-semibold text-[#70432f]">Waiting for the designer</p>
                  <p className="mt-2 text-xs leading-5 text-[#8a786d]">Design request {request.requestCount} of 3 is with the designer. You'll see their reply in your notifications.</p>
                </div>
              : request.status==="cancelled"
              ? <div role="status" className="rounded-2xl bg-[#f7f1eb] p-5 text-center">
                  <p className="font-semibold text-[#70432f]">Design order cancelled</p>
                  <p className="mt-2 text-xs leading-5 text-[#8a786d]">This design request is closed.</p>
                </div>
              : <>
                  <h2 className="font-display text-2xl">{atLimit?"Choose how to continue":"Your decision"}</h2>
                  <p className="mt-2 text-xs leading-5 text-[#8a786d]">{atLimit?"You’ve reached the three-request limit. Accept the designer’s suggestion or cancel this design order.":"Accept the suggestion, or send more details for another design request."}</p>
                  <button type="button" onClick={()=>onAccept(request.id)} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#347348] px-5 py-3 text-xs font-semibold tracking-wide text-white transition hover:bg-[#285c39]"><Check size={15}/> ACCEPT SUGGESTION</button>
                  {!atLimit&&<form onSubmit={handleSendAdditional} className="mt-6 border-t border-[#f0e7df] pt-5">
                    <label className="block text-xs font-semibold text-[#69544a]">Additional details for request {request.requestCount+1}
                      <textarea required value={additionalDetails} onChange={event=>{setAdditionalDetails(event.target.value);setNotice("")}} rows="4" placeholder="Tell the designer what you’d like changed..." className="mt-2 w-full resize-y rounded-xl border border-[#e4d7cb] bg-white px-3 py-3 text-sm font-normal text-[#30231d] outline-none focus:border-[#a15d3d]"/>
                    </label>
                    <button type="submit" className="mt-3 w-full rounded-full border border-[#7b4b36] px-5 py-3 text-xs font-semibold tracking-wide text-[#70432f] transition hover:bg-[#f4e8df]">SEND DESIGN REQUEST {request.requestCount+1} OF 3</button>
                    {notice&&<p role="status" className="mt-3 text-xs text-[#55724d]">{notice}</p>}
                  </form>}
                  <button type="button" onClick={()=>onCancel(request.id)} className="mt-4 w-full rounded-full px-5 py-3 text-xs font-semibold text-[#8b4b31] transition hover:bg-[#fbf0eb]">CANCEL DESIGN ORDER</button>
                </>}
        </aside>
      </div>
      <p className="mt-5 text-[10px] leading-4 text-[#8a786d]">A maximum of three design requests is allowed for each design. You can accept the designer’s suggestion or cancel after the third request.</p>
    </main>
  </div>;
}

function DesignRequestReviewRoute({requests,demoRequest,cartCount,favoriteCount,addToCart,alterationRequest,onAccept,onCancel,onSendAdditional}){
  const {requestId}=useParams();
  const request=requestId===demoRequest.id?demoRequest:requests.find(item=>item.id===requestId);
  return <DesignRequestReviewPage request={request} cartCount={cartCount} favoriteCount={favoriteCount} addToCart={addToCart} alterationRequest={alterationRequest} designRequests={requests} onAccept={onAccept} onCancel={onCancel} onSendAdditional={onSendAdditional}/>;
}

function DesignRequestPage({cartCount,favoriteCount,addToCart,alterationRequest,draft,requests,onCreateRequest}){
  const [customerName,setCustomerName]=useState("Demo Customer");
  const [customerEmail,setCustomerEmail]=useState("");
  const [productName,setProductName]=useState(draft?.productName??draft?.product?.name??"");
  const [measurements,setMeasurements]=useState(draft?.measurements??{height:"",bust:"",waist:"",hip:""});
  const [suggestion,setSuggestion]=useState("");
  const [referenceImage,setReferenceImage]=useState(null);
  const [imageError,setImageError]=useState("");
  const [dragOver,setDragOver]=useState(false);
  const [submitted,setSubmitted]=useState(false);
  const [isSubmitting,setIsSubmitting]=useState(false);
  const [submitError,setSubmitError]=useState("");

  const acceptReferenceImage=file=>{
    if(!file)return;
    if(!file.type.startsWith("image/")){
      setImageError("Choose an image file for your reference.");
      return;
    }
    if(file.size>5*1024*1024){
      setImageError("Reference images must be 5 MB or smaller.");
      return;
    }
    const reader=new FileReader();
    reader.onload=()=>{
      if(typeof reader.result!=="string"){
        setImageError("The reference image could not be read. Please try another file.");
        return;
      }
      setReferenceImage({name:file.name,dataUrl:reader.result});
      setImageError("");
    };
    reader.onerror=()=>setImageError("The reference image could not be read. Please try another file.");
    reader.readAsDataURL(file);
  };

  const handleSubmit=async event=>{
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");
    const numericMeasurements=Object.fromEntries(Object.entries(measurements).map(([key,value])=>[key,Number(value)]));
    try{
      await onCreateRequest({
        productName:productName.trim(),
        productImage:draft?.product?.image??"",
        category:draft?.product?.category??"",
        styleName:draft?.styleName??"",
        stylePreferences:draft?.stylePreferences??{},
        size:draft?.size??"",
        color:draft?.color??"",
        customerName:customerName.trim(),
        customerEmail:customerEmail.trim(),
        measurements:numericMeasurements,
        suggestion:suggestion.trim(),
        referenceImage,
      });
      setSuggestion("");
      setReferenceImage(null);
      setImageError("");
      setSubmitted(true);
    }catch(error){
      setSubmitError(error.message);
    }finally{
      setIsSubmitting(false);
    }
  };
  return <div className="min-h-screen bg-[#fbf7f2] text-[#30231d]">
    <SecondaryHeader cartCount={cartCount} favoriteCount={favoriteCount} addToCart={addToCart} alterationRequest={alterationRequest} designRequests={requests}/>
    <main className="mx-auto w-full max-w-360 px-5 pb-20 pt-10 md:px-10 md:pt-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-[10px] font-semibold tracking-[.22em] text-[#a15d3d]">MADE PERSONAL</p><h1 className="mt-1 font-display text-4xl">Design request</h1><p className="mt-2 max-w-xl text-sm leading-6 text-[#8a786d]">Share your fit details and inspiration so our team can understand the look you have in mind.</p></div>
        {!draft&&<Link to="/virtualfit" className="text-sm font-semibold text-[#70432f] hover:underline">Customize a product first <ArrowRight className="ml-1 inline" size={15}/></Link>}
      </div>
      {draft&&<div className="mb-6 flex items-center gap-4 rounded-2xl border border-[#eadfd5] bg-[#f5ebe2] p-4">
        {draft.product?.image&&<div className="flex h-20 w-16 flex-none items-center justify-center rounded-lg bg-[#fffdfa]"><img src={draft.product.image} alt="" className="h-full w-full object-contain p-1 mix-blend-multiply"/></div>}
        <div><p className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#a16b51]">From your fitting room</p><p className="mt-1 font-display text-lg">{draft.productName}</p><p className="mt-1 text-xs text-[#8a786d]">{[draft.product?.category,draft.size&&`Size ${draft.size}`,draft.color].filter(Boolean).join(" · ")}</p></div>
      </div>}
      <form onSubmit={handleSubmit} className="rounded-3xl border border-[#eadfd5] bg-[#fffdfa] p-5 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <label className="block text-xs font-semibold text-[#69544a]">Customer name
            <input required autoComplete="name" value={customerName} onChange={event=>{setCustomerName(event.target.value);setSubmitted(false)}} className="mt-2 w-full rounded-xl border border-[#e4d7cb] bg-white px-4 py-3 text-sm text-[#30231d] outline-none transition focus:border-[#a15d3d]"/>
          </label>
          <label className="block text-xs font-semibold text-[#69544a]">Customer email
            <input required type="email" autoComplete="email" value={customerEmail} onChange={event=>{setCustomerEmail(event.target.value);setSubmitted(false)}} className="mt-2 w-full rounded-xl border border-[#e4d7cb] bg-white px-4 py-3 text-sm text-[#30231d] outline-none transition focus:border-[#a15d3d]"/>
          </label>
          <label className="block text-xs font-semibold text-[#69544a]">Product name
            <input required value={productName} onChange={event=>{setProductName(event.target.value);setSubmitted(false)}} placeholder="Enter the product or design name" className="mt-2 w-full rounded-xl border border-[#e4d7cb] bg-white px-4 py-3 text-sm text-[#30231d] outline-none transition focus:border-[#a15d3d]"/>
          </label>
          <div>
            <p className="text-xs font-semibold text-[#69544a]">Body measurements <span className="font-normal text-[#8a786d]">(cm)</span></p>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {[["height","Height"],["bust","Bust"],["waist","Waist"],["hip","Hips"]].map(([key,label])=><label key={key} className="text-[11px] text-[#8a786d]">{label}
                <input required type="number" min="1" step="1" value={measurements[key]} onChange={event=>{setMeasurements(current=>({...current,[key]:event.target.value}));setSubmitted(false)}} className="mt-1 w-full rounded-xl border border-[#e4d7cb] bg-white px-3 py-2.5 text-sm text-[#30231d] outline-none focus:border-[#a15d3d]"/>
              </label>)}
            </div>
          </div>
          <label className="block text-xs font-semibold text-[#69544a] lg:col-span-2">Additional suggestions <span className="font-normal text-[#8a786d]">(optional)</span>
            <textarea value={suggestion} onChange={event=>{setSuggestion(event.target.value);setSubmitted(false)}} rows="4" placeholder="Share preferred neckline, sleeve, fabric, fit, or other details..." className="mt-2 w-full resize-y rounded-xl border border-[#e4d7cb] bg-white px-4 py-3 text-sm text-[#30231d] outline-none transition focus:border-[#a15d3d]"/>
          </label>
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold text-[#69544a]">Reference image <span className="font-normal text-[#8a786d]">(optional, up to 5 MB)</span></p>
            <label htmlFor="reference-image" onDragOver={event=>{event.preventDefault();setDragOver(true)}} onDragLeave={()=>setDragOver(false)} onDrop={event=>{event.preventDefault();setDragOver(false);acceptReferenceImage(event.dataTransfer.files[0])}} className={`mt-2 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-6 text-center transition ${dragOver?"border-[#995638] bg-[#f5ebe2]":"border-[#d9c7b9] bg-[#fbf7f2] hover:border-[#a15d3d]"}`}>
              <span className="font-display text-lg">{dragOver?"Drop your image here":"Drag and drop an image here"}</span>
              <span className="mt-1 text-xs text-[#8a786d]">or click to browse · PNG, JPG, WEBP</span>
              <input id="reference-image" type="file" accept="image/*" className="sr-only" onChange={event=>acceptReferenceImage(event.target.files[0])}/>
            </label>
            {imageError&&<p role="alert" className="mt-2 text-xs text-red-700">{imageError}</p>}
            {referenceImage&&<div className="mt-4 flex items-center gap-4 rounded-xl border border-[#eadfd5] p-3">
              <img src={referenceImage.dataUrl} alt="Selected reference" className="h-20 w-20 rounded-lg bg-[#f3e9e0] object-contain"/>
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{referenceImage.name}</p><p className="mt-1 text-xs text-[#8a786d]">Reference attached</p></div>
              <button type="button" onClick={()=>setReferenceImage(null)} className="text-xs font-semibold text-[#8d4b31] hover:underline">Remove</button>
            </div>}
          </div>
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-[#f0e7df] pt-6">
          <button type="submit" disabled={isSubmitting} className="rounded-full bg-[#38251d] px-7 py-3 text-xs font-semibold tracking-wide text-white transition hover:bg-[#70432f] disabled:opacity-60">{isSubmitting?"SENDING...":"SEND DESIGN REQUEST"}</button>
          {submitError&&<p role="alert" className="text-sm text-red-700">{submitError}</p>}
          {submitted&&<p role="status" className="text-sm text-[#55724d]">Request submitted. You can view it below.</p>}
        </div>
      </form>
      <section className="mt-12">
        <div className="mb-5 flex items-end justify-between gap-4"><div><p className="text-[10px] font-semibold tracking-[.18em] text-[#a15d3d]">YOUR SUBMISSIONS</p><h2 className="mt-1 font-display text-3xl">All design requests</h2></div><span className="text-xs text-[#8a786d]">{requests.length} {requests.length===1?"request":"requests"}</span></div>
        {requests.length>0
          ? <div className="space-y-4">{requests.map((request,index)=><DesignRequestCard key={request.id} request={request} index={index}/>)}</div>
          : <div className="rounded-2xl border border-dashed border-[#d9c7b9] bg-[#fffdfa] px-6 py-10 text-center text-sm text-[#8a786d]">Your submitted design requests will appear here.</div>}
      </section>
    </main>
  </div>;
}

function FittingRoomRoute({onSubmitRequest,components}){
  const { state } = useLocation();
  return <VirtualFittingRoom selectedProduct={state?.product ?? null} onSubmitRequest={onSubmitRequest} outfitComponents={components}/>;
}

function AdminAccessRoute({children}){
  const [token,setToken]=useState(()=>window.sessionStorage.getItem("stylefit-admin-token")??"");
  const [memberName,setMemberName]=useState("");
  const [verified,setVerified]=useState(()=>!window.sessionStorage.getItem("stylefit-admin-token"));
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const [submitting,setSubmitting]=useState(false);
  useEffect(()=>{
    if(token)return undefined;
    const customerToken=window.sessionStorage.getItem("stylefit-customer-token");
    if(!customerToken)return undefined;
    let active=true;
    apiRequest("/api/admin/overview",{headers:{Authorization:`Bearer ${customerToken}`}})
      .then(()=>{
        if(!active)return;
        window.sessionStorage.setItem("stylefit-admin-token",customerToken);
        setVerified(false);
        setToken(customerToken);
      })
      .catch(requestError=>{if(active)setError(requestError.message)});
    return ()=>{active=false};
  },[token]);
  useEffect(()=>{
    if(!token)return;
    let active=true;
    const headers={Authorization:`Bearer ${token}`};
    Promise.all([apiRequest("/api/admin/overview",{headers}),apiRequest("/api/auth/session",{headers})])
      .then(([,session])=>{if(active){setMemberName(session.data?.user?.name??"");setVerified(true)}})
      .catch(()=>{
        if(!active)return;
        window.sessionStorage.removeItem("stylefit-admin-token");
        setToken("");
        setMemberName("");
        setVerified(true);
      });
    return ()=>{active=false};
  },[token]);
  const handleSubmit=async event=>{
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try{
      const response=await apiRequest("/api/admin/login",{method:"POST",body:JSON.stringify({email,password})});
      const adminToken=response.data?.token;
      if(!adminToken)throw new Error("The server did not return an admin session.");
      window.sessionStorage.setItem("stylefit-admin-token",adminToken);
      setToken(adminToken);
      setMemberName(response.data?.user?.name??"");
      setVerified(true);
      setPassword("");
    }catch(requestError){
      setError(requestError.message);
    }finally{
      setSubmitting(false);
    }
  };
  if(token&&!verified)return <p className="grid min-h-screen place-items-center bg-[#fbf7f2] text-sm text-[#6f655c]">Checking designer access…</p>;
  if(token&&verified)return <div><div className="flex flex-wrap items-center justify-end gap-3 border-b border-[#eadfd5] bg-[#fffdfa] px-5 py-3"><span className="text-sm font-medium text-[#38251d]">{memberName||"Admin"}</span><button type="button" onClick={()=>{window.sessionStorage.removeItem("stylefit-admin-token");window.sessionStorage.removeItem("stylefit-customer-token");setToken("");setMemberName("")}} className="rounded-full bg-[#38251d] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#70432f]">Sign out</button></div>{children}</div>;
  return <main className="grid min-h-screen place-items-center bg-[#fbf7f2] px-5 py-12 text-[#30231d]">
    <section className="w-full max-w-md rounded-3xl border border-[#eadfd5] bg-[#fffdfa] p-7 shadow-sm sm:p-9">
      <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#a15d3d]">Restricted access</p>
      <h1 className="mt-2 font-display text-3xl">Designer sign in</h1>
      <p className="mt-2 text-sm leading-6 text-[#8a786d]">Sign in with an account that has the admin role to open the designer workspace.</p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="block text-xs font-semibold text-[#69544a]">Admin email<input required type="email" autoComplete="username" value={email} onChange={event=>setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-[#e4d7cb] bg-white px-4 py-3 text-sm font-normal outline-none focus:border-[#a15d3d]"/></label>
        <label className="block text-xs font-semibold text-[#69544a]">Password<input required type="password" autoComplete="current-password" value={password} onChange={event=>setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-[#e4d7cb] bg-white px-4 py-3 text-sm font-normal outline-none focus:border-[#a15d3d]"/></label>
        {error&&<p role="alert" className="text-xs text-red-700">{error}</p>}
        <button disabled={submitting} type="submit" className="w-full rounded-full bg-[#38251d] px-5 py-3.5 text-xs font-semibold tracking-wide text-white transition hover:bg-[#70432f] disabled:opacity-60">{submitting?"SIGNING IN…":"SIGN IN TO DESIGNER WORKSPACE"}</button>
      </form>
    </section>
  </main>;
}

function AppRoutes(){
  const navigate=useNavigate();
  const [customerToken,setCustomerToken]=useState(()=>window.sessionStorage.getItem("stylefit-customer-token")??"");
  const [customerAuthReady,setCustomerAuthReady]=useState(()=>!window.sessionStorage.getItem("stylefit-customer-token"));
  const [signedInRole,setSignedInRole]=useState("");

  const [catalogProducts,setCatalogProducts]=useState(products);
  const [collections,setCollections]=useState([]);
  const [outfitComponents,setOutfitComponents]=useState([]);
  const [cart,setCart]=useState([]);
  const [favorites,setFavorites]=useState([]);
  const [designDraft,setDesignDraft]=useState(null);
  const [designRequests,setDesignRequests]=useState([]);
  const loadAdminRequests=useCallback(records=>setDesignRequests(records),[]);
  const loadAdminComponents=useCallback(records=>setOutfitComponents(records),[]);
  const [notifications,setNotifications]=useState([]);
  const [demoAlterationRequest,setDemoAlterationRequest]=useState(initialDemoAlterationRequest);
  const [notice,setNotice]=useState("");
  const [dismissedNotificationIds,setDismissedNotificationIds]=useState([]);
  const dismissNotification=id=>setDismissedNotificationIds(current=>current.includes(id)?current:[...current,id]);
  const noticeTimerRef=useRef(null);
  // One shared toast: each new message replaces the old one and restarts the 2-second timer.
  const showToast=message=>{
    window.clearTimeout(noticeTimerRef.current);
    setNotice(message);
    noticeTimerRef.current=window.setTimeout(()=>setNotice(""),2000);
  };
  const [placedOrder,setPlacedOrder]=useState(null);
  const [orders,setOrders]=useState([]);
  const cartCount=cart.reduce((total,item)=>total+item.quantity,0);
  const favoriteCount=favorites.length;
  const requestsForAdmin=designRequests;

  useEffect(()=>{
    if(!customerToken){setNotifications([]);setDesignRequests([]);return undefined;}
    if(signedInRole==="admin"){setNotifications([]);return undefined;}
    let active=true;
    const headers={Authorization:`Bearer ${customerToken}`};
    const loadCustomerRequests=()=>apiRequest("/api/design-requests/mine",{headers})
      .then(payload=>{if(active)setDesignRequests(Array.isArray(payload.data)?payload.data:[]);})
      .catch(()=>{if(active)setDesignRequests([])});
    const loadNotifications=()=>apiRequest("/api/notifications",{headers})
      .then(payload=>{if(active)setNotifications(Array.isArray(payload.data)?payload.data:[]);})
      .catch(()=>{if(active)setNotifications([]);});
    loadCustomerRequests();
    loadNotifications();
    const refreshTimer=window.setInterval(()=>{loadCustomerRequests();loadNotifications()},10000);
    return ()=>{active=false;window.clearInterval(refreshTimer)};
  },[customerToken,signedInRole]);
  useEffect(()=>{
    if(!customerToken)return;
    let active=true;
    apiRequest("/api/auth/session",{headers:{Authorization:`Bearer ${customerToken}`}})
      .then(payload=>{
        if(!active)return;
        const role=payload.data?.user?.role??'';
        setSignedInRole(role);

        setCustomerAuthReady(true);
        if(role==="admin")navigate("/admin",{replace:true});
      })
      .catch(()=>{
        if(!active)return;
        window.sessionStorage.removeItem("stylefit-customer-token");
        setCustomerToken("");
    setSignedInRole("");

        setCustomerAuthReady(true);
      });
    return ()=>{active=false};
  },[customerToken]);

  const completeCustomerLogin=(token,role="customer")=>{
    window.sessionStorage.setItem("stylefit-customer-token",token);
    setCustomerToken(token);
    setSignedInRole(role);
    setCustomerAuthReady(true);
  };
  const signOutCustomer=()=>{
    window.sessionStorage.removeItem("stylefit-customer-token");
    setCustomerToken("");
    setSignedInRole("");
    setCustomerAuthReady(true);
    navigate("/login",{replace:true});
  };
  const protectedCustomerPage=page=>!customerAuthReady
    ? <div className="grid min-h-screen place-items-center text-sm text-[#6f655c]">Checking your sign-in…</div>
    : customerToken ? page : <Navigate to="/login" replace/>;

  useEffect(()=>{
    let active=true;
    Promise.all([
      apiRequest("/api/dresses"),
      apiRequest("/api/collections"),
      apiRequest("/api/components"),
    ]).then(([dressPayload,collectionPayload,componentPayload])=>{
      if(!active)return;
      const fallbackImages=[gowns,mauveGown,ruffleDress];
      if(Array.isArray(dressPayload.data)){
        const apiProducts=dressPayload.data.map((dress,index)=>{
          const fallback=products[index]??products[0];
          return {
            ...fallback,
            id:dress.id,
            name:dress.name,
            category:dress.category|| (dress.description?.includes("midi")?"Cocktail Dresses":dress.description?.includes("cap sleeve")?"Cocktail Dresses":"Evening Gowns"),
            price:dress.price||fallback.price,
            old:dress.oldPrice||fallback.old,
            discount:dress.discount||fallback.discount,
            rating:dress.rating||fallback.rating,
            reviews:dress.reviews||fallback.reviews,
            fabric:dress.fabric||fallback.fabric,
            sizes:dress.sizes||"XS - XXL",
            color:dress.color||dress.colors?.[0]?.name||fallback.color,
            tag:dress.tag||fallback.tag,
            desc:dress.description||fallback.desc,
            image:dress.image||fallbackImages[index%fallbackImages.length],
          };
        });
        setCatalogProducts(apiProducts);
      }
      if(Array.isArray(collectionPayload.data))setCollections(collectionPayload.data);
      if(Array.isArray(componentPayload.data))setOutfitComponents(componentPayload.data);
    }).catch(()=>{
      if(active)setNotice("Backend unavailable. Showing the local catalog.");
    });
    return ()=>{active=false;};
  },[]);
  const customers=Array.from(requestsForAdmin.reduce((records,request)=>{
    const email=request.customerEmail||"customer@example.com";
    const existing=records.get(email)??{name:request.customerName??"Demo Customer",email,requests:[]};
    existing.requests.push(request);
    records.set(email,existing);
    return records;
  },new Map()).values()).map(customer=>({
    ...customer,
    requestCount:customer.requests.length,
    latestRequest:customer.requests.reduce((latest,request)=>!latest||request.createdAt>latest.createdAt?request:latest,null)
  }));
  const saveProduct=product=>setCatalogProducts(current=>{
    const id=product.id??Date.now();
    return product.id?current.map(item=>item.id===id?{...product,id}:item):[...current,{...product,id}];
  });
  const deleteProduct=productId=>setCatalogProducts(current=>current.filter(product=>product.id!==productId));
  const saveCollection=collection=>setCollections(current=>{
    const id=collection.id??Date.now();
    return collection.id?current.map(item=>item.id===id?{...collection,id}:item):[...current,{...collection,id}];
  });
  const deleteCollection=collectionId=>setCollections(current=>current.filter(collection=>collection.id!==collectionId));
  const saveComponent=async component=>{
    const token=window.sessionStorage.getItem("stylefit-admin-token");
    const isUpdate=Boolean(component.id);
    try{
      const result=await apiRequest(isUpdate?`/api/admin/components/${encodeURIComponent(component.id)}`:"/api/admin/components",{
        method:isUpdate?"PATCH":"POST",
        headers:{Authorization:`Bearer ${token}`},
        body:JSON.stringify(component),
      });
      const saved=result.data;
      setOutfitComponents(current=>isUpdate?current.map(item=>item.id===saved.id?saved:item):[saved,...current]);
      showToast("Outfit component saved");
    }catch(error){showToast(error.message);}
  };
  const deleteComponent=async componentId=>{
    const token=window.sessionStorage.getItem("stylefit-admin-token");
    try{
      await apiRequest(`/api/admin/components/${encodeURIComponent(componentId)}`,{method:"DELETE",headers:{Authorization:`Bearer ${token}`}});
      setOutfitComponents(current=>current.filter(component=>component.id!==componentId));
      showToast("Outfit component deleted");
    }catch(error){showToast(error.message);}
  };
  const addToCart=product=>{
    setCart(current=>{
      const existing=current.find(item=>item.product.id===product.id);
      return existing
        ? current.map(item=>item.product.id===product.id?{...item,quantity:item.quantity+1}:item)
        : [...current,{product,quantity:1}];
    });
    showToast(`${product.name} added to your bag`);
  };
  const updateQuantity=(productId,change)=>setCart(current=>current
    .map(item=>item.product.id===productId?{...item,quantity:item.quantity+change}:item)
    .filter(item=>item.quantity>0));
  const removeFromCart=productId=>{
    const item=cart.find(entry=>entry.product.id===productId);
    setCart(current=>current.filter(entry=>entry.product.id!==productId));
    if(item)showToast(`${item.product.name} removed from your bag`);
  };
  const toggleFavorite=id=>{
    const product=catalogProducts.find(item=>item.id===id);
    const name=product?.name??"Item";
    const isSaved=favorites.includes(id);
    setFavorites(current=>current.includes(id)?current.filter(itemId=>itemId!==id):[...current,id]);
    showToast(isSaved?`${name} removed from wishlist`:`${name} added to wishlist`);
  };
  const placeOrder=()=>{
    if(cart.length===0)return;
    const items=cart.map(({product,quantity})=>({product,quantity}));
    const total=items.reduce((sum,{product,quantity})=>sum+product.price*quantity,0);
    const order={id:`SF-${Date.now()}`,items,total,createdAt:Date.now()};
    setPlacedOrder(order);
    setOrders(current=>[order,...current]);
    setCart([]);
    showToast(`Order ${order.id} placed`);
  };
  const closeOrderConfirmation=()=>{
    setPlacedOrder(null);
    navigate("/");
  };
  const openDesignRequest=useCallback(draft=>{
    setDesignDraft(draft);
    navigate("/design-request");

    const measurements=draft?.measurements;
    if(!measurements||!draft?.size||!draft?.color)return;
    const styleName=draft.styleName?.toLowerCase()??"";
    const productCategory=draft.product?.category?.toLowerCase()??"";
    let dressId="gown";
    if(styleName.includes("bias")||styleName.includes("slip")||productCategory.includes("jumpsuit"))dressId="slip";
    else if(styleName.includes("skater")||styleName.includes("cocktail"))dressId="skater";

    apiRequest("/api/fitting-sessions",{
      method:"POST",
      body:JSON.stringify({
        dressId,
        size:draft.size,
        color:draft.color,
        measurements:{
          height:Number(measurements.height),
          bust:Number(measurements.bust),
          waist:Number(measurements.waist),
          hips:Number(measurements.hips??measurements.hip),
        },
      }),
    }).then(()=>{
      showToast("Fitting session saved");
    }).catch(error=>{
      showToast(error.message);
    });
  },[navigate]);
  const createDesignRequest=async request=>{
    const token=window.sessionStorage.getItem("stylefit-customer-token");
    const payload=await apiRequest("/api/design-requests",{method:"POST",headers:{Authorization:`Bearer ${token}`},body:JSON.stringify(request)});
    setDesignRequests(current=>[payload.data,...current.filter(item=>item.id!==payload.data.id)]);
    apiRequest("/api/notifications",{headers:{Authorization:`Bearer ${token}`}}).then(result=>setNotifications(Array.isArray(result.data)?result.data:[])).catch(()=>{});

    return payload.data;
  };
  const updateCustomerDecision=async(requestId,action)=>{
    const token=window.sessionStorage.getItem("stylefit-customer-token");
    try{
      const payload=await apiRequest(`/api/design-requests/${encodeURIComponent(requestId)}/decision`,{method:"POST",headers:{Authorization:`Bearer ${token}`},body:JSON.stringify({action})});
      setDesignRequests(current=>current.map(item=>item.id===requestId?payload.data:item));
    }catch(error){showToast(error.message);}
  };
  const acceptDesignSuggestion=requestId=>updateCustomerDecision(requestId,"accepted");
  const cancelDesignOrder=requestId=>updateCustomerDecision(requestId,"cancelled");
  const respondToDesignRequest=async(requestId,status,suggestion)=>{
    const token=window.sessionStorage.getItem("stylefit-admin-token");
    try{
      const payload=await apiRequest(`/api/admin/design-requests/${encodeURIComponent(requestId)}/respond`,{method:"POST",headers:{Authorization:`Bearer ${token}`},body:JSON.stringify({status,suggestion})});
      setDesignRequests(current=>current.map(item=>item.id===requestId?payload.data:item));
      showToast(status==="approved"?"Design approved":"Suggestion sent to customer");
    }catch(error){showToast(error.message);}
  };
  const sendAdditionalDesignRequest=async(requestId,details)=>{
    const token=window.sessionStorage.getItem("stylefit-customer-token");
    try{
      const payload=await apiRequest(`/api/design-requests/${encodeURIComponent(requestId)}/additional`,{method:"POST",headers:{Authorization:`Bearer ${token}`},body:JSON.stringify({details})});
      setDesignRequests(current=>current.map(item=>item.id===requestId?payload.data:item));
    }catch(error){showToast(error.message);}
  };
  return <CustomerSessionContext.Provider value={{onLogout:signOutCustomer,dismissNotification,dismissedNotificationIds,notifications}}><>
    <Routes>
      <Route path="/" element={!customerAuthReady?<div className="grid min-h-screen place-items-center text-sm">Checking your sign-in…</div>:customerToken?<CollectionPage cartCount={cartCount} favorites={favorites} addToCart={addToCart} toggleFavorite={toggleFavorite} alterationRequest={demoAlterationRequest} designRequests={designRequests} products={catalogProducts} collections={collections}/>:<Navigate to="/login" replace/>}/>
      <Route path="/login" element={!customerAuthReady?<div className="grid min-h-screen place-items-center text-sm">Checking your sign-in…</div>:customerToken?<Navigate to="/" replace/>:<LoginPage onLogin={completeCustomerLogin}/>}/>
      <Route path="/register" element={!customerAuthReady?<div className="grid min-h-screen place-items-center text-sm">Checking your sign-in…</div>:customerToken?<Navigate to="/" replace/>:<RegisterPage cartCount={cartCount} favoriteCount={favoriteCount} addToCart={addToCart} alterationRequest={demoAlterationRequest} designRequests={designRequests} onLogin={completeCustomerLogin}/>}/>
      <Route path="/cart" element={protectedCustomerPage(<CartPage cart={cart} cartCount={cartCount} updateQuantity={updateQuantity} removeFromCart={removeFromCart} favoriteCount={favoriteCount} addToCart={addToCart} alterationRequest={demoAlterationRequest} designRequests={designRequests} onPlaceOrder={placeOrder}/>)}/>
      <Route path="/orders" element={protectedCustomerPage(<CartPage cart={cart} cartCount={cartCount} updateQuantity={updateQuantity} removeFromCart={removeFromCart} favoriteCount={favoriteCount} addToCart={addToCart} alterationRequest={demoAlterationRequest} designRequests={designRequests} onPlaceOrder={placeOrder} isOrderReview/>)}/>
      <Route path="/wishlist" element={protectedCustomerPage(<WishlistPage favorites={favorites} toggleFavorite={toggleFavorite} addToCart={addToCart} cartCount={cartCount} favoriteCount={favoriteCount} alterationRequest={demoAlterationRequest} designRequests={designRequests} products={catalogProducts}/>)}/>
      <Route path="/product/:productId" element={protectedCustomerPage(<ProductDetailsPage cartCount={cartCount} favoriteCount={favoriteCount} favorites={favorites} toggleFavorite={toggleFavorite} addToCart={addToCart} alterationRequest={demoAlterationRequest} designRequests={designRequests} products={catalogProducts}/>)}/>
      <Route path="/admin" element={<AdminAccessRoute><AdminModule products={catalogProducts} collections={collections} components={outfitComponents} requests={requestsForAdmin} customers={customers} orders={orders} onSaveProduct={saveProduct} onDeleteProduct={deleteProduct} onSaveCollection={saveCollection} onDeleteCollection={deleteCollection} onSaveComponent={saveComponent} onDeleteComponent={deleteComponent} onRespondToRequest={respondToDesignRequest} onLoadRequests={loadAdminRequests} onLoadComponents={loadAdminComponents}/></AdminAccessRoute>}/>
      <Route path="/design-request" element={protectedCustomerPage(<DesignRequestPage cartCount={cartCount} favoriteCount={favoriteCount} addToCart={addToCart} alterationRequest={demoAlterationRequest} draft={designDraft} requests={designRequests} onCreateRequest={createDesignRequest}/>)}/>
      <Route path="/design-request/review/:requestId" element={protectedCustomerPage(<DesignRequestReviewRoute requests={designRequests} demoRequest={demoAlterationRequest} cartCount={cartCount} favoriteCount={favoriteCount} addToCart={addToCart} alterationRequest={demoAlterationRequest} onAccept={acceptDesignSuggestion} onCancel={cancelDesignOrder} onSendAdditional={sendAdditionalDesignRequest}/>)}/>
      <Route path="/virtualfit" element={protectedCustomerPage(<Suspense fallback={<div className="p-8 text-center">Loading virtual fitting room...</div>}><FittingRoomRoute onSubmitRequest={openDesignRequest} components={outfitComponents}/></Suspense>)}/>
      <Route path="*" element={<Navigate to={customerToken?"/":"/login"} replace/>}/>
    </Routes>
    <OrderConfirmationDialog order={placedOrder} onClose={closeOrderConfirmation}/>
    {notice&&<div role="status" className="fixed bottom-5 right-5 z-50 rounded-full bg-[#38251d] px-5 py-3 text-xs font-medium text-white shadow-xl"><Check className="mr-2 inline" size={15}/>{notice}</div>}
  </></CustomerSessionContext.Provider>;
}

export default function App(){
  return <BrowserRouter><AppRoutes/></BrowserRouter>;
}


