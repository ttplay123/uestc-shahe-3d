import {
 createElement, Landmark, Search, X, Sun, Sunset, Moon, Share2, Info, Navigation2, Scan, Tags, Scissors, Banknote, Smartphone,
 House, Plus, Minus, Maximize, Minimize, MapPin, Route, Footprints, Compass, Map as MapIcon, ChevronLeft,
 ChevronRight, ChevronUp, Undo2, Github, Download, Copy, ImageDown, ArrowLeft, ExternalLink, LibraryBig,
 School, Building2, BedDouble, Utensils, Trees, Goal, DoorOpen, ChevronsUpDown, ArrowDownUp, Circle,
 Flag, Play, Pause, SkipBack, SkipForward, RotateCcw, MoveUp, CornerUpLeft, CornerUpRight, ArrowDownToLine,
 Milestone, Camera, Box, Target, GraduationCap, Trophy, Waves, Check, Move3d, StepForward, CircleDot,
 ShoppingBasket, ShoppingBag, Church, ArrowUpRight, Navigation, ArrowUpFromLine, Package, Volleyball, Coffee, CupSoda, Eye, PersonStanding, Bike, CircleStop, Gauge, Printer, Construction, Keyboard, Hand
} from 'lucide';
import {list,places,popular,topOf,data} from './places.js';
const icons={Landmark,Search,X,Sun,Sunset,Moon,Share2,Info,Navigation2,Scan,Tags,Scissors,Banknote,Smartphone,House,Plus,Minus,
 Maximize,Minimize,MapPin,Route,Footprints,Compass,Map:MapIcon,ChevronLeft,ChevronRight,ChevronUp,Undo2,
 Github,Download,Copy,ImageDown,ArrowLeft,ExternalLink,LibraryBig,School,Building2,BedDouble,Utensils,
 Trees,Goal,DoorOpen,ChevronsUpDown,ArrowDownUp,Circle,Flag,Play,Pause,SkipBack,SkipForward,RotateCcw,
 MoveUp,CornerUpLeft,CornerUpRight,ArrowDownToLine,Milestone,Camera,Box,Target,GraduationCap,Trophy,Waves,
 Check,Move3d,StepForward,CircleDot,ShoppingBasket,ShoppingBag,Church,ArrowUpRight,Navigation,ArrowUpFromLine,Package,Volleyball,Coffee,CupSoda,Eye,PersonStanding,Bike,CircleStop,Gauge,Printer,Construction,Keyboard,Hand};
export const $=s=>document.querySelector(s);
export const all=s=>[...document.querySelectorAll(s)];
export const escapeText=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
export const icon=(name,size=18)=>'<i data-icon="'+name+'" data-size="'+size+'"></i>';
export const iconButton=(id,title,name,classes='icon',size=19)=>'<button id="'+id+'" class="'+classes+'" title="'+escapeText(title)+'" aria-label="'+escapeText(title)+'">'+icon(name,size)+'</button>';
export function drawIcon(el,name,size=18){
 const svg=createElement(icons[name]||MapPin);
 svg.setAttribute('width',size);svg.setAttribute('height',size);svg.setAttribute('aria-hidden','true');
 svg.setAttribute('stroke-width','1.85');
 el.replaceChildren(svg)
}
export function mount(root=document){
 for(const el of root.querySelectorAll('[data-icon]:empty'))drawIcon(el,el.dataset.icon,Number(el.dataset.size)||18);
}
export function setIcon(btn,name,label){
 drawIcon(btn,name,19);btn.title=label;btn.ariaLabel=label
}
export const symbol=p=>p.id.startsWith('S05')?'Goal':({C01:'Construction',L12:'ShoppingBag',L20:'House',L21:'DoorOpen',L11:'DoorOpen',L10:'Printer',T02:'ArrowUpFromLine',A51:'Landmark',A58:'LibraryBig',A17:'ShoppingBasket',L01:'Package',L06:'Package',L02:'ShoppingBasket',L03:'Coffee',L07:'CupSoda',L08:'DoorOpen',L14:'DoorOpen',L04:'ShoppingBasket',L05:'GraduationCap',L16:'Banknote',L17:'Smartphone',L18:'ShoppingBasket',L19:'Scissors',S06:'Volleyball',S03:'Waves',S01:'Goal',T00:'ArrowDownToLine',T01:'ArrowDownToLine'}[p.id]||
 ({教学:'School',宿舍:'BedDouble',校门:'DoorOpen',生活:'Utensils',运动:'Trophy',景观:'Trees'}[p.kind]||'MapPin'));
