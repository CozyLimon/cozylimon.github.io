(() => {
  const canvas = document.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let width, height, flakes, last, frame, elapsed = 0;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 1.5);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    flakes = Array.from({length: Math.min(140, Math.ceil(width*height/7700))}, () => ({
      x: Math.random()*width, y: Math.random()*height, r: .65+Math.random()*1.7
    }));
  }
  function dot(x,y,r,color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
  }
  function shape(color,...points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for(let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.fill();
  }
  function plow(x,scale) {
    ctx.save();
    ctx.translate(x,height-3);
    ctx.scale(scale,scale);
    const dark = "#112734";
    // Кабина, кузов, стекло и маячок
    shape(dark,-75,-15,-17,-15,-12,-6,-73,-6);
    shape("#d76a32",-74,-28,-48,-28,-46,-15,-71,-15);
    shape("#ffac48",-48,-37,-28,-37,-21,-22,-14,-21,-14,-12,-48,-12);
    shape(dark,-44,-34,-30,-34,-25,-23,-44,-23);
    shape("#99d3dc",-42,-33,-31,-33,-28,-25,-42,-25);
    shape("#fff",-76,-30,-50,-30,-49,-27,-75,-27);
    shape("#efffff",-51,-40,-27,-40,-25,-37,-51,-37);
    dot(-39,-43,3,"#ffab30");
    dot(-39,-43,5+3*Math.sin(elapsed*10),"#ffb54155");
    dot(-15,-18,2.4,"#fff4ba");
    for(const axle of [-61,-30]) {
      dot(axle,-7,8,dark);
      dot(axle,-7,4,"#a4bbc8");
      dot(axle+2*Math.cos(x/7),-7+2*Math.sin(x/7),1.2,dark);
    }
    shape("#9bbdc9",-19,-10,-6,-10,-6,-5,-19,-5);
    shape("#ed7644",-12,-18,-6,-19,1,-1,-9,0);
    shape("#e5faff",-9,-2,1,-3,3,0,-9,1);
    dot(7,-7,9,"#d1e8f4");
    dot(15,-5,7,"#f7ffff");
    for(let i=0;i<10;i++) {
      const t=(elapsed*1.6+i/10)%1;
      dot(4+32*t,-12-(12+i%4*3)*Math.sin(t*3.14),2-t,"#effaff");
    }
    ctx.restore();
  }
  function draw(now) {
    frame = requestAnimationFrame(draw);
    if(now-last < 31) return;
    const dt = Math.min(.09,(now-last)/1000);
    elapsed += dt;
    last = now;
    ctx.clearRect(0,0,width,height);
    for(const f of flakes) {
      f.y += dt*(16+f.r*20);
      f.x += dt*(6+10*Math.sin(elapsed*.6+f.y/85));
      if(f.y>height+3) {f.y=-3; f.x=Math.random()*width}
      if(f.x>width+3) f.x=-3;
      dot(f.x,f.y,f.r,f.r>2?"#ffffffa6":"#edfaff70");
    }
    const duration = Math.max(6,width/125);
    const period = 28+duration;
    const phase = elapsed%period;
    const blade = (phase-28)/duration*(width+140)-40;
    // Сугроб растёт с момента последнего прохода отвала в каждой точке.
    for(const layer of [0,1]) {
      ctx.beginPath();
      ctx.moveTo(0,height);
      for(let x=0;x<width+6;x+=5) {
        const age=(phase+period-28-duration*(x+40)/(width+140))%period;
        const depth=2+Math.min(1,age/28)*(13-5*layer+3*Math.sin(x/41+layer)+2*Math.cos(x/17));
        ctx.lineTo(x,height-depth);
      }
      ctx.lineTo(width,height);
      ctx.fillStyle=layer?"#effaff":"#b9dbe9";
      ctx.fill();
    }
    if(phase>=28) plow(blade,width<600?.8:1);
  }
  function start() {
    cancelAnimationFrame(frame);
    if(document.hidden || reduced.matches) return;
    resize();
    last=performance.now();
    frame=requestAnimationFrame(draw);
  }
  document.addEventListener("visibilitychange",start);
  reduced.addEventListener("change",start);
  window.addEventListener("resize",resize);
  start();
})();
