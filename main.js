import {initParticles} from './particles.js';
import {initContactForm} from './form.js';
const menu=document.querySelector('.menu-toggle');const nav=document.querySelector('.primary-nav');
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');nav.classList.toggle('is-open',open);});
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label','Open navigation');nav.classList.remove('is-open');}));
document.querySelector('#year').textContent=new Date().getFullYear();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduced){const revealTargets=document.querySelectorAll('.intro-grid,.principles article,.section-heading,.solution-row,.approach-steps article,.training-grid>div,.contact-grid>div');revealTargets.forEach(el=>el.classList.add('reveal'));const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.15});revealTargets.forEach(el=>observer.observe(el));}
const canvas=document.querySelector('#particle-canvas');if(canvas)initParticles(canvas,document.querySelector('#particle-stage'),reduced);
initContactForm();
