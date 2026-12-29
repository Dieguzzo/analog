
// =====================================================================
// part 27. Battery: a home screen is on all day. While you touch it (and for 3 seconds after),
// during transitions and gestures it draws at 60 frames a second; standing still, at 20.
// Pixel art at 20 fps looks the same, the phone works three times less.
// =====================================================================
{const raf=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=function(cb){
    if(cb===frame){const t=performance.now()/1000,busy=S.trans||P||(t-(S.lastIn||0))<3||(typeof HGR!=='undefined'&&HGR.src)||(MS&&(MS.mode==='drag'||MS.mode==='flip'||Math.abs((MS.drawerTarget||0)-(MS.drawer||0))>0.01));
      if(!busy)return setTimeout(()=>raf(cb),33);}
    return raf(cb);};}
