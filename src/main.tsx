import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, ArrowUp, CalendarDays, Check, ChevronDown, Copy, ExternalLink, Flower2, Link as LinkIcon, MapPin, MessageCircle, Music2, Pause, Share2, X } from 'lucide-react'
import w from './wedding.json'
import { calendar, localInstant, nextDate, remaining } from './core.mjs'
import { startMusic } from './audio'
import { reveal } from 'virtual:paper-motion'
import './style.css'

type Lang = 'en' | 'hi'
type Label = Record<Lang,string>
type Ceremony = {kind: string; confirmed: boolean; date: string; time: string; details: Label; title?: Label}
type Photo = {src:string; alt:Label; group?:Label}
type Contact = {name:Label; phone:string}
const key = 'nv-invitation-' + w.date
const packedAssets: Record<string,string> = JSON.parse(document.getElementById('invitation-assets')?.textContent || '{}')
const asset = (file: string) => packedAssets[file] || (/^(https?:\/\/|\/)/i.test(file) ? file : import.meta.env.BASE_URL + file)
const artwork = (name:string) => asset('art/'+name+'.svg')
const getPref = (local:boolean, name:string) => { try {return (local ? localStorage : sessionStorage).getItem(name)} catch {return null} }
const setPref = (local:boolean, name:string, val:string) => { try {(local ? localStorage : sessionStorage).setItem(name,val)} catch { /* Private browsing remains usable. */ } }
const formatDate = (lang:Lang, date = w.date, weekday=false) => new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'hi-IN', {
  day:'numeric', month:'long', year:'numeric', ...(weekday ? {weekday:'long'} as const : {}), timeZone:'UTC'
}).format(new Date(date+'T12:00:00Z'))
const weddingStart = localInstant(w.date,w.time,w.timezone)
const weddingEnd = localInstant(nextDate(w.date),null,w.timezone)
const ceremonies:Record<string,[string,string,string]> = {
  ganesh:['Ganesh Puja','गणेश पूजा','#a86637'], haldi:['Haldi','हल्दी','#a2670f'],
  mehendi:['Mehendi','मेहंदी','#426747'], sangeet:['Sangeet','संगीत','#76577d'],
  baraat:['Baraat','बारात','#935249'], varmala:['Varmala','वरमाला','#984d64'],
  phere:['Saat Phere','सात फेरे','#a05729'], reception:['Reception','स्वागत समारोह','#496876']
}
const validUrl = (value:unknown):value is string => typeof value==='string' && /^https?:\/\//i.test(value)
const safeTel = (value:string) => /^\+?[\d ()-]{5,24}$/.test(value)

function Seal({small=false}:{small?:boolean}) {
  return <svg viewBox="0 0 84 84" className={small?'seal small':'seal'} aria-hidden="true">
    <path d="M42 2C49 9 55 8 62 9C65 17 71 19 77 23C76 31 79 36 82 42C76 48 77 56 76 61C69 65 65 69 62 76C54 76 48 79 42 82C36 76 29 76 22 75C18 68 13 64 7 61C8 52 5 48 2 42C8 36 7 30 9 22C16 19 20 16 23 9C32 9 37 6 42 2Z" fill="none" stroke="currentColor" strokeWidth="1.4"/>
    <circle cx="42" cy="42" r="31" fill="none" stroke="currentColor" strokeWidth=".8"/><circle cx="42" cy="42" r="34" fill="none" stroke="currentColor" strokeWidth=".7" strokeDasharray="1 4"/>
    <text x="18" y="49" fontFamily="Georgia,serif" fontSize="36" fill="currentColor">{w.initials[0]}</text><text x="38" y="58" fontFamily="Georgia,serif" fontSize="35" fontStyle="italic" fill="currentColor">{w.initials[1]}</text>
  </svg>
}
function Ornament(){return <span className="ornament" aria-hidden="true"><i/>✥<i/></span>}
function Art({name,className=''}:{name:string;className?:string}) {return <img src={artwork(name)} className={className} alt="" loading="lazy" decoding="async"/>}
function Petals(){return <div className="petals" aria-hidden="true">{Array.from({length:9},(_,i)=><i key={i} style={{left:(5+i*11)+'%',animationDelay:i*.13+'s'}}/>)}</div>}

