import LibrarySearch, { matchesSearch } from '../components/LibrarySearch.jsx';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import { useOutletContext } from 'react-router-dom';
import {Copy,Check,ArrowUpRight,X,CaretDown} from '@phosphor-icons/react';
import { useThemePreview } from '../context/ThemeContext.jsx';

const library=[
{id:'button',name:'Button',category:'Actions',description:'A reusable action for forms, dialogs and page flows.',variants:['Primary','Secondary','Ghost'],code:'export function Button({ children, variant = "primary", disabled = false, ...props }) {\n  return <button className={"button button--" + variant} disabled={disabled} {...props}>{children}</button>;\n}',css:'.button { display:inline-flex; align-items:center; justify-content:center; padding:10px 16px; border:1px solid #242420; border-radius:6px; font:600 14px/1.2 system-ui,sans-serif; cursor:pointer; }\n.button--primary { background:#242420; color:#fff; }\n.button--secondary { background:#fff; color:#242420; }\n.button--ghost { background:transparent; border-color:transparent; color:#242420; }\n.button:disabled { opacity:.45; cursor:not-allowed; }'},
{id:'input',name:'Text field',category:'Forms',description:'A labelled input with focus and error states.',variants:['Default','Error','Disabled'],code:'export function TextField({ label, hint, error, ...props }) {\n  return <label className="field">\n    <span className="field__label">{label}</span>\n    <input className={error ? "field__input field__input--error" : "field__input"} aria-invalid={Boolean(error)} {...props} />\n    {(error || hint) && <small>{error || hint}</small>}\n  </label>;\n}',css:'.field { display:grid; gap:7px; font:14px/1.4 system-ui,sans-serif; }\n.field__label { color:#242420; font-weight:600; }\n.field__input { width:100%; padding:11px 12px; border:1px solid #d8d6cf; border-radius:6px; font:inherit; }\n.field__input:focus { outline:2px solid #aaa79f; outline-offset:2px; }\n.field__input--error { border-color:#b54747; }'},
{id:'badge',name:'Status badge',category:'Feedback',description:'A compact label for status, state or category.',variants:['Neutral','Success','Warning'],code:'export function Badge({ children, tone = "neutral" }) {\n  return <span className={"badge badge--" + tone}><span className="badge__dot" />{children}</span>;\n}',css:'.badge { display:inline-flex; align-items:center; gap:7px; padding:5px 9px; border:1px solid #deddd8; border-radius:999px; background:#f4f3ef; color:#55534f; font:600 12px/1.2 system-ui,sans-serif; }\n.badge__dot { width:6px; height:6px; border-radius:50%; background:currentColor; }\n.badge--success { background:#edf4ea; border-color:#cbdcc4; color:#45633b; }\n.badge--warning { background:#fbf3e3; border-color:#ead7ad; color:#876321; }'},
{id:'card',name:'Content card',category:'Layout',description:'A flexible container for grouped content and actions.',variants:['Default','Interactive'],code:'export function Card({ title, description, children, ...props }) {\n  return <article className="card" {...props}>\n    {title && <h3 className="card__title">{title}</h3>}\n    {description && <p className="card__description">{description}</p>}\n    <div>{children}</div>\n  </article>;\n}',css:'.card { padding:20px; border:1px solid #deddd8; border-radius:10px; background:#fff; }\n.card__title { margin:0 0 6px; font:600 18px/1.3 system-ui,sans-serif; }\n.card__description { margin:0 0 16px; color:#777; font:14px/1.6 system-ui,sans-serif; }'},
{id:'avatar',name:'Avatar',category:'Identity',description:'An initials avatar with an accessible label.',variants:['Small','Medium','Large'],code:'export function Avatar({ name, size = "md" }) {\n  const initials = name.trim().split(/\\s+/).slice(0,2).map(part => part[0]).join("").toUpperCase();\n  return <span className={"avatar avatar--" + size} role="img" aria-label={name}>{initials}</span>;\n}',css:'.avatar { display:inline-grid; place-items:center; border-radius:50%; background:#e9e7e1; color:#45443f; font:600 12px/1 system-ui,sans-serif; }\n.avatar--sm { width:28px; height:28px; font-size:10px; }\n.avatar--md { width:40px; height:40px; }\n.avatar--lg { width:56px; height:56px; font-size:16px; }'},
{id:'navigation',name:'Navigation bar',category:'Navigation',description:'A responsive horizontal navigation pattern with an active link.',variants:['Default','Compact'],code:'export function Navigation({ items, active }) {\n  return <nav aria-label="Main navigation" className="navigation">\n    {items.map(item => <a key={item.href} href={item.href} aria-current={item.label === active ? "page" : undefined}>{item.label}</a>)}\n  </nav>;\n}',css:'.navigation { display:flex; flex-wrap:wrap; gap:6px; padding:6px; border:1px solid #deddd8; border-radius:8px; background:#fff; }\n.navigation a { padding:9px 12px; border-radius:5px; color:#55534f; text-decoration:none; font:600 13px system-ui,sans-serif; }\n.navigation a[aria-current="page"] { background:#242420; color:#fff; }'},
{id:'modal',name:'Modal dialog',category:'Overlays',description:'An accessible dialog for focused tasks and confirmations.',variants:['Closed','Open'],code:'import { useState } from "react";\nexport function Dialog() {\n  const [open, setOpen] = useState(false);\n  return <>\n    <button onClick={() => setOpen(true)}>Open dialog</button>\n    {open && <div role="presentation" className="dialog-backdrop" onMouseDown={() => setOpen(false)}>\n      <section role="dialog" aria-modal="true" aria-labelledby="dialog-title" onMouseDown={event => event.stopPropagation()} className="dialog">\n        <h2 id="dialog-title">Confirm action</h2><p>This action can be undone later.</p>\n        <button onClick={() => setOpen(false)}>Close</button>\n      </section>\n    </div>}\n  </>;\n}',css:'.dialog-backdrop { position:fixed; inset:0; z-index:1000; display:grid; place-items:center; padding:20px; background:#17171780; }\n.dialog { width:min(100%,420px); padding:24px; border:1px solid #deddd8; border-radius:12px; background:#fff; box-shadow:0 20px 60px #0002; }\n.dialog h2 { margin:0 0 8px; font:600 20px system-ui,sans-serif; }\n.dialog p { color:#777; font:14px/1.6 system-ui,sans-serif; }'},
{id:'dropdown',name:'Dropdown select',category:'Forms',description:'A native select control with a clear label and options.',variants:['Default','Disabled'],code:'export function SelectField({ label, options, ...props }) {\n  return <label className="select-field"><span>{label}</span>\n    <select {...props}>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select>\n  </label>;\n}',css:'.select-field { display:grid; gap:7px; color:#242420; font:600 13px system-ui,sans-serif; }\n.select-field select { width:100%; padding:11px 36px 11px 12px; border:1px solid #d8d6cf; border-radius:6px; background:#fff; color:inherit; font:400 14px system-ui,sans-serif; }\n.select-field select:focus { outline:2px solid #aaa79f; outline-offset:2px; }'},
{id:'tabs',name:'Tabs',category:'Navigation',description:'Switch between related views without leaving the page.',variants:['Overview','Activity','Settings'],code:'export function Tabs({ tabs, active, onChange }) {\n  return <div role="tablist" className="tabs">\n    {tabs.map(tab => <button key={tab} role="tab" aria-selected={active === tab} onClick={() => onChange(tab)}>{tab}</button>)}\n  </div>;\n}',css:'.tabs { display:flex; gap:4px; border-bottom:1px solid #deddd8; }\n.tabs button { padding:10px 13px; border:0; border-bottom:2px solid transparent; background:transparent; color:#777; font:600 13px system-ui,sans-serif; cursor:pointer; }\n.tabs button[aria-selected="true"] { border-bottom-color:#242420; color:#242420; }'},
{id:'checkbox',name:'Checkbox',category:'Forms',description:'A labelled checkbox for multi-select settings and forms.',variants:['Unchecked','Checked','Disabled'],code:'export function Checkbox({ label, ...props }) {\n  return <label className="checkbox"><input type="checkbox" {...props} /><span>{label}</span></label>;\n}',css:'.checkbox { display:inline-flex; align-items:center; gap:9px; color:#242420; font:14px/1.4 system-ui,sans-serif; cursor:pointer; }\n.checkbox input { width:16px; height:16px; accent-color:#242420; }\n.checkbox input:focus-visible { outline:2px solid #aaa79f; outline-offset:3px; }'}
];