let messageTimer;
export function toast(text,ms=2600){
 const el=$('#toast');
 clearTimeout(messageTimer);
 el.textContent=text;el.hidden=false;messageTimer=setTimeout(()=>el.hidden=true,ms)
}
export function download(href,name){
 const a=document.createElement('a');a.href=href;a.download=name;document.body.append(a);a.click();a.remove()
}
const ranked=[...new Set([...popular,...list.map(p=>p.id)])];
const boundsOverlap=(a,b,gap=5)=>a.right+gap>b.left&&a.left<b.right+gap&&a.bottom+gap>b.top&&a.top<b.bottom+gap;
export function makeLabels(choose){
 const labels=new Map(),root=$('#markers'),needle=$('#compass svg');
 const elements=all('#head,#searchWrap,#left,#tools,#mapSwitch,#quick,#presets,#modes,#walkBar,#tourBar,#credit');
 const yard=document.createElement('canvas').getContext('2d');
 for(const p of list){
   const b=document.createElement('button');
   b.className='marker';b.hidden=true;b.dataset.id=p.id;
   b.innerHTML=icon(symbol(p),14)+'<span>'+escapeText(p.name)+'</span>';
   const field=data.edits.pitches.find(s=>s.id===p.id);
   if(field){
     b.title=b.ariaLabel=p.name;
     b.dataset.number=field.westIndex
   }
   b.addEventListener('click',()=>choose(p.id));
   root.append(b);labels.set(p.id,{b,h:p.id==='T02'?7.46:p.id==='A14'?5.37:p.id==='L10'?5.04:p.id==='G03'?5.23:p.id==='G05'?2.74:p.id.startsWith('G')?4.14:p.b?topOf(p.b)+.65:p.id==='L05'?7.35:p.id.startsWith('L')?4.45:p.id==='S06'?4:2.5});
 }
 mount(root);
 let shown=new Set();
 return ({W,H,project,plan,reservedPins,zoom,selection,trip,active,showPins,angle,visible:clearView})=>{
   needle.style.transform='rotate('+angle+'rad)';
   const visible=new Set();
   if((showPins||trip)&&!['walk','journey'].includes(active)){
     const small=W<=720,route=!!trip,chosen=selection?.id;
     const obstacles=elements.map(el=>el.getBoundingClientRect()).filter(r=>r.width>0);
     if(plan)obstacles.push(...reservedPins);
     const cap=route?2:active?1:plan?(small?9:22):small?(zoom<.44?6:4):zoom<.6?11:zoom>2.7?3:7;
     const nearby=plan&&chosen==='C01'?['T00','A58']:[];
     const candidates=route?trip.via==='meal'?['A58','A15']:[trip.a,trip.b]:[...new Set([chosen,...nearby,...ranked].filter(Boolean))];
     yard.font='600 '+(small?11:12)+'px "Microsoft YaHei UI", "PingFang SC",system-ui,sans-serif';
     const adjustments=[];
     // Keep all four numbers together or fall back to the group label at distant zooms.
     if(!route&&!active&&chosen==='S05'){
       const badges=[];
       for(const {id,center} of data.edits.pitches){
         const [x,y,z]=project(center,.12).map((n,i)=>i<2?Math.round(n):n);
         const rect={left:x-14,right:x+14,top:y-14,bottom:y+14};
         if(!Number.isFinite(x+y)||z>1||z< -1||rect.left<5||rect.right>W-5||rect.top<5||rect.bottom>H-5||
           obstacles.some(r=>boundsOverlap(rect,r,6))||badges.some(a=>boundsOverlap(rect,a.rect,5))||!clearView(center,.12,id))break;
         badges.push({id,rect,b:labels.get(id).b,x,y,cls:'marker pitchPin'});
       }
       if(badges.length===data.edits.pitches.length){
         for(const badge of badges){
           obstacles.push(badge.rect);visible.add(badge.id);adjustments.push(badge)
         }
       }
     }
     for(const key of candidates){
       if(visible.size>=cap)break;
       const {b,h}=labels.get(key),p=places[key];
       const selected=key===chosen,from=route&&key===trip.a;
       if(selected&&key==='S05'&&adjustments.length)continue;
       if(!route&&key.startsWith('S05')&&!selected&&(key!=='S05'||chosen?.startsWith('S05')))continue;
       const point=route?(trip.via==='meal'?p.entry:from?trip.points[0]:trip.points.at(-1)):p.label;
       const [tx,ty,z]=project(point,route?(key==='T02'?6.15:.5):h);
       if(z>1||z< -1||!Number.isFinite(tx+ty)||tx<-1||ty<-1||tx>W+1||ty>H+1)continue;
       if(!plan&&!selected&&!route){
         if(small&&chosen==='L05'&&key==='A15')continue;
         if(chosen==='A51'&&key==='Y00'&&zoom>2.7)continue;
         if(active==='tour')continue;
         if(!popular.includes(key)&&zoom<1.2&&key!=='A27')continue;
         if(zoom>2.8&&z>.9978)continue;
         if(zoom>1.35&&z>.99942)continue;
         if(zoom<.7&&!popular.includes(key))continue;
       }
       const width=Math.ceil(yard.measureText(p.name).width)+(small?33:40);
       const ht=small?26:29,offset=small?13:16;
       let x=Math.round(tx),y=Math.round(ty)-offset;
       if(plan&&key==='T00'&&reservedPins.length){
          const first=reservedPins[0];
          if(x+width/2>first.left-6)y=Math.min(y,first.top-offset-7);
          if(chosen==='C01')x=Math.max(width/2+8,x-width*.32)
       }
       if(route||selected)x=Math.min(W-width/2-8,Math.max(width/2+8,x));
       const rect={left:x-width/2,right:x+width/2,top:y-ht,bottom:y+offset};
       if(rect.left<5||rect.right>W-5||rect.top<4||rect.bottom>H-1)continue;
       if(obstacles.some(r=>boundsOverlap(rect,r,6)))continue;
       if(!route&&!selected&&!clearView(point,h,key))continue;
       obstacles.push(rect);visible.add(key);
       adjustments.push({b,x,y,cls:'marker'+(route?from?' start':' end':selected?' selected':'')});
     }
     for(const {b,x,y,cls} of adjustments){
        b.style.left=x+'px';b.style.top=y+'px';if(b.className!==cls)b.className=cls;b.hidden=false
     }
   }
   for(const k of shown)if(!visible.has(k))labels.get(k).b.hidden=true;
   shown=visible
 }
}