function Countdown({lang}:{lang:Lang}) {
  const [now,setNow]=useState(Date.now)
  useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer)},[])
  const labels=lang==='hi'?['दिन','घंटे','मिनट','सेकंड']:['Days','Hours','Minutes','Seconds']
  return <section className="countdown-section page-section">
    <p className="kicker" lang={lang==='hi'?'en':'hi'}>{lang==='hi'?'Counting Down to Our Auspicious Day':'शुभ विवाह की शुभ घड़ियाँ'}</p>
    <h2>{lang==='en'?'Counting Down to Our Auspicious Day':'शुभ विवाह की शुभ घड़ियाँ'}</h2>
    {now<weddingStart?<div className="clock" role="timer" aria-live="off">{remaining(weddingStart,now).map((v:number,i:number)=><div key={i}><b>{String(v).padStart(2,'0')}</b><span>{labels[i]}</span></div>)}</div>:
    <p className="day-message">{now<weddingEnd?(lang==='en'?'Our wedding day is here!':'आज हमारा शुभ विवाह है!'):(lang==='en'?'Thank you for blessing our marriage.':'आपके स्नेह और आशीर्वाद के लिए धन्यवाद।')}</p>}
  </section>
}

function Invitation({lang}:{lang:Lang}) {
  return <section id="invitation" className="page-section invitation-section">
    <article className="letter"><div className="letter-inner"><Art name="kalash" className="letter-kalash"/>
      <Art name="ganesha" className="ganesha"/><p className="mantra" lang="hi">॥ श्री गणेशाय नमः ॥</p>
      {lang==='hi'?<>
        <p className="verse">वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।<br/>निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥</p>
        <p>परमपिता परमेश्वर की असीम कृपा एवं आप सभी के स्नेहाशीष से हमारी सुपुत्री</p>
        <h2>{w.bride.full.hi}</h2><p>सुपुत्री {w.bride.parents.hi}</p><p className="joiner">का शुभ विवाह</p>
        <h2>{w.groom.full.hi}</h2><p>सुपुत्र {w.groom.parents.hi}</p>
        <p>के साथ दिनांक {formatDate('hi')}, {new Intl.DateTimeFormat('hi-IN',{weekday:'long',timeZone:'UTC'}).format(new Date(w.date+'T12:00:00Z'))} को संपन्न होने जा रहा है।</p>
        <p>इस पावन अवसर पर आप सपरिवार सादर आमंत्रित हैं। आपकी गरिमामयी उपस्थिति एवं शुभाशीर्वाद नवयुगल के लिए अमूल्य उपहार होंगे।</p>
        <Ornament/><p className="signature">स्नेहिल आमंत्रण<br/>{w.families.hi}</p>
      </>:<>
        <h2 className="letter-title">The Wedding Invitation</h2>
        <p>With the blessings of Lord Ganesha and our beloved families, we cordially invite you to celebrate the auspicious wedding of</p>
        <h3>{w.bride.full.en}</h3><p>Daughter of {w.bride.parents.en}</p><p className="joiner">with</p>
        <h3>{w.groom.full.en}</h3><p>Son of {w.groom.parents.en}</p>
        <p>Your gracious presence and heartfelt blessings will make this sacred occasion even more memorable.</p>
        <Ornament/><p className="signature">With warm regards<br/>{w.families.en}</p>
      </>}
    </div></article>
  </section>
}

