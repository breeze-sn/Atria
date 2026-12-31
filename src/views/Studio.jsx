import useFeedback from '../components/useFeedback.jsx';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bell, Cards, Check, CheckSquare, Code, Copy, CursorClick, Download, FloppyDisk, FolderOpen, Image, Moon, Palette, Plus, Rows, SidebarSimple, SquaresFour, Stack, Sun, Tag, Textbox, ToggleRight, Trash, UserCircle, X } from '@phosphor-icons/react';
import { buildReactExport } from '../data/studioExport.js';
import { useThemePreview } from '../context/ThemeContext.jsx';
import StudioProjects from '../components/StudioProjects.jsx';
import { DEFAULT_NAME, addProject, deleteProject, duplicateProject, loadWorkspace, makeProject, openProject, putProject, renameProject, uniqueName, updateWorkspace } from '../data/studioProjects.js';
import './studio.css';

const paletteSets = [
  { name: 'Neutral', colors: ['#242420','#55534F','#99958D','#D5D1C8','#EEECE7'] },
  { name: 'Ocean', colors: ['#102A43','#176B87','#2CA6A4','#B8E3DF','#F2F8F7'] },
  { name: 'Botanical', colors: ['#193B2D','#547A52','#9DB89A','#D6E5D2','#F5F4EA'] },
  { name: 'Golden hour', colors: ['#3B2525','#B6533C','#E99A70','#F2C66D','#FFF3DC'] },
  { name: 'Berry', colors: ['#3B1F3A','#783B68','#B85C83','#E8B7C8','#FAF0F3'] },
  { name: 'Electric', colors: ['#161625','#3857F5','#22C7D6','#D7F35B','#F7F8FC'] },
  { name: 'Lavender', colors: ['#29233D','#65558F','#9B8BC7','#D9D1EF','#F5F2FC'] },
  { name: 'Clay', colors: ['#49352D','#A85D43','#C98768','#E6CDB2','#F5EBDD'] },
];
const colorSuggestions = [
 { name: 'White', hex: '#FFFFFF' },
 { name: 'Black', hex: '#000000' },
 { name: 'Slate', hex: '#64748B' },
 { name: 'Gray', hex: '#6B7280' },
 { name: 'Zinc', hex: '#71717A' },
 { name: 'Red', hex: '#EF4444' },
 { name: 'Orange', hex: '#F97316' },
 { name: 'Amber', hex: '#F59E0B' },
 { name: 'Yellow', hex: '#EAB308' },
 { name: 'Lime', hex: '#84CC16' },
 { name: 'Green', hex: '#22C55E' },
 { name: 'Emerald', hex: '#10B981' },
 { name: 'Teal', hex: '#14B8A6' },
 { name: 'Cyan', hex: '#06B6D4' },
 { name: 'Sky', hex: '#0EA5E9' },
 { name: 'Blue', hex: '#3B82F6' },
 { name: 'Indigo', hex: '#6366F1' },
 { name: 'Violet', hex: '#8B5CF6' },
 { name: 'Purple', hex: '#A855F7' },
 { name: 'Fuchsia', hex: '#D946EF' },
 { name: 'Pink', hex: '#EC4899' },
 { name: 'Rose', hex: '#F43F5E' },
];
const types = ['Button','Text field','Checkbox','Switch','Badge','Alert','Card','Navbar','Sidebar','Avatar'];
const typeIcons = {
 Button: CursorClick,
 'Text field': Textbox,
 Checkbox: CheckSquare,
 Switch: ToggleRight,
 Badge: Tag,
 Alert: Bell,
 Card: Cards,
 Navbar: Rows,
 Sidebar: SidebarSimple,
 Avatar: UserCircle,
};
const initial = [];
const defaultTokens = [
 {name:'color.brand.primary',value:'#315FCE',kind:'color'},
 {name:'color.text.primary',value:'#242420',kind:'color'},
 {name:'color.surface.default',value:'#FFFFFF',kind:'color'},
 {name:'color.border.default',value:'#E3E1DB',kind:'color'},
 {name:'space.1',value:'4px',kind:'dimension'},
 {name:'space.2',value:'8px',kind:'dimension'},
 {name:'space.4',value:'16px',kind:'dimension'},
 {name:'space.6',value:'24px',kind:'dimension'},
 {name:'radius.sm',value:'4px',kind:'dimension'},
 {name:'radius.md',value:'8px',kind:'dimension'},
 {name:'radius.lg',value:'12px',kind:'dimension'},
 {name:'font.size.body',value:'14px',kind:'dimension'},
];
const blankProject = () => makeProject(DEFAULT_NAME, [], defaultTokens);
const makeItem = (type, n, pos) => ({id:'el-'+Date.now()+'-'+n,type,name:type+' '+(n+1),text:type==='Button'?'New button':type==='Badge'?'New status':type,bg:type==='Badge'?'#EDF4EA':'#FFFFFF',color:type==='Badge'?'#45633B':'#242420',border:'#E3E1DB',radius:type==='Badge'?999:8,padding:12,size:14,x:pos?.x??(36+(n%3)*180),y:pos?.y??(36+Math.floor(n/3)*120)});