const getBtn=(dark)=>({display:'inline-flex',alignItems:'center',gap:6,padding:'8px 10px',borderWidth:1,borderStyle:'solid',borderColor:dark?'#38383e':'var(--line)',background:dark?'#27272a':'#fff',color:dark?'#f4f3ef':'var(--ink)',fontSize:10,cursor:'pointer'});

function CopyButton({value,label,isDark}){const [copied,setCopied]=useState(false);return <button style={getBtn(isDark)} onClick={async()=>{try{await navigator.clipboard.writeText(value);setCopied(true);setTimeout(()=>setCopied(false),1300)}catch{}}}>{copied?<Check size={13}/>:<Copy size={13}/>} {copied?'Copied':label||'Copy code'}</button>}

export default function Components(){
 const [active,setActive]=useState('button');const [variant,setVariant]=useState('Primary');const [tab,setTab]=useState('React');const [buttonText,setButtonText]=useState('Get started');const [inputValue,setInputValue]=useState('hello@example.com');const [dialogOpen,setDialogOpen]=useState(false);const [selectedTab,setSelectedTab]=useState('Overview');const [selectedOption,setSelectedOption]=useState('Design');const [selected,setSelected]=useState([]);const [query,setQuery]=useState('');const [category,setCategory]=useState('');
 let outlet=null;try{outlet=useOutletContext()}catch{outlet=null}
 const themeContext=useThemePreview();const previewTheme=outlet?.previewTheme??themeContext?.previewTheme??'light';
 const isDark = previewTheme === 'dark';
 const dialogRef=useRef(null);const dialogTrigger=useRef(null);
 const tabNames=['Overview','Activity','Settings'];

 useEffect(()=>{if(!dialogOpen)return;const trigger=dialogTrigger.current;dialogRef.current?.querySelector('button')?.focus();return()=>trigger?.focus()},[dialogOpen]);
 const onDialogKeyDown=e=>{if(e.key==='Escape'){e.stopPropagation();setDialogOpen(false);return}if(e.key!=='Tab')return;const f=[...dialogRef.current.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x=>!x.disabled);if(!f.length)return;const first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}};
 const onTabKeyDown=(e,i)=>{const move={ArrowRight:(i+1)%tabNames.length,ArrowLeft:(i-1+tabNames.length)%tabNames.length,Home:0,End:tabNames.length-1}[e.key];if(move===undefined)return;e.preventDefault();setSelectedTab(tabNames[move]);document.getElementById('atria-tab-'+tabNames[move])?.focus()};
 const categories=useMemo(()=>[...new Set(library.map(x=>x.category))],[]);
 const filtered=library.filter(c=>(!category||category===c.category)&&matchesSearch(query,c.name,c.category,c.description,c.variants));
 const opener=useRef(null);
 function inspect(component,trigger){
   setActive(component.id);
   setVariant(component.variants[0]);
   setSelectedTab('Overview');
   setDialogOpen(false);
   if(trigger){
     opener.current=trigger;
     document.getElementById('component-inspector')?.focus();
   }
 }
 const item=filtered.find(x=>x.id===active)||filtered[0]||library[0];
 useEffect(()=>{if(item.id!==active)inspect(item)},[item,active]);

 const previewButton={
   padding:'10px 16px',
   border:'1px solid '+(isDark?(variant==='Ghost'?'transparent':variant==='Secondary'?'#3f3f46':'#f4f3ef'):(variant==='Ghost'?'transparent':'#242420')),
   borderRadius:6,
   fontSize:12,
   fontWeight:600,
   cursor:'pointer',
   background:isDark?(variant==='Primary'?'#f4f3ef':variant==='Secondary'?'#27272a':'transparent'):(variant==='Primary'?'#242420':variant==='Secondary'?'#fff':'transparent'),
   color:isDark?(variant==='Primary'?'#171717':'#f4f3ef'):(variant==='Primary'?'#fff':'#242420'),
   outlineOffset:2,
   transition:'background 0.15s ease, color 0.15s ease, border-color 0.15s ease'
 };

 const badgeStyle=isDark?{
   Success:{bg:'#052e16',border:'#166534',color:'#4ade80'},
   Warning:{bg:'#382305',border:'#854d0e',color:'#facc15'},
   Neutral:{bg:'#27272a',border:'#3f3f46',color:'#d4d4d8'}
 }:{
   Success:{bg:'#edf4ea',border:'#cbdcc4',color:'#45633b'},
   Warning:{bg:'#fbf3e3',border:'#ead7ad',color:'#876321'},
   Neutral:{bg:'#f4f3ef',border:'#deddd8',color:'#55534f'}
 };
 const bTheme=badgeStyle[variant]||badgeStyle.Neutral;

 return <div className="studio-page">
  <h1 className="sr-only">Components</h1>
  <div className="section-index">[ STUDIO / COMPONENT LIBRARY ]</div>
  <div className="studio-page-heading"><div><span className="studio-status">OPEN COMPONENTS / COPY INTO YOUR PRODUCT</span><h2>Components</h2></div><span className="studio-page-count">{library.length.toString().padStart(2,'0')} COMPONENTS</span></div>
  <section style={{marginTop:22}}>
   <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap',marginBottom:12}}>
    <div><span className="studio-kicker" style={{color:isDark?'#71717a':'#999'}}>BROWSE THE LIBRARY</span><p style={{fontSize:11,color:isDark?'#a1a1aa':'#777',margin:'5px 0 0'}}>Select several components to copy their CSS together, or open one to inspect its implementation.</p></div>
    <button onClick={()=>navigator.clipboard.writeText(library.filter(x=>selected.includes(x.id)).map(x=>'/* '+x.name+' */\n'+x.css).join('\n\n'))} disabled={!selected.length} style={{...getBtn(isDark),background:selected.length?(isDark?'#f4f3ef':'#242420'):(isDark?'#27272a':'#f3f2ef'),color:selected.length?(isDark?'#171717':'#fff'):(isDark?'#71717a':'#999'),borderColor:selected.length?(isDark?'#f4f3ef':'#242420'):(isDark?'#38383e':'var(--line)'),opacity:selected.length?1:.65}}> <Copy size={13}/> Copy CSS ({selected.length})</button>
   </div>
   <LibrarySearch section="components" query={query} onQuery={setQuery}
     category={category} categories={categories} onCategory={setCategory}
     count={filtered.length} total={library.length} dark={isDark}
     onClear={()=>{setQuery('');setCategory('')}}/>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,190px),1fr))',gap:10}}>
    {filtered.map(c=>{

      return <article className="library-card" key={c.id} style={{minWidth:0,border:'1px solid '+(selected.includes(c.id)?(isDark?'#f4f3ef':'#242420'):(isDark?'#2e2e34':'var(--line)')),background:isDark?'#1c1c1f':'#fff',color:isDark?'#f4f3ef':'inherit',padding:13,transition:'background 0.2s ease, border-color 0.2s ease'}}>
       <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}><span className="studio-kicker" style={{color:isDark?'#71717a':'#999'}}>{c.category.toUpperCase()} / {String(library.indexOf(c)+1).padStart(2,'0')}</span><input aria-label={'Select '+c.name} type="checkbox" checked={selected.includes(c.id)} onChange={e=>setSelected(old=>e.target.checked?[...old,c.id]:old.filter(id=>id!==c.id))} style={{accentColor:isDark?'#f4f3ef':'#242420',width:15,height:15}}/></div>
       <div style={{height:82,display:'grid',placeItems:'center',background:isDark?'#141416':'#f3f2ee',border:'1px solid '+(isDark?'#27272a':'var(--line)'),marginBottom:12}}>
        {c.id==='button'?<span style={{padding:'9px 14px',background:isDark?'#f4f3ef':'#242420',color:isDark?'#171717':'#fff',fontSize:11,borderRadius:5}}>Get started</span>:c.id==='input'?<span style={{padding:9,border:'1px solid '+(isDark?'#38383e':'#ccc'),background:isDark?'#242428':'#fff',fontSize:10,color:isDark?'#a1a1aa':'#888',width:'75%'}}>you@example.com</span>:c.id==='badge'?<span style={{padding:'6px 10px',border:'1px solid '+(isDark?'#166534':'#cbdcc4'),borderRadius:20,background:isDark?'#052e16':'#edf4ea',color:isDark?'#4ade80':'#45633b',fontSize:10}}>● Published</span>:c.id==='card'?<span style={{padding:12,border:'1px solid '+(isDark?'#38383e':'#ddd'),background:isDark?'#242428':'#fff',color:isDark?'#f4f3ef':'inherit',fontSize:11}}>Content card</span>:<span className="library-preview" aria-hidden="true">
          {c.id==='avatar'&&<b style={{borderRadius:'50%',padding:12}}>JD</b>}
          {c.id==='navigation'&&<>Home <b>Explore</b> About</>}
          {c.id==='modal'&&<b>Save changes? &nbsp; OK</b>}
          {c.id==='dropdown'&&<b>Design &nbsp; &#9662;</b>}
          {c.id==='tabs'&&<><u>Overview</u> Activity</>}
          {c.id==='checkbox'&&<>&#9745; Subscribe</>}
        </span>}
       </div>
       <strong style={{display:'block',fontSize:13,color:isDark?'#f4f3ef':'inherit'}}>{c.name}</strong><p style={{fontSize:10,color:isDark?'#a1a1aa':'#777',lineHeight:1.5,minHeight:30,margin:'5px 0 12px'}}>{c.description}</p>
       <button aria-label={"Open component "+c.name} onClick={event=>inspect(c,event.currentTarget)} style={{...getBtn(isDark),width:'100%',justifyContent:'center'}}>Open component <ArrowUpRight size={12}/></button>
      </article>;
    })}
   </div>
  </section>
  {filtered.length>0&&<div id="component-inspector" tabIndex={-1} aria-label="Component inspector" role="region" className="component-inspector-grid">
   <aside style={{border:'1px solid '+(isDark?'#2e2e34':'var(--line)'),background:isDark?'#18181b':'#fafaf8',padding:9,alignSelf:'start'}}>
    {filtered.map(c=><button key={c.id} aria-pressed={active===c.id} onClick={()=>inspect(c)} style={{display:'block',width:'100%',textAlign:'left',padding:'11px 9px',marginBottom:3,border:'1px solid '+(active===c.id?(isDark?'#52525b':'#242420'):'transparent'),background:active===c.id?(isDark?'#27272a':'#eeede9'):'transparent',color:isDark?'#f4f3ef':'var(--ink)',cursor:'pointer'}}>
      <small style={{display:'block',fontSize:8,color:isDark?'#71717a':'#999'}}>{c.category.toUpperCase()} / {String(library.indexOf(c)+1).padStart(2,'0')}</small>
      <strong style={{fontSize:11,color:isDark?'#f4f3ef':'inherit'}}>{c.name}</strong>
    </button>)}
   </aside>
   <main style={{minWidth:0}}>
    <section style={{border:'1px solid '+(isDark?'#2e2e34':'var(--line)'),background:isDark?'#18181b':'#fff',padding:16}}>
     <div className="placeholder-panel-heading">
      <div><span className="studio-kicker" style={{color:isDark?'#71717a':'#999'}}>{item.category.toUpperCase()} / LIVE PREVIEW</span><h3 style={{color:isDark?'#f4f3ef':'inherit'}}>{item.name}</h3></div>
      <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
       <button style={getBtn(isDark)} onClick={()=>{const target=opener.current; if(target?.isConnected)target.focus();else document.querySelector('.library-controls input')?.focus()}}>Back to results</button>
       <a href="#component-code" style={getBtn(isDark)}>View code</a>
       <span className="placeholder-tag" style={isDark?{background:'#27272a',color:'#a1a1aa',borderColor:'#3f3f46'}:{}}>INTERACTIVE</span>
      </div>
     </div>
     <p style={{fontSize:11,color:isDark?'#a1a1aa':'#777',lineHeight:1.6}}>{item.description}</p>
     <div data-theme={previewTheme} style={{minHeight:150,display:'grid',placeItems:'center',padding:20,marginTop:12,background:isDark?'#121214':'#f3f2ee',border:'1px solid '+(isDark?'#27272a':'var(--line)'),color:isDark?'#f4f3ef':'inherit',transition:'background 0.2s ease, border-color 0.2s ease'}}>
      {active==='button'&&<button style={previewButton}>{buttonText||'Button'} <ArrowUpRight size={14}/></button>}
      {active==='input'&&<label style={{display:'grid',gap:7,width:'min(100%,300px)',fontSize:11,color:isDark?'#f4f3ef':'inherit'}}>Email address<input disabled={variant==='Disabled'} value={inputValue} onChange={e=>setInputValue(e.target.value)} placeholder="you@example.com" style={{padding:11,border:'1px solid '+(variant==='Error'?'#ef4444':isDark?'#3f3f46':'#d8d6cf'),borderRadius:6,font:'inherit',background:isDark?'#1f1f23':'#fff',color:isDark?'#f4f3ef':'inherit',outlineOffset:2}}/>{variant==='Error'&&<small style={{color:isDark?'#f87171':'#b54747'}}>Please enter a valid email address.</small>}</label>}
      {active==='badge'&&<span style={{display:'inline-flex',alignItems:'center',gap:7,padding:'6px 10px',border:'1px solid '+bTheme.border,borderRadius:99,background:bTheme.bg,color:bTheme.color,fontSize:12,fontWeight:600}}><i style={{width:6,height:6,borderRadius:'50%',background:'currentColor'}}/>{variant==='Success'?'Published':variant==='Warning'?'Needs review':'Draft'}</span>}
      {active==='card'&&<article style={{width:'min(100%,300px)',padding:18,border:'1px solid '+(isDark?'#2e2e34':'#deddd8'),borderRadius:10,background:isDark?'#1f1f23':'#fff',color:isDark?'#f4f3ef':'inherit',boxShadow:variant==='Interactive'?(isDark?'0 8px 24px rgba(0,0,0,0.5)':'0 8px 24px #00000012'):'none'}}><strong style={{fontSize:16,color:isDark?'#f4f3ef':'inherit'}}>{'Your workspace'}</strong><p style={{fontSize:12,color:isDark?'#a1a1aa':'#777',lineHeight:1.6}}>Keep related content and actions together in a clear, reusable container.</p><a href="#component-code" style={{fontSize:11,color:isDark?'#f4f3ef':'inherit'}}>View details ↗</a></article>}
      {active==='avatar'&&<div style={{display:'flex',alignItems:'center',gap:12,color:isDark?'#f4f3ef':'inherit'}}><span style={{width:variant==='Small'?28:variant==='Large'?56:40,height:variant==='Small'?28:variant==='Large'?56:40,borderRadius:'50%',display:'grid',placeItems:'center',background:isDark?'#2e2e34':'#e9e7e1',border:'1px solid '+(isDark?'#3f3f46':'transparent'),color:isDark?'#f4f3ef':'#45443f',fontSize:variant==='Large'?16:12,fontWeight:700}}>SN</span><span style={{fontSize:11}}>Sample user</span></div>}
      {active==='navigation'&&<nav aria-label="Preview navigation" style={{display:'flex',gap:5,flexWrap:'wrap',padding:6,border:'1px solid '+(isDark?'#2e2e34':'#deddd8'),borderRadius:8,background:isDark?'#1f1f23':'#fff'}}>{['Home','Explore','Pricing','About'].map((x,i)=><button key={x} style={{padding:variant==='Compact'?'6px 8px':'9px 12px',border:0,borderRadius:5,background:i===1?(isDark?'#f4f3ef':'#242420'):'transparent',color:i===1?(isDark?'#171717':'#fff'):(isDark?'#a1a1aa':'#555'),fontSize:12,fontWeight:600,cursor:'pointer'}}>{x}</button>)}</nav>}
      {active==='modal'&&<div style={{textAlign:'center'}}><button ref={dialogTrigger} style={previewButton} onClick={()=>setDialogOpen(true)}>Open dialog</button>{dialogOpen&&<div onClick={()=>setDialogOpen(false)} onKeyDown={onDialogKeyDown} style={{position:'fixed',inset:0,zIndex:1000,background:isDark?'#000000b3':'#17171780',display:'grid',placeItems:'center',padding:20}}><section ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="atria-dialog-title" onClick={e=>e.stopPropagation()} style={{width:'min(100%,360px)',padding:22,border:'1px solid '+(isDark?'#2e2e34':'#ddd'),borderRadius:10,background:isDark?'#1f1f23':'#fff',color:isDark?'#f4f3ef':'inherit',textAlign:'left',boxShadow:'0 20px 60px #0003'}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><strong id="atria-dialog-title" style={{color:isDark?'#f4f3ef':'inherit'}}>Confirm action</strong><button aria-label="Close dialog" onClick={()=>setDialogOpen(false)} style={{border:0,background:'transparent',color:isDark?'#f4f3ef':'inherit',cursor:'pointer'}}><X size={18}/></button></div><p style={{fontSize:12,color:isDark?'#a1a1aa':'#777',lineHeight:1.6}}>This is a working modal preview. Close it to return to the component library.</p><button style={previewButton} onClick={()=>setDialogOpen(false)}>Done</button></section></div>}</div>}
      {active==='dropdown'&&<label style={{display:'grid',gap:7,width:'min(100%,260px)',fontSize:11,color:isDark?'#f4f3ef':'inherit'}}>Choose a workspace<select value={selectedOption} onChange={e=>setSelectedOption(e.target.value)} disabled={variant==='Disabled'} style={{padding:11,border:'1px solid '+(isDark?'#3f3f46':'#d8d6cf'),borderRadius:6,background:isDark?'#1f1f23':'#fff',color:isDark?'#f4f3ef':'inherit',font:'inherit'}}>{['Design','Engineering','Research','Marketing'].map(x=><option key={x} style={{background:isDark?'#1f1f23':'#fff',color:isDark?'#f4f3ef':'inherit'}}>{x}</option>)}</select></label>}
      {active==='tabs'&&<div style={{width:'min(100%,340px)'}}><div role="tablist" style={{display:'flex',gap:5,borderBottom:'1px solid '+(isDark?'#2e2e34':'#ddd')}}>{tabNames.map((x,i)=><button key={x} id={'atria-tab-'+x} role="tab" aria-selected={selectedTab===x} aria-controls="atria-tabpanel" tabIndex={selectedTab===x?0:-1} onKeyDown={e=>onTabKeyDown(e,i)} onClick={()=>setSelectedTab(x)} style={{padding:'9px 11px',border:0,borderBottom:'2px solid '+(selectedTab===x?(isDark?'#f4f3ef':'#242420'):'transparent'),background:'transparent',color:selectedTab===x?(isDark?'#f4f3ef':'#242420'):(isDark?'#a1a1aa':'#777'),fontSize:11,fontWeight:600,cursor:'pointer',outlineOffset:2}}>{x}</button>)}</div><p id="atria-tabpanel" role="tabpanel" aria-labelledby={'atria-tab-'+selectedTab} style={{fontSize:12,color:isDark?'#a1a1aa':'#777',padding:12}}>{selectedTab} content panel</p></div>}
      {active==='checkbox'&&<label style={{display:'flex',alignItems:'center',gap:9,fontSize:12,color:isDark?'#f4f3ef':'inherit',opacity:variant==='Disabled'?.5:1}}><input type="checkbox" checked={variant==='Checked'} disabled={variant==='Disabled'} onChange={e=>setVariant(e.target.checked?'Checked':'Unchecked')} style={{accentColor:isDark?'#f4f3ef':'#242420',width:16,height:16}}/> Subscribe to product updates</label>}
     </div>
     {active==='button'&&<label style={{display:'grid',gap:5,maxWidth:220,fontSize:9,marginTop:12,color:isDark?'#a1a1aa':'inherit'}}>BUTTON LABEL<input value={buttonText} onChange={e=>setButtonText(e.target.value)} style={getBtn(isDark)}/></label>}
     <label style={{display:'grid',gap:5,maxWidth:220,fontSize:9,marginTop:12,color:isDark?'#a1a1aa':'inherit'}}>PREVIEW STATE<select value={active==='tabs'?selectedTab:active==='modal'?(dialogOpen?'Open':'Closed'):variant} onChange={e=>{
       if(active==='tabs')setSelectedTab(e.target.value);
       else if(active==='modal')setDialogOpen(e.target.value==='Open');
       else setVariant(e.target.value);
     }} style={getBtn(isDark)}>{item.variants.map(v=><option key={v} style={{background:isDark?'#27272a':'#fff',color:isDark?'#f4f3ef':'inherit'}}>{v}</option>)}</select></label>
    </section>
    <section id="component-code" style={{marginTop:16,border:'1px solid '+(isDark?'#2e2e34':'var(--line)'),background:isDark?'#18181b':'#fff',padding:15}}>
     <div className="placeholder-panel-heading"><div><span className="studio-kicker" style={{color:isDark?'#71717a':'#999'}}>IMPLEMENTATION / READY TO USE</span><h3 style={{color:isDark?'#f4f3ef':'inherit'}}>Copy the component</h3></div><CopyButton value={tab==='React'?item.code:item.css} isDark={isDark}/></div>
     <div style={{display:'flex',gap:5,marginBottom:10}}>{['React','CSS'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)} style={{...getBtn(isDark),background:tab===t?(isDark?'#f4f3ef':'#242420'):(isDark?'#27272a':'#fff'),color:tab===t?(isDark?'#171717':'#fff'):(isDark?'#a1a1aa':'var(--ink)')}}>{t}</button>)}</div>
     <pre style={{whiteSpace:'pre',overflowX:'auto',padding:14,background:isDark?'#141416':'#242420',color:'#e9e7e1',border:'1px solid '+(isDark?'#27272a':'#333'),fontSize:10,lineHeight:1.8}}>{tab==='React'?item.code:item.css}</pre>
     <p style={{fontSize:9,color:isDark?'#71717a':'#888',lineHeight:1.6,marginBottom:0}}>Copy the React component and its CSS into your project. No Atria package or dependency required.</p>
    </section>
   </main>
  </div>}
 </div>;
}
