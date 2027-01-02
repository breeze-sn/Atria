import React,{useEffect,useMemo,useRef,useState} from 'react';
import { useOutletContext } from 'react-router-dom';
import {Copy,Check,ArrowUpRight,X,CaretDown} from '@phosphor-icons/react';
import { useThemePreview } from '../context/ThemeContext.jsx';

import { library } from '../data/componentLibrary.js';

const getBtn=(dark)=>({display:'inline-flex',alignItems:'center',gap:6,padding:'8px 10px',borderWidth:1,borderStyle:'solid',borderColor:dark?'#38383e':'var(--line)',background:dark?'#27272a':'#fff',color:dark?'#f4f3ef':'var(--ink)',fontSize:10,cursor:'pointer'});

function CopyButton({value,label,isDark}){const [copied,setCopied]=useState(false);return <button style={getBtn(isDark)} onClick={async()=>{try{await navigator.clipboard.writeText(value);setCopied(true);setTimeout(()=>setCopied(false),1300)}catch{}}}>{copied?<Check size={13}/>:<Copy size={13}/>} {copied?'Copied':label||'Copy code'}</button>}

export default function Components(){
 const [active,setActive]=useState('button');const [variant,setVariant]=useState('Primary');const [tab,setTab]=useState('React');const [buttonText,setButtonText]=useState('Get started');const [inputValue,setInputValue]=useState('hello@example.com');const [dialogOpen,setDialogOpen]=useState(false);const [selectedTab,setSelectedTab]=useState('Overview');const [selectedOption,setSelectedOption]=useState('Design');const [checked,setChecked]=useState(false);const [selected,setSelected]=useState([]);const [query,setQuery]=useState('');const [category,setCategory]=useState('All');
 let outlet=null;try{outlet=useOutletContext()}catch{outlet=null}
 const themeContext=useThemePreview();const previewTheme=outlet?.previewTheme??themeContext?.previewTheme??'light';
 const isDark = previewTheme === 'dark';
 const dialogRef=useRef(null);const dialogTrigger=useRef(null);
 const tabNames=['Overview','Activity','Settings'];

 useEffect(()=>{if(!dialogOpen)return;const trigger=dialogTrigger.current;dialogRef.current?.querySelector('button')?.focus();return()=>trigger?.focus()},[dialogOpen]);
 const onDialogKeyDown=e=>{if(e.key==='Escape'){e.stopPropagation();setDialogOpen(false);return}if(e.key!=='Tab')return;const f=[...dialogRef.current.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x=>!x.disabled);if(!f.length)return;const first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}};
 const onTabKeyDown=(e,i)=>{const move={ArrowRight:(i+1)%tabNames.length,ArrowLeft:(i-1+tabNames.length)%tabNames.length,Home:0,End:tabNames.length-1}[e.key];if(move===undefined)return;e.preventDefault();setSelectedTab(tabNames[move]);document.getElementById('atria-tab-'+tabNames[move])?.focus()};
 const categories=useMemo(()=>['All',...new Set(library.map(x=>x.category))],[]);
 const filtered=useMemo(()=>{const q=query.trim().toLowerCase();return library.filter(x=>(category==='All'||x.category===category)&&(!q||x.name.toLowerCase().includes(q)||x.description.toLowerCase().includes(q)))},[query,category]);
 const item=useMemo(()=>library.find(x=>x.id===active)||library[0],[active]);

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
  <div className="studio-page-heading"><div><span className="studio-status">OPEN COMPONENTS / COPY INTO YOUR PRODUCT</span><h2>Components</h2><a className="usage-link" href="/docs#components">Usage guide</a></div><span className="studio-page-count">{library.length.toString().padStart(2,'0')} COMPONENTS</span></div>
  <section style={{marginTop:22}}>
   <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap',marginBottom:12}}>
    <div><span className="studio-kicker" style={{color:isDark?'#71717a':'#999'}}>BROWSE THE LIBRARY</span><p style={{fontSize:11,color:isDark?'#a1a1aa':'#777',margin:'5px 0 0'}}>Select several components to copy their CSS together, or open one to inspect its implementation.</p></div>
    <button onClick={()=>navigator.clipboard.writeText(library.filter(x=>selected.includes(x.id)).map(x=>'/* '+x.name+' */\n'+x.css).join('\n\n'))} disabled={!selected.length} style={{...getBtn(isDark),background:selected.length?(isDark?'#f4f3ef':'#242420'):(isDark?'#27272a':'#f3f2ef'),color:selected.length?(isDark?'#171717':'#fff'):(isDark?'#71717a':'#999'),borderColor:selected.length?(isDark?'#f4f3ef':'#242420'):(isDark?'#38383e':'var(--line)'),opacity:selected.length?1:.65}}> <Copy size={13}/> Copy CSS ({selected.length})</button>
   </div>
   <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center',marginBottom:12}}>
    <input type="search" aria-label="Search components" placeholder="Search by name or description" value={query} onChange={e=>setQuery(e.target.value)} style={{...getBtn(isDark),flex:'1 1 220px',minWidth:0,padding:'9px 11px',fontSize:11}}/>
    <select aria-label="Filter by category" value={category} onChange={e=>setCategory(e.target.value)} style={{...getBtn(isDark),flex:'0 1 170px'}}>{categories.map(c=><option key={c} value={c} style={{background:isDark?'#1c1c1f':'#fff',color:isDark?'#f4f3ef':'inherit'}}>{c==='All'?'All categories':c}</option>)}</select>
    <span aria-live="polite" style={{fontSize:10,color:isDark?'#a1a1aa':'#777'}}>{filtered.length} of {library.length} shown</span>
   </div>
   {filtered.length===0&&<div role="status" style={{padding:'28px 14px',border:'1px dashed '+(isDark?'#38383e':'var(--line)'),background:isDark?'#141416':'#fafaf8',textAlign:'center',fontSize:11,color:isDark?'#a1a1aa':'#777'}}>No components match your search. <button onClick={()=>{setQuery('');setCategory('All')}} style={{...getBtn(isDark),marginLeft:8}}>Clear filters</button></div>}
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:10}}>
    {filtered.map(c=>{
      const i=library.indexOf(c);
      return <article key={c.id} style={{minWidth:0,border:'1px solid '+(selected.includes(c.id)?(isDark?'#f4f3ef':'#242420'):(isDark?'#2e2e34':'var(--line)')),background:isDark?'#1c1c1f':'#fff',color:isDark?'#f4f3ef':'inherit',padding:13,transition:'background 0.2s ease, border-color 0.2s ease'}}>
       <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}><span className="studio-kicker" style={{color:isDark?'#71717a':'#999'}}>{c.category.toUpperCase()} / {String(i+1).padStart(2,'0')}</span><input aria-label={'Select '+c.name} type="checkbox" checked={selected.includes(c.id)} onChange={e=>setSelected(old=>e.target.checked?[...old,c.id]:old.filter(id=>id!==c.id))} style={{accentColor:isDark?'#f4f3ef':'#242420',width:15,height:15}}/></div>
       <div style={{height:82,display:'grid',placeItems:'center',background:isDark?'#141416':'#f3f2ee',border:'1px solid '+(isDark?'#27272a':'var(--line)'),marginBottom:12}}>
        {c.id==='button'?<span style={{padding:'9px 14px',background:isDark?'#f4f3ef':'#242420',color:isDark?'#171717':'#fff',fontSize:11,borderRadius:5}}>Get started</span>:c.id==='input'?<span style={{padding:9,border:'1px solid '+(isDark?'#38383e':'#ccc'),background:isDark?'#242428':'#fff',fontSize:10,color:isDark?'#a1a1aa':'#888',width:'75%'}}>you@example.com</span>:c.id==='badge'?<span style={{padding:'6px 10px',border:'1px solid '+(isDark?'#166534':'#cbdcc4'),borderRadius:20,background:isDark?'#052e16':'#edf4ea',color:isDark?'#4ade80':'#45633b',fontSize:10}}>● Published</span>:c.id==='card'?<span style={{padding:12,border:'1px solid '+(isDark?'#38383e':'#ddd'),background:isDark?'#242428':'#fff',color:isDark?'#f4f3ef':'inherit',fontSize:11}}>Content card</span>:<span style={{fontSize:23,color:isDark?'#a1a1aa':'#555'}}>Aa</span>}
       </div>
       <strong style={{display:'block',fontSize:13,color:isDark?'#f4f3ef':'inherit'}}>{c.name}</strong><p style={{fontSize:10,color:isDark?'#a1a1aa':'#777',lineHeight:1.5,minHeight:30,margin:'5px 0 12px'}}>{c.description}</p>
       <button onClick={()=>{setActive(c.id);setVariant(c.variants[0]);document.getElementById('component-inspector')?.scrollIntoView({behavior:'smooth',block:'start'})}} style={{...getBtn(isDark),width:'100%',justifyContent:'center'}}>Open component <ArrowUpRight size={12}/></button>
      </article>;
    })}
   </div>
  </section>
  <div id="component-inspector" className="component-inspector-grid">
   <aside style={{border:'1px solid '+(isDark?'#2e2e34':'var(--line)'),background:isDark?'#18181b':'#fafaf8',padding:9,alignSelf:'start'}}>
    {library.map((c,i)=><button key={c.id} onClick={()=>{setActive(c.id);setVariant(c.variants[0])}} style={{display:'block',width:'100%',textAlign:'left',padding:'11px 9px',marginBottom:3,border:'1px solid '+(active===c.id?(isDark?'#52525b':'#242420'):'transparent'),background:active===c.id?(isDark?'#27272a':'#eeede9'):'transparent',color:isDark?'#f4f3ef':'var(--ink)',cursor:'pointer'}}>
      <small style={{display:'block',fontSize:8,color:isDark?'#71717a':'#999'}}>{c.category.toUpperCase()} / {String(i+1).padStart(2,'0')}</small>
      <strong style={{fontSize:11,color:isDark?'#f4f3ef':'inherit'}}>{c.name}</strong>
    </button>)}
   </aside>
   <main style={{minWidth:0}}>
    <section style={{border:'1px solid '+(isDark?'#2e2e34':'var(--line)'),background:isDark?'#18181b':'#fff',padding:16}}>
     <div className="placeholder-panel-heading">
      <div><span className="studio-kicker" style={{color:isDark?'#71717a':'#999'}}>{item.category.toUpperCase()} / LIVE PREVIEW</span><h3 style={{color:isDark?'#f4f3ef':'inherit'}}>{item.name}</h3></div>
      <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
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
      {active==='checkbox'&&<label style={{display:'flex',alignItems:'center',gap:9,fontSize:12,color:isDark?'#f4f3ef':'inherit',opacity:variant==='Disabled'?.5:1}}><input type="checkbox" checked={variant==='Checked'?true:checked} disabled={variant==='Disabled'} onChange={e=>setChecked(e.target.checked)} style={{accentColor:isDark?'#f4f3ef':'#242420',width:16,height:16}}/> Subscribe to product updates</label>}
     </div>
     {active==='button'&&<label style={{display:'grid',gap:5,maxWidth:220,fontSize:9,marginTop:12,color:isDark?'#a1a1aa':'inherit'}}>BUTTON LABEL<input value={buttonText} onChange={e=>setButtonText(e.target.value)} style={getBtn(isDark)}/></label>}
     <label style={{display:'grid',gap:5,maxWidth:220,fontSize:9,marginTop:12,color:isDark?'#a1a1aa':'inherit'}}>PREVIEW STATE<select value={variant} onChange={e=>setVariant(e.target.value)} style={getBtn(isDark)}>{item.variants.map(v=><option key={v} style={{background:isDark?'#27272a':'#fff',color:isDark?'#f4f3ef':'inherit'}}>{v}</option>)}</select></label>
    </section>
    <section id="component-code" style={{marginTop:16,border:'1px solid '+(isDark?'#2e2e34':'var(--line)'),background:isDark?'#18181b':'#fff',padding:15}}>
     <div className="placeholder-panel-heading"><div><span className="studio-kicker" style={{color:isDark?'#71717a':'#999'}}>IMPLEMENTATION / READY TO USE</span><h3 style={{color:isDark?'#f4f3ef':'inherit'}}>Copy the component</h3><a className="usage-link" href={"/docs#components/"+active}>API and example</a></div><CopyButton value={tab==='React'?item.code:item.css} isDark={isDark}/></div>
     <div style={{display:'flex',gap:5,marginBottom:10}}>{['React','CSS'].map(t=><button key={t} onClick={()=>setTab(t)} style={{...getBtn(isDark),background:tab===t?(isDark?'#f4f3ef':'#242420'):(isDark?'#27272a':'#fff'),color:tab===t?(isDark?'#171717':'#fff'):(isDark?'#a1a1aa':'var(--ink)')}}>{t}</button>)}</div>
     <pre style={{whiteSpace:'pre',overflowX:'auto',padding:14,background:isDark?'#141416':'#242420',color:'#e9e7e1',border:'1px solid '+(isDark?'#27272a':'#333'),fontSize:10,lineHeight:1.8}}>{tab==='React'?item.code:item.css}</pre>
     <p style={{fontSize:9,color:isDark?'#71717a':'#888',lineHeight:1.6,marginBottom:0}}>Copy the React component and its CSS into your project. No Atria package or dependency required.</p>
    </section>
   </main>
  </div>
 </div>;
}