function Itinerary({lang}:{lang:Lang}) {
  const events=(w.ceremonies as Ceremony[]).filter(e=>e.confirmed && e.date && e.time && e.details?.[lang] && ceremonies[e.kind])
  if(!events.length) return null
  return <section className="page-section optional-section"><h2>{lang==='en'?'Wedding Ceremonies':'विवाह के कार्यक्रम'}</h2><div className="event-grid">
    {events.map((e,i)=>{const [en,hi,color]=ceremonies[e.kind]; const clock=new Intl.DateTimeFormat(lang==='en'?'en-IN':'hi-IN',{timeZone:w.timezone,hour:'numeric',minute:'2-digit'});return <article key={i} style={{borderColor:color}}><Art name={'ritual-'+e.kind}/><h3>{e.title?.[lang] || (lang==='en'?en:hi)}</h3><time>{formatDate(lang,e.date)} · {clock.format(localInstant(e.date,e.time,w.timezone))}</time><p>{e.details[lang]}</p></article>})}
  </div></section>
}

function GuestExtras({lang}:{lang:Lang}) {
  const photos=(w.gallery as Photo[]).filter(p=>p.src&&p.alt?.[lang])
  const contacts=(w.contacts as Contact[]).filter(p=>p.name?.[lang]&&safeTel(p.phone))
  return <>{photos.length>0&&<section className="page-section"><h2>{lang==='en'?'Family Album':'पारिवारिक स्मृतियाँ'}</h2><div className="album">{photos.map((p,i)=><figure key={i}><img src={asset(p.src)} loading="lazy" alt={p.alt[lang]}/>{p.group&&<figcaption>{p.group[lang]}</figcaption>}</figure>)}</div></section>}
    {(contacts.length>0||validUrl(w.rsvpUrl))&&<section className="page-section optional-section"><h2>{lang==='en'?'Guest Information':'अतिथि जानकारी'}</h2><div className="actions">{validUrl(w.rsvpUrl)&&<a className="btn" href={w.rsvpUrl} target="_blank" rel="noreferrer">{lang==='en'?'RSVP':'उपस्थिति की पुष्टि करें'} <ExternalLink size={16}/></a>}{contacts.map(c=><a key={c.phone} className="btn pale" href={'tel:'+c.phone.replace(/[^\d+]/g,'')}>{c.name[lang]} · {c.phone}</a>)}</div></section>}</>
}

function Share({lang,close}:{lang:Lang; close:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null), input=useRef<HTMLInputElement>(null)
  const [notice,setNotice]=useState(''), [copied,setCopied]=useState(false)
  const url=(w.site.publicUrl || (window.location.origin+window.location.pathname)).split('#')[0]
  const en=lang==='en'
  const title=w.groom.first[lang]+' & '+w.bride.first[lang]+' | '+formatDate(lang)
  useEffect(()=>{const d=ref.current,trigger=document.activeElement;d?.showModal();return()=>{d?.close();if(trigger instanceof HTMLElement)trigger.focus({preventScroll:true})}},[])
  async function copy() {
    try { await navigator.clipboard.writeText(url);setCopied(true);setNotice(en?'Invitation link copied.':'निमंत्रण लिंक कॉपी हुआ।') }
    catch {input.current?.focus();input.current?.select();if(document.execCommand('copy')) { setCopied(true);setNotice(en?'Invitation link copied.':'निमंत्रण लिंक कॉपी हुआ।') } else setNotice(en?'Select and copy the link below.':'नीचे दिया गया लिंक चुनें और कॉपी करें।')}
  }
  async function shareNative(){try {await navigator.share({title,url})}catch(e){if((e as Error).name!=='AbortError')setNotice(en?'Please use the copy link option.':'कृपया लिंक कॉपी करें।')}}
  return <dialog ref={ref} aria-labelledby="share-title" onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
    <div className="share-card"><button className="close icon" aria-label={en?'Close':'बंद करें'} onClick={close}><X size={19}/></button><Seal small/>
      <h2 id="share-title">{en?'Share the invitation':'निमंत्रण साझा करें'}</h2><p>{title}</p>
      {validUrl(url)?<><a className="btn teal" href={'https://wa.me/?text='+encodeURIComponent(title+'\n'+url)} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/>WhatsApp</a>
      {typeof navigator.share==='function'&&<button className="btn pale" onClick={shareNative}><Share2 size={16}/>{en?'Share via device':'अन्य विकल्प'}</button>}
      <button className="btn pale" onClick={copy}>{copied?<Check size={16}/>:<Copy size={16}/>} {en?'Copy invitation link':'निमंत्रण लिंक कॉपी करें'}</button>
      <label className="url-input"><LinkIcon size={16}/><input ref={input} value={url} aria-label={en?'Invitation link':'निमंत्रण लिंक'} readOnly onFocus={e=>e.target.select()}/></label>
      <p role="status" className="notice">{notice}</p></>:<p>{en?'Open the published invitation to share its link.':'लिंक साझा करने के लिए प्रकाशित निमंत्रण खोलें।'}</p>}
    </div></dialog>
}