function Preview({item,active,onSelect}) {
 const base={fontFamily:'Inter, Manrope, system-ui, sans-serif',fontSize:item.size,color:item.color,background:item.bg,border:'1px solid '+item.border,borderRadius:item.radius,padding:item.padding+'px 16px',boxShadow:active?'0 0 0 2px #315FCE,0 0 0 5px #315FCE22':'none',cursor:'pointer'};
 if(item.type==='Button') return <button onClick={onSelect} style={{...base,fontWeight:650}}>{item.text}</button>;
 if(item.type==='Text field') return <label onClick={onSelect} style={{display:'grid',gap:7,width:250,fontSize:11,color:'#777'}}><span>{item.name}</span><input readOnly placeholder={item.text} style={{...base,width:'100%',background:'#fff'}}/></label>;
 if(item.type==='Checkbox') return <label onClick={onSelect} style={{display:'flex',gap:9,alignItems:'center',fontSize:13,outline:active?'2px solid #315FCE':'none'}}><input type="checkbox" defaultChecked/>{item.text}</label>;
 if(item.type==='Switch') return <label onClick={onSelect} style={{display:'flex',gap:10,alignItems:'center',fontSize:13,outline:active?'2px solid #315FCE':'none'}}><input type="checkbox" role="switch" defaultChecked/>{item.text}</label>;
 if(item.type==='Badge') return <span onClick={onSelect} style={{...base,display:'inline-flex',borderRadius:999,fontWeight:650}}>{item.text}</span>;
 if(item.type==='Alert') return <div onClick={onSelect} role="status" style={{...base,width:290}}><strong>{item.name}</strong><p style={{margin:'5px 0 0',opacity:.7}}>{item.text}</p></div>;
 if(item.type==='Card') return <article onClick={onSelect} style={{...base,width:270,minHeight:125}}><strong>{item.text}</strong><p style={{fontSize:12,lineHeight:1.6,opacity:.7}}>A reusable surface for grouping content and actions.</p></article>;
 if(item.type==='Navbar') return <nav onClick={onSelect} style={{...base,width:410,display:'flex',gap:18,alignItems:'center'}}><strong>Brand</strong><span style={{marginLeft:'auto',fontSize:12}}>Product　Resources　About</span></nav>;
 if(item.type==='Sidebar') return <aside onClick={onSelect} style={{...base,width:185,display:'grid',gap:9}}><strong>{item.text}</strong>{['Overview','Projects','Components','Settings'].map(x=><span key={x} style={{fontSize:12,padding:6}}>{x}</span>)}</aside>;
 return <div onClick={onSelect} style={{...base,display:'inline-flex',gap:9,alignItems:'center'}}><span style={{width:28,height:28,borderRadius:99,background:'#D5D1C8',display:'grid',placeItems:'center'}}>SN</span>{item.text}</div>;
}

