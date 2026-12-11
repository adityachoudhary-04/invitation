import { defineConfig } from 'vite'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
const require = createRequire(import.meta.url)
const config = JSON.parse(readFileSync(new URL('./src/wedding.json', import.meta.url), 'utf8'))
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const date = new Intl.DateTimeFormat('en-GB', {dateStyle:'long', timeZone:'UTC'}).format(new Date(config.date+'T12:00:00Z'))
const title = config.groom.first.en+' Weds '+config.bride.first.en+' | '+date
const description = 'Join us in celebrating the auspicious wedding of '+config.groom.first.en+' and '+config.bride.first.en+' at '+config.venue.name.en+', '+config.venue.city.en+', '+config.venue.state.en+'.'
const origin = config.site.publicUrl || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL+'/' : process.env.URL || '')
const image = origin ? new URL(config.site.socialImage, origin.replace(/\/?$/, '/')).href : './'+config.site.socialImage
let motion
try { motion = require.resolve('framer-motion/dom') } catch { /* Offline builds use native Web Animations. */ }
export default defineConfig({
  base:'./',
  server:{watch:{ignored:['**/.qa/**']}},
  esbuild:{jsx:'automatic'},
  plugins:[{
    name:'wedding-invitation',
    resolveId(id) { if(id === 'virtual:paper-motion') return '\0paper-motion' },
    load(id) { if(id === '\0paper-motion') return motion
      ? "import {animate} from 'framer-motion/dom'; export function reveal(el){ return animate(el,{opacity:[0,1],y:[12,0]},{duration:.6,ease:'easeOut'}) }"
      : "export function reveal(el){ el.animate?.([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:600,easing:'ease-out'}) }" },
    transformIndexHtml(html) {
      return html.replaceAll('__TITLE__',escape(title)).replaceAll('__DESCRIPTION__',escape(description))
        .replace('__ROBOTS__',config.site.allowIndexing?'index,follow':'noindex,nofollow,noarchive')
        .replace('__SOCIAL_IMAGE__',escape(image)).replace('__FAVICON__',escape(config.site.favicon))
        .replace('__CANONICAL__',origin ? '<meta property="og:url" content="'+escape(origin)+'"><link rel="canonical" href="'+escape(origin)+'">' : '')
    }
  }]
})