function App() {
  const [lang,setLang]=useState<Lang>(()=>getPref(true,'nv-language')==='hi'?'hi':'en')
  const [opened,setOpened]=useState(()=>getPref(false,key)==='open')
  const [opening,setOpening]=useState(false), [share,setShare]=useState(false)
  const [music,setMusic]=useState(false), [pending,setPending]=useState(false), [audioError,setAudioError]=useState(false)
  const [fall,setFall]=useState(false)
  const stopper=useRef<null | (()=>void)>(null), timer=useRef<number|undefined>(undefined), petalTimer=useRef<number|undefined>(undefined)
  const audioTicket=useRef(0), heroTitle=useRef<HTMLHeadingElement>(null)
  const en=lang==='en', t=(a:string,b:string)=>en?a:b
  const venue=w.venue, city=[venue.city[lang],venue.state[lang]].join(', ')
  const changeLanguage=(value:Lang)=>{setLang(value);setPref(true,'nv-language',value)}
  useEffect(()=>{document.documentElement.lang=lang},[lang])
  useEffect(()=>()=>{
    audioTicket.current++;stopper.current?.();clearTimeout(timer.current);clearTimeout(petalTimer.current)
  },[])
  useEffect(()=>{
    const quiet=()=>{if(document.hidden){audioTicket.current++;stopper.current?.();stopper.current=null;setMusic(false);setPending(false)}}
    document.addEventListener('visibilitychange',quiet);return()=>document.removeEventListener('visibilitychange',quiet)
  },[])
  useEffect(()=>{
    if(!opened||matchMedia('(prefers-reduced-motion: reduce)').matches||!window.IntersectionObserver)return
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){reveal(entry.target);observer.unobserve(entry.target)}}),{threshold:.08})
    document.querySelectorAll('.page-section').forEach(el=>observer.observe(el))
    return()=>observer.disconnect()
  },[opened])
  function open(skip:boolean) {
    if(opening)return
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finish=()=>{setOpened(true);setOpening(false);setPref(false,key,'open');window.scrollTo({top:0,behavior:'instant'});requestAnimationFrame(()=>heroTitle.current?.focus({preventScroll:true}))}
    if(skip||reduce){finish();return}
    setOpening(true);setFall(true);timer.current=window.setTimeout(finish,1050)
    petalTimer.current=window.setTimeout(()=>setFall(false),2800)
  }
  async function toggleMusic() {
    if(pending)return
    if(stopper.current){stopper.current();stopper.current=null;setMusic(false);return}
    setPending(true);setAudioError(false);const ticket=++audioTicket.current
    try {const stop=await startMusic(w.music.file?asset(w.music.file):null,w.music.volume)
      if(ticket!==audioTicket.current){stop();return}stopper.current=stop;setMusic(true)
    }catch {if(ticket===audioTicket.current)setAudioError(true)} finally {if(ticket===audioTicket.current)setPending(false)}
  }
  function addCalendar() {
    const href=URL.createObjectURL(new Blob([calendar(w,lang)],{type:'text/calendar;charset=utf-8'}))
    const a=document.createElement('a');a.href=href;a.download='wedding-'+w.date+'.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),60000)
  }
  const venueLink=<a className="btn gold-btn" href={venue.directions} target="_blank" rel="noopener noreferrer"><MapPin size={17}/>{t('Get Directions — मार्ग देखें','मार्ग देखें — Get Directions')}<ExternalLink size={15}/></a>
  return <div className={'app '+(en?'en':'hi')}>
    <a className="skip-link" href={opened?'#hero':'#open'}>{t('Skip to invitation','निमंत्रण पर जाएँ')}</a>
    <header className="masthead"><div className="header-inner">
      <div className="brand"><Seal small/><div><strong>{w.groom.first[lang]} <em>&</em> {w.bride.first[lang]}</strong><span>{t('Wedding Invitation','विवाह निमंत्रण')}</span></div></div>
      {opened&&<nav aria-label={t('Invitation sections','निमंत्रण के भाग')}><a href="#invitation">{t('Invitation','निमंत्रण')}</a><a href="#couple">{t('The Couple','वर-वधू')}</a><a href="#venue">{t('Venue','विवाह स्थल')}</a></nav>}
      <div className="tools"><div className="languages" aria-label={t('Language','भाषा')}><button lang="en" aria-pressed={en} onClick={()=>changeLanguage('en')}>EN</button><button lang="hi" aria-pressed={!en} onClick={()=>changeLanguage('hi')}>हिंदी</button></div>
      {w.music.enabled&&<button aria-label={music?t('Pause music','संगीत रोकें'):t('Play music','संगीत चलाएँ')} aria-pressed={music} disabled={pending} className="icon music" onClick={toggleMusic} title={music?t('Pause music','संगीत रोकें'):t('Play music','संगीत चलाएँ')}>{music?<Pause size={17}/>:<Music2 size={17}/>}</button>}</div>
    </div></header>
    {audioError&&<p role="status" className="audio-error">{t('Music is unavailable in this browser.','इस ब्राउज़र में संगीत उपलब्ध नहीं है।')}</p>}
    {!opened?<main className={'cover-wrap '+(opening?'opening':'')}>
      <div className="cover-stage">
        <div className="door left" aria-hidden="true"/><div className="door right" aria-hidden="true"/>
        <div className="cover-copy">
          <p className="invocation" lang="hi">॥ श्री गणेशाय नमः ॥</p>
          <Seal/><p className="kicker">{t('A Royal Wedding Invitation','एक राजसी विवाह निमंत्रण')}</p>
          <h1 className="cover-names"><span>{w.groom.first[lang]}</span><em><i/>&<i/></em><span>{w.bride.first[lang]}</span></h1>
          <div className="cover-date"><span/>{formatDate(lang)}<span/></div>
          <button id="open" className="btn open-btn" onClick={()=>open(false)} disabled={opening}><Flower2 size={17}/>{t('Open Invitation','निमंत्रण खोलें')}<b>—</b><span lang={en?'hi':'en'}>{t('शुभ विवाह','Open Invitation')}</span><ArrowRight size={16}/></button>
        </div>
      </div>
      <div className="cover-foot"><span><MapPin size={15}/>{city}</span><button onClick={()=>open(true)} disabled={opening}>{t('Skip intro','सीधे निमंत्रण देखें')} <ArrowRight size={15}/></button></div>
    </main>:<main id="hero">
      <section className="hero"><Art name="floral-corner" className="corner c-left"/><Art name="floral-corner" className="corner c-right"/><div className="hero-body"><Seal/><p className="mantra" lang="hi">॥ श्री गणेशाय नमः ॥</p><p className="shubh" lang="hi">शुभ विवाह</p>
      <p className="kicker">{t('Together with their families','अपने परिवारों के साथ')}</p><h1 tabIndex={-1} ref={heroTitle}>{w.bride.first[lang]} <em>&</em> {w.groom.first[lang]}</h1><p className="union" lang={en?'hi':'en'}>{en?w.bride.first.hi+' संग '+w.groom.first.hi:w.bride.first.en+' & '+w.groom.first.en}</p><Ornament/>
      <p className="hero-date">{formatDate(lang,w.date,true)}</p><p className="hero-location">{city}</p><a className="round-down" href="#invitation" aria-label={t('Read the invitation','निमंत्रण पढ़ें')}><ChevronDown size={19}/></a>
      </div><div className="hero-bird hb-left"><Art name="peacock"/></div><div className="hero-bird hb-right"><Art name="peacock"/></div><div className="hanging h-left"><Art name="pendant"/></div><div className="hanging h-right"><Art name="pendant"/></div></section>
      <Invitation lang={lang}/>
      <section className="page-section couple" id="couple"><p className="kicker">{t('वर एवं वधू','The bride & groom')}</p><h2>{t('The Bride & Groom','वर एवं वधू')}</h2><div className="portrait-pair">{([['bride',w.bride],['groom',w.groom]] as const).map(([role,p])=><figure key={role}><div className="portrait"><picture>{p.portrait.avif&&<source type="image/avif" srcSet={asset(p.portrait.avif)}/>}<img src={asset(p.portrait.src)} loading="lazy" width="360" height="360" alt={role==='bride'?t('Bride portrait','वधू का चित्र'):t('Groom portrait','वर का चित्र')}/></picture></div><figcaption><span className="kicker">{role==='bride'?t('The Bride','वधू'):t('The Groom','वर')}</span><h3>{p.full[lang]}</h3><p>{role==='bride'?t('Daughter of ','सुपुत्री '):t('Son of ','सुपुत्र ')}{p.parents[lang]}</p></figcaption></figure>)}</div></section>
      <Countdown lang={lang}/><Itinerary lang={lang}/>
      <section id="venue" className="venue page-section"><Art name="chhatri" className="venue-art"/><Art name="elephant" className="elephant el-left"/><Art name="elephant" className="elephant el-right"/><p className="kicker">{t('Wedding Venue','विवाह स्थल')}</p><h2>{venue.name[lang]}</h2><p>{city}, {venue.country[lang]}</p><div className="venue-date"><CalendarDays size={16}/>{formatDate(lang,w.date,true)}{w.time?' · '+w.time+' IST':''}</div><div className="actions">{venueLink}<button className="btn pale" onClick={addCalendar}><CalendarDays size={17}/>{t('Add to Calendar','कैलेंडर में जोड़ें')}</button></div></section>
      <GuestExtras lang={lang}/>
      <section className="blessings page-section"><Art name="mandap" className="mandap"/><p className="blessing-hi" lang="hi">आपकी उपस्थिति ही हमारा सबसे बड़ा उपहार है।</p><h2>{t('Your presence and blessings are our most precious gifts.','आपके स्नेह और आशीर्वाद की प्रतीक्षा है।')}</h2><p>{t('We look forward to celebrating this beautiful occasion with you.','इस मंगल अवसर को आपके साथ मनाने की हमें प्रतीक्षा है।')}</p><Ornament/><p className="signature">{t('With warm regards','सादर') }<strong>{w.families[lang]}</strong></p><p lang="hi">सपरिवार सादर आमंत्रित</p><button className="btn gold-btn" onClick={()=>setShare(true)}><Share2 size={16}/>{t('Share invitation','निमंत्रण साझा करें')}</button></section>
      <footer className="footer"><span>{w.groom.first[lang]} & {w.bride.first[lang]} <b>·</b> {w.date.split('-').reverse().join('.')}</span><a href="#hero">{t('Back to top','ऊपर जाएँ')} <ArrowUp size={14}/></a></footer>
    </main>}
    {fall&&<Petals/>}{share&&<Share lang={lang} close={()=>setShare(false)}/>}
  </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
