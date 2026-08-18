const progress=document.getElementById('scrollProgress');
const cursorGlow=document.getElementById('cursorGlow');
const menuBtn=document.getElementById('menuBtn');
const mobileMenu=document.getElementById('mobileMenu');

function scrollProgress(){
  const max=document.documentElement.scrollHeight-window.innerHeight;
  progress.style.width=`${max>0?(window.scrollY/max)*100:0}%`;
}
window.addEventListener('scroll',scrollProgress,{passive:true});scrollProgress();

window.addEventListener('mousemove',(e)=>{
  cursorGlow.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;
},{passive:true});

const revealObserver=new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
},{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>revealObserver.observe(el));

const counters=document.querySelectorAll('[data-count]');
const counterObserver=new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    const el=entry.target, target=Number(el.dataset.count);
    let start=0; const duration=1200; const startTime=performance.now();
    const tick=(now)=>{
      const p=Math.min((now-startTime)/duration,1);
      const eased=1-Math.pow(1-p,3);
      el.textContent=Math.round(start+(target-start)*eased);
      if(p<1)requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    counterObserver.unobserve(el);
  });
},{threshold:.65});
counters.forEach(el=>counterObserver.observe(el));

document.querySelectorAll('.magnetic').forEach(el=>{
  el.addEventListener('mousemove',(e)=>{
    const r=el.getBoundingClientRect();
    const x=(e.clientX-(r.left+r.width/2))*0.12;
    const y=(e.clientY-(r.top+r.height/2))*0.12;
    el.style.transform=`translate(${x}px,${y}px)`;
  });
  el.addEventListener('mouseleave',()=>el.style.transform='');
});

document.querySelectorAll('.tilt').forEach(el=>{
  const strength=Number(el.dataset.tilt||3);
  el.addEventListener('mousemove',(e)=>{
    const r=el.getBoundingClientRect();
    const x=((e.clientX-r.left)/r.width-.5)*strength;
    const y=((e.clientY-r.top)/r.height-.5)*strength;
    el.style.transform=`perspective(900px) rotateX(${-y}deg) rotateY(${x}deg) translateY(-2px)`;
  });
  el.addEventListener('mouseleave',()=>el.style.transform='');
});

menuBtn?.addEventListener('click',()=>mobileMenu.classList.toggle('open'));
mobileMenu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>mobileMenu.classList.remove('open')));

document.querySelectorAll('[data-carousel]').forEach(carousel=>{
  const track=carousel.querySelector('.carousel-track');
  const slides=[...carousel.querySelectorAll('.carousel-slide')];
  const dots=carousel.querySelector('.carousel-dots');
  const previous=carousel.querySelector('.carousel-prev');
  const next=carousel.querySelector('.carousel-next');
  let current=0;
  let touchStart=0;

  slides.forEach((_,index)=>{
    const dot=document.createElement('button');
    dot.type='button';
    dot.className=`carousel-dot${index===0?' active':''}`;
    dot.setAttribute('aria-label',`Mostrar imagen ${index+1}`);
    dot.addEventListener('click',()=>goTo(index));
    dots.appendChild(dot);
  });

  function goTo(index){
    current=(index+slides.length)%slides.length;
    track.style.transform=`translateX(-${current*100}%)`;
    dots.querySelectorAll('.carousel-dot').forEach((dot,dotIndex)=>{
      dot.classList.toggle('active',dotIndex===current);
    });
  }

  previous.addEventListener('click',()=>goTo(current-1));
  next.addEventListener('click',()=>goTo(current+1));
  carousel.addEventListener('keydown',(event)=>{
    if(event.key==='ArrowLeft')goTo(current-1);
    if(event.key==='ArrowRight')goTo(current+1);
  });
  carousel.addEventListener('touchstart',(event)=>{touchStart=event.changedTouches[0].clientX},{passive:true});
  carousel.addEventListener('touchend',(event)=>{
    const distance=event.changedTouches[0].clientX-touchStart;
    if(Math.abs(distance)>40)goTo(current+(distance<0?1:-1));
  },{passive:true});
});

document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',(e)=>{
    const target=document.querySelector(a.getAttribute('href'));
    if(target){
      e.preventDefault();
      target.scrollIntoView({behavior:'smooth',block:'start'});
    }
  });
});