export default function Studio() {
 const { previewTheme } = useThemePreview();
 const [workspace,setWorkspace]=useState(()=>loadWorkspace({items:initial,tokens:defaultTokens}));
 const [opened]=useState(()=>workspace.projects.find(p=>p.id===workspace.activeId));
 const [items,setItems]=useState(opened.items);
 const [tokens,setTokens]=useState(opened.tokens);
 const [panel,setPanel]=useState('Add');
 const [selectedId,setSelectedId]=useState(opened.items[0]?.id||'');
 const [name,setName]=useState(opened.name);
 const [projectsOpen,setProjectsOpen]=useState(false);
 const [storageError,setStorageError]=useState('');
 const [format,setFormat]=useState('React');
 const [exportOpen,setExportOpen]=useState(false);
 const feedback=useFeedback();
 const saved=feedback.key==='save';
 const copied=feedback.key==='copy';
 const [mobileView,setMobileView]=useState('canvas');
 const inspectorToggle=useRef(null);
 const exportDialog=useRef(null);
 const canvasItemsRef=useRef(null);
 const [draggingId,setDraggingId]=useState('');
 const [activeColorField,setActiveColorField]=useState('');
 const [colorHighlight,setColorHighlight]=useState(0);
 const [canvasMode,setCanvasMode]=useState('dark');
 const [canvasBg,setCanvasBg]=useState('');
 const [canvasBgImage,setCanvasBgImage]=useState('');
 const pickerTrigger=useRef(null);
 const closePicker=()=>{setBgPickerOpen(false);pickerTrigger.current?.focus()};
 const [bgPickerOpen,setBgPickerOpen]=useState(false);
 const bgImageInputRef=useRef(null);
 useEffect(()=>{
  if(!exportOpen)return;
  const previous=document.activeElement;
  const dialog=exportDialog.current;
  const buttons=()=>[...dialog.querySelectorAll('button')];
  buttons()[0]?.focus();
  const onKeyDown=event=>{
   if(event.key==='Escape'){event.preventDefault();feedback.notify(null);setExportOpen(false);}
   if(event.key!=='Tab')return;
   const controls=buttons(),first=controls[0],last=controls.at(-1);
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
  };
  dialog.addEventListener('keydown',onKeyDown);
  return ()=>{dialog.removeEventListener('keydown',onKeyDown);previous?.focus();};
 },[exportOpen]);
 const selected=items.find(x=>x.id===selectedId)||items[0];
 const patch=values=>setItems(old=>old.map(x=>x.id===selectedId?{...x,...values}:x));
 const add=(type,pos)=>{const x=makeItem(type,items.length,pos);setItems(old=>[...old,x]);setSelectedId(x.id);setPanel('Layers');setMobileView('canvas');};
 const remove=id=>{const next=items.filter(x=>x.id!==id);setItems(next);if(selectedId===id)setSelectedId(next[0]?.id||'');};
 useEffect(()=>{
  const onKeyDown=e=>{
   if(e.key!=='Delete'&&e.key!=='Backspace')return;
   const tag=document.activeElement?.tagName;
   if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||document.activeElement?.isContentEditable)return;
   if(exportOpen||projectsOpen||!selectedId)return;
   e.preventDefault();
   remove(selectedId);
  };
  window.addEventListener('keydown',onKeyDown);
  return ()=>window.removeEventListener('keydown',onKeyDown);
 },[selectedId,items,exportOpen,projectsOpen]);
 // Writes a change to storage and returns the new project list, or null if the browser refused.
 const commit=change=>{try{const next=updateWorkspace(workspace,change);setWorkspace(next);setStorageError('');return next;}catch{setStorageError('Could not save. Browser storage may be full or blocked.');return null;}};
 const withOpenProject=current=>putProject(current,{id:workspace.activeId,name:name.trim()||DEFAULT_NAME,items,tokens});
 const show=next=>{const project=next.projects.find(p=>p.id===next.activeId);setItems(project.items);setTokens(project.tokens);setName(project.name);setSelectedId(project.items[0]?.id||'');};
 const save=()=>{feedback.notify(commit(withOpenProject)?'Saved in this browser':null,'save')};
 const switchTo=change=>{const next=commit(current=>change(withOpenProject(current)));if(!next)return;show(next);setProjectsOpen(false);setMobileView('canvas');};
 const createProject=()=>switchTo(current=>{const project={...blankProject(),name:uniqueName(current.projects,DEFAULT_NAME)};return openProject(addProject(current,project),project.id);});
 const rename=(id,value)=>{const next=commit(current=>renameProject(id===workspace.activeId?withOpenProject(current):current,id,value));if(next&&id===workspace.activeId)setName(next.projects.find(p=>p.id===id).name);};
 const duplicate=id=>{commit(current=>duplicateProject(id===workspace.activeId?withOpenProject(current):current,id));};
 const destroy=id=>{const next=commit(current=>deleteProject({...current,activeId:workspace.activeId},id,blankProject));if(next&&id===workspace.activeId)show(next);};
 const apply=p=>{if(selected)patch({bg:p.colors[4],color:p.colors[0],border:p.colors[2]});setTokens(old=>old.map(t=>t.name==='color.brand.primary'?{...t,value:p.colors[1]}:t));};
 const output=useMemo(()=>{
  if(format==='Tokens')return JSON.stringify({name,tokens},null,2);
  if(format==='CSS')return ':root {\n'+tokens.map(t=>'  --'+t.name.replaceAll('.','-')+': '+t.value+';').join('\n')+'\n}';
  if(format==='HTML')return items.map(x=>'<div class="atria-'+x.type.toLowerCase().replaceAll(' ','-')+'">'+x.text+'</div>').join('\n');
  return buildReactExport(items);
 },[format,name,tokens,items]);
 const copy=()=>feedback.copy(output,'copy');
 const download=()=>{const ext=format==='Tokens'?'json':format==='React'?'jsx':format==='HTML'?'html':'css';feedback.download('atria-design-system.'+ext,output,'text/plain');};
 const onDrop=e=>{
  e.preventDefault();
  const type=e.dataTransfer.getData('atria-component');
  if(!type)return;
  const rect=canvasItemsRef.current?.getBoundingClientRect();
  if(rect){
   const x=Math.max(12,Math.min(Math.round(e.clientX-rect.left-40),Math.max(12,rect.width-120)));
   const y=Math.max(12,Math.min(Math.round(e.clientY-rect.top-20),Math.max(12,rect.height-60)));
   add(type,{x,y});
  }else{
   add(type);
  }
 };
 const startDrag=(e,item,index)=>{
  if(e.button!==0)return;
  setSelectedId(item.id);
  const origX=item.x??(36+(index%3)*180);
  const origY=item.y??(36+Math.floor(index/3)*120);
  const startX=e.clientX;
  const startY=e.clientY;
  setDraggingId(item.id);
  const onMove=ev=>{
   const dx=ev.clientX-startX;
   const dy=ev.clientY-startY;
   const rect=canvasItemsRef.current?.getBoundingClientRect();
   const maxX=rect?Math.max(0,rect.width-80):700;
   const maxY=rect?Math.max(0,rect.height-40):500;
   const nx=Math.max(0,Math.min(Math.round(origX+dx),maxX));
   const ny=Math.max(0,Math.min(Math.round(origY+dy),maxY));
   setItems(old=>old.map(x=>x.id===item.id?{...x,x:nx,y:ny}:x));
  };
  const onUp=()=>{
   setDraggingId('');
   window.removeEventListener('pointermove',onMove);
   window.removeEventListener('pointerup',onUp);
  };
  window.addEventListener('pointermove',onMove);
  window.addEventListener('pointerup',onUp);
 };
 const panels=[['Add',<Plus size={15}/>],['Layers',<SquaresFour size={15}/>],['Tokens',<Stack size={15}/>],['Palettes',<Palette size={15}/>]];
 return <div className="atria-builder" data-theme={previewTheme}>
  <h1 className="sr-only">Studio builder</h1>
  <header className="builder-topbar">
   <div className="builder-brand-wrap"><Link to="/" className="builder-back" aria-label="Atria"><ArrowLeft size={15}/> Atria</Link><span className="builder-divider"/><strong className="builder-wordmark">atria<span>.</span></strong><small>/ STUDIO</small></div>
   <input className="builder-name" aria-label="Design system name" value={name} onChange={e=>setName(e.target.value)}/>
   <div className="builder-actions">
     <Link to="/explore" className="builder-explore">Explore library</Link>
     <button onClick={()=>setProjectsOpen(true)} aria-haspopup="dialog"><FolderOpen size={14}/> Projects</button>
     <button onClick={save}>{saved?<Check size={14}/>:<FloppyDisk size={14}/>} {saved?'Saved':'Save'}</button>
     <button className="dark" onClick={()=>{feedback.notify(null);setExportOpen(true)}}><Code size={14}/> Export</button>
   </div>
  </header>
  <nav className="builder-mobile-nav" aria-label="Studio panels">
   <button type="button" aria-pressed={mobileView==='library'} aria-controls="builder-library" onClick={()=>setMobileView('library')}>Library</button>
   <button type="button" aria-pressed={mobileView==='canvas'} aria-controls="builder-canvas" onClick={()=>setMobileView('canvas')}>Canvas</button>
   <button type="button" ref={inspectorToggle} aria-pressed={mobileView==='inspector'} aria-controls="builder-inspector" onClick={()=>setMobileView('inspector')}>Inspector</button>
  </nav>
  <div className="builder-grid" data-mobile-view={mobileView}>
   <aside className="builder-left" id="builder-library" aria-label="Component library tools">
    <nav className="builder-tabs" aria-label="Library tools">{panels.map(([id,icon])=><button key={id} aria-pressed={panel===id} className={panel===id?'active':''} onClick={()=>setPanel(id)}>{icon}<span>{id}</span></button>)}</nav>
    <div className="builder-left-content">
     {panel==='Add'&&<><div className="builder-label">COMPONENT LIBRARY <small>{types.length} COMPONENTS</small></div><div className="builder-add-grid">{types.map(type=>{const Icon=typeIcons[type]||SquaresFour;return <button className="builder-add-item" key={type} draggable onDragStart={e=>e.dataTransfer.setData('atria-component',type)} onClick={()=>add(type)}><span className="builder-add-icon"><Icon size={18} weight="duotone"/></span><b>{type}</b><Plus size={12} className="builder-add-plus"/></button>;})}</div></>}
     {panel==='Layers'&&<><div className="builder-label">LAYERS <small>{items.length} ITEMS</small></div>{items.map((x,i)=><div className={'builder-layer '+(selectedId===x.id?'selected':'')} key={x.id}><button onClick={()=>setSelectedId(x.id)}><small>{String(i+1).padStart(2,'0')}</small><span><b>{x.name}</b><em>{x.type}</em></span></button><button className="icon-only" aria-label={'Delete '+x.name} onClick={()=>remove(x.id)}><Trash size={13}/></button></div>)}<button className="builder-add-inline" onClick={()=>setPanel('Add')}><Plus size={13}/> Add component</button></>}
     {panel==='Tokens'&&<><div className="builder-label">DESIGN TOKENS <button onClick={()=>setTokens(old=>[...old,{name:'color.new.token',value:'#8A78C5',kind:'color'}])}><Plus size={13}/> Add</button></div>{tokens.map((t,i)=><div className="builder-token" key={t.name+i}><span><b>{t.name}</b><small>{t.kind}</small></span>{t.kind==='color'?<input type="color" aria-label={t.name} value={t.value} onChange={e=>setTokens(old=>old.map((v,j)=>j===i?{...v,value:e.target.value}:v))}/>:<input value={t.value} aria-label={t.name} onChange={e=>setTokens(old=>old.map((v,j)=>j===i?{...v,value:e.target.value}:v))}/>}</div>)}</>}
     {panel==='Palettes'&&<><div className="builder-label">COLOR PALETTES <small>{paletteSets.length} SETS</small></div>{paletteSets.map(p=><button className="builder-palette" key={p.name} onClick={()=>apply(p)}><span>{p.colors.map(c=><i key={c} style={{background:c}}/>)}</span><b>{p.name}</b><small>Apply to selection</small></button>)}</>}
    </div>
   </aside>
   <main className="builder-main" id="builder-canvas" aria-label="Canvas" data-canvas-mode={canvasMode}>
    <div className="builder-canvas-head"><span>CANVAS <b>{items.length} {items.length===1?'COMPONENT':'COMPONENTS'}</b></span><div className="builder-canvas-controls">{items.length>0&&<button type="button" className="builder-mode-toggle" onClick={()=>{setItems([]);setSelectedId('');}} title="Clear all components"><Trash size={13}/><span>Clear</span></button>}<small>LIVE PREVIEW · 100%</small></div></div>
    <div className="builder-canvas-scroll" onDragOver={e=>e.preventDefault()} onDrop={onDrop}>
     <div className="builder-canvas-floating">
      <input ref={bgImageInputRef} type="file" accept="image/*" hidden onChange={e=>{const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=ev=>setCanvasBgImage(String(ev.target?.result||''));reader.readAsDataURL(file);e.target.value='';}}/>
      <div className="builder-canvas-bg-wrap" onKeyDown={e=>{if(bgPickerOpen&&e.key==="Escape"){e.stopPropagation();closePicker()}}}>
       <button type="button" className="builder-canvas-color-pick" ref={pickerTrigger} aria-expanded={bgPickerOpen} aria-haspopup="dialog" onClick={()=>setBgPickerOpen(o=>!o)} title="Screen background color" aria-label="Screen background color"><i style={{background:canvasBg||(canvasMode==='dark'?'#1f1f24':'#ffffff')}}/></button>
       {bgPickerOpen&&<div className="builder-canvas-popover" role="dialog" aria-label="Screen background">
        <div className="builder-canvas-swatches">{['#1f1f24','#ffffff','#0f172a','#1e293b','#312e81','#064e3b','#4c0519','#f4f4f5'].map(c=><button type="button" key={c} aria-pressed={(canvasBg||(canvasMode==='dark'?'#1f1f24':'#ffffff'))===c} className={(canvasBg===c)?'active':''} style={{background:c}} onClick={()=>{setCanvasBg(c);closePicker();}} aria-label={'Set background '+c}/>)}</div>
        <input aria-label="Canvas background colour" value={canvasBg||(canvasMode==='dark'?'#1f1f24':'#ffffff')} placeholder="#hex or color" onChange={e=>setCanvasBg(e.target.value)}/>
       </div>}
      </div>
      <button type="button" className="builder-canvas-mode-btn" onClick={()=>bgImageInputRef.current?.click()} title="Upload screen background image"><Image size={14}/><span>Bg image</span></button>
      {canvasBgImage&&<button type="button" className="builder-canvas-mode-btn" onClick={()=>setCanvasBgImage('')} title="Remove background image" aria-label="Remove background image"><X size={13}/></button>}
      <button type="button" className="builder-canvas-mode-btn" onClick={()=>{setCanvasBg('');setCanvasMode(m=>m==='dark'?'light':'dark');}} aria-label={'Switch screen to '+(canvasMode==='dark'?'light':'dark')+' mode'}>{canvasMode==='dark'?<Sun size={14}/>:<Moon size={14}/>}<span>{canvasMode==='dark'?'Light':'Dark'}</span></button>
     </div>
     <div className="builder-artboard" style={{...(canvasBg?{backgroundColor:canvasBg}:{}),...(canvasBgImage?{backgroundImage:`url(${canvasBgImage})`,backgroundSize:'cover',backgroundPosition:'center'}:{})}}>
     {items.length?<div className="builder-canvas-items" ref={canvasItemsRef}>{items.map((x,i)=>{
      const left=x.x??(36+(i%3)*180);
      const top=x.y??(36+Math.floor(i/3)*120);
      return <div className={'builder-canvas-item'+(draggingId===x.id?' dragging':'')} key={x.id} style={{left,top}} onPointerDown={e=>startDrag(e,x,i)}><Preview item={x} active={selectedId===x.id} onSelect={()=>setSelectedId(x.id)}/></div>;
     })}</div>:<div className="builder-empty-canvas" ref={canvasItemsRef}><SquaresFour size={28}/><b>Your canvas is empty</b><span>Choose a component or drag one here.</span></div>}
    </div></div>
    <div className="builder-main-foot"><span>LOCAL WORKSPACE</span><span role="status">{storageError||'Save to keep your work in this browser'}</span></div>
   </main>
   <aside className="builder-right" id="builder-inspector" aria-label="Inspector"><div className="builder-inspector-head"><span>INSPECTOR</span><b>{selected?.name||'No selection'}</b><button className="builder-inspector-dismiss" type="button" aria-label="Return to canvas" onClick={()=>{setMobileView('canvas');inspectorToggle.current?.focus();}}>Close <X size={14}/></button></div>
    {selected?<div className="builder-inspector-content">
     <section><h3>CONTENT</h3><label>Layer name<input value={selected.name} onChange={e=>patch({name:e.target.value})}/></label><label>Text / label<input value={selected.text} onChange={e=>patch({text:e.target.value})}/></label></section>
     <section><h3>APPEARANCE</h3>{[['Background','bg'],['Text','color'],['Border','border']].map(([label,key])=>{
      const val=selected[key]||'';
      const q=val.trim().toLowerCase();
      const matches=activeColorField===key?colorSuggestions.filter(c=>!q||c.name.toLowerCase().includes(q)||c.hex.toLowerCase().includes(q)).slice(0,6):[];
      const idx=Math.min(colorHighlight,Math.max(0,matches.length-1));
      return <div className="builder-color-field" key={key}><label>{label}<span><input type="color" value={/^#[0-9a-f]{6}$/i.test(val)?val:'#000000'} onChange={e=>patch({[key]:e.target.value})}/><input value={val} role="combobox" aria-label={label+' color name or hex'} aria-expanded={matches.length>0} aria-autocomplete="list" aria-controls={matches.length?'colors-'+key:undefined} aria-activedescendant={matches.length?'color-'+key+'-'+idx:undefined} placeholder="Color name or #hex" onFocus={()=>{setActiveColorField(key);setColorHighlight(0);}} onBlur={()=>setTimeout(()=>setActiveColorField(f=>f===key?'':f),150)} onChange={e=>{patch({[key]:e.target.value});setColorHighlight(0);}} onKeyDown={e=>{if(!matches.length)return;if(e.key==='ArrowDown'){e.preventDefault();setColorHighlight(i=>(i+1)%matches.length);}else if(e.key==='ArrowUp'){e.preventDefault();setColorHighlight(i=>(i-1+matches.length)%matches.length);}else if(e.key==='Enter'){e.preventDefault();patch({[key]:matches[idx].hex});setActiveColorField('');}else if(e.key==='Escape'){setActiveColorField('');}}}/></span></label>{matches.length>0&&<div className="builder-color-suggestions" id={'colors-'+key} role="listbox" aria-label={label+' color suggestions'}>{matches.map((c,i)=><button type="button" role="option" tabIndex={-1} id={'color-'+key+'-'+i} aria-selected={i===idx} className={i===idx?'active':''} key={c.name} onMouseEnter={()=>setColorHighlight(i)} onMouseDown={e=>e.preventDefault()} onClick={()=>{patch({[key]:c.hex});setActiveColorField('');}}><i style={{background:c.hex}}/><b>{c.name}</b><span>{c.hex}</span></button>)}</div>}</div>;
     })}
      {[['Radius','radius',0,40],['Padding','padding',4,32],['Font size','size',10,24]].map(([label,key,min,max])=><label className="builder-range" key={key}>{label}<b>{selected[key]}px</b><input type="range" min={min} max={max} value={selected[key]} onChange={e=>patch({[key]:Number(e.target.value)})}/></label>)}
     </section><button className="builder-remove" onClick={()=>remove(selected.id)}><Trash size={14}/> Remove component</button>
    </div>:<p className="builder-no-selection">Select an element on the canvas or add a component.</p>}
   </aside>
  </div>
  {projectsOpen&&<StudioProjects workspace={workspace} error={storageError} onCreate={createProject} onOpen={id=>switchTo(current=>openProject(current,id))} onRename={rename} onDuplicate={duplicate} onDelete={destroy} onClose={()=>setProjectsOpen(false)}/>}
  {!exportOpen&&feedback.status}
  {exportOpen&&<div className="builder-modal-bg" onClick={()=>{feedback.notify(null);setExportOpen(false)}}><section className="builder-modal" role="dialog" aria-modal="true" aria-labelledby="builder-export-title" ref={exportDialog} onClick={e=>e.stopPropagation()}><header><div><small>DEVELOPER HANDOFF</small><h2 id="builder-export-title">Export your system</h2></div><button onClick={()=>{feedback.notify(null);setExportOpen(false)}} aria-label="Close export"><X size={17}/></button></header><nav>{['React','CSS','HTML','Tokens'].map(x=><button aria-pressed={format===x} className={format===x?'active':''} key={x} onClick={()=>{feedback.notify(null);setFormat(x)}}>{x}</button>)}</nav>{feedback.status}<pre>{output}</pre><footer><button onClick={copy}>{copied?<Check size={14}/>:<Copy size={14}/>} {copied?'Copied':'Copy code'}</button><button onClick={download}><Download size={14}/> Download</button></footer></section></div>}
 </div>;
}
