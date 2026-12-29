
// =====================================================================
// part 14. Gestures people already know (Jakob's law): swipe the letters, swipe from the left edge to go back
// =====================================================================
// letters: the paper follows the finger; let go past a third of the way and the next (or the previous) one slides in.
// A tap still works: on "Apri" it opens, elsewhere it goes to the next one, on the dots it jumps there, outside it closes.
cv.addEventListener('pointermove',e=>{if(!(S.view==='door'&&DOOR.mail&&ANDROID&&NOTI.drag&&P))return;const [x]=toInt(e);NOTI.dx=x-P.x0;});
{const _du=doorUp;doorUp=function(x,y,t,tap){
  if(DOOR.mail&&ANDROID&&NOTI.drag){NOTI.drag=false;const dx=P?x-P.x0:0,dy=P?y-P.y0:0,n=NOTI.list.length;
    if(n>1&&Math.abs(dx)>28&&Math.abs(dx)>Math.abs(dy)){const d=dx<0?1:-1;NOTI.i=((NOTI.i%n)+d+n)%n;NOTI.dx=dx<0?150:-150;SFX.click();buzz(6);UI.seen.peepnext=true;return;}
    NOTI.dx=0;if(!tap)return;
    const N=Math.min(n,12);if(N>1&&y>=262+4&&y<=262+16){const i=Math.round((x-(90-N*4))/8);if(i>=0&&i<N){NOTI.i=i;SFX.click();}return;}
    if(!tapLetter(x,y))DOOR.mail=false;return;}
  _du(x,y,t,tap);};}
// hint for letters: say that you can swipe
{const _ht=hintText;hintText=function(t){if(S.view==='door'&&DOOR.mail&&ANDROID&&!S.trans){if(!NOTI.access)return null;if(NOTI.list.length>1&&(!UI.seen.peepnext||idleFor(t)>12))return 'Scorri per la prossima lettera, Apri per leggerla';return NOTI.list.length?null:'Tocca fuori per chiudere';}return _ht(t);};}
// back: swipe in from the left edge, like on the phone
cv.addEventListener('pointermove',e=>{if(!P||P.edgeBack)return;const [x,y]=toInt(e);if(P.x0<12&&x-P.x0>46&&Math.abs(y-P.y0)<40&&backVisible()){P.edgeBack=true;goBack();}});
