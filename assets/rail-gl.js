/* Startseite, Bildleiste (Computer): Bilder werden per WebGL gezeichnet.
   Beim Ziehen neigen und krümmen sich die Bilder mit der Geschwindigkeit, die Farben trennen sich minimal,
   jedes Bild verschiebt sich leicht in seinem Rahmen (Tiefe). Klick öffnet das Bild gross.
   Die normalen Bilder und Beschriftungen bleiben im Dokument (Layout, Suchmaschinen, Auto-Lauf, Tasten).
   Ohne WebGL, auf Touch-Geräten, bei "weniger Bewegung" oder unter 1100 px bleibt alles wie bisher. */
(function(){
  var g=document.querySelector('.hero-rail'); if(!g) return;
  var r=g.querySelector('.rail'), stage=g.querySelector('.rail-stage'); if(!r||!stage) return;
  var mq=window.matchMedia;
  if(!mq||!mq('(min-width:1100px)').matches||!mq('(hover:hover) and (pointer:fine)').matches||mq('(prefers-reduced-motion: reduce)').matches) return;
  var cv=document.createElement('canvas'); cv.className='rail-gl'; cv.setAttribute('aria-hidden','true');
  var gl=cv.getContext('webgl',{premultipliedAlpha:true,antialias:true}); if(!gl) return;
  stage.insertBefore(cv,stage.firstChild);

  var VS='attribute vec2 aUv;uniform vec2 uRes;uniform vec4 uRect;uniform float uBend;uniform float uSkew;varying vec2 vUv;'+
  'void main(){vec2 p=uRect.xy+aUv*uRect.zw;float cx=(p.x-uRes.x*.5)/uRes.x;p.y+=cx*cx*uBend*4.0;p.y+=(aUv.x-.5)*uSkew;'+
  'gl_Position=vec4(p.x/uRes.x*2.0-1.0,1.0-p.y/uRes.y*2.0,0.0,1.0);vUv=aUv;}';
  var FS='precision mediump float;uniform sampler2D uTex;uniform vec2 uImg;uniform vec2 uSize;uniform float uVel;uniform float uPar;uniform float uHover;varying vec2 vUv;'+
  'void main(){float ra=uSize.x/uSize.y,ia=uImg.x/uImg.y;vec2 s=ra>ia?vec2(1.0,ia/ra):vec2(ra/ia,1.0);vec2 uv=(vUv-.5)*s+.5;'+
  'float z=1.0/(1.1+uHover*.05);uv=(uv-.5)*z+.5;uv.x+=uPar;float ca=uVel*.0004;'+
  'vec3 c=vec3(texture2D(uTex,uv+vec2(ca,0.)).r,texture2D(uTex,uv).g,texture2D(uTex,uv-vec2(ca,0.)).b);'+
  'c*=.94+.06*uHover;float e=min(min(vUv.x,1.0-vUv.x),min(vUv.y,1.0-vUv.y));c+=vec3(.89,.76,.39)*(1.0-smoothstep(.0,.006,e))*.3*uHover;'+
  'gl_FragColor=vec4(c,1.0);}';
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) {cv.remove();return;}
  gl.useProgram(pr);
  var U={};['uRes','uRect','uBend','uSkew','uTex','uImg','uSize','uVel','uPar','uHover'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n);});
  var NX=24,NY=12,uvs=[],idx=[],i,j;
  for(j=0;j<=NY;j++)for(i=0;i<=NX;i++)uvs.push(i/NX,j/NY);
  for(j=0;j<NY;j++)for(i=0;i<NX;i++){var a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;idx.push(a,b,c,b,d,c);}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(uvs),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
  var loc=gl.getAttribLocation(pr,'aUv');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);

  var tex={};                     /* Bild-Adresse -> Textur */
  function load(img){
    var src=img.currentSrc||img.src; if(!src||tex[src]) return;
    tex[src]={t:null,w:1,h:1};
    var im=new Image();
    im.onload=function(){
      var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      tex[src].t=t;tex[src].w=im.naturalWidth;tex[src].h=im.naturalHeight;
      if(!document.documentElement.classList.contains('gl-on')) document.documentElement.classList.add('gl-on');
    };
    im.src=src;
  }
  function cards(){return [].filter.call(r.querySelectorAll('.card:not(.poster-card)'),function(c){return c.offsetParent!==null;});}
  function refresh(){cards().forEach(function(c){var im=c.querySelector('img');if(im){im.loading='eager';load(im);if(!im.__gl){im.__gl=1;im.addEventListener('load',refresh);}}});}
  refresh(); new MutationObserver(refresh).observe(r,{childList:true});

  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  var M=70,dpr=1,cw=0,chh=0,inView=false,vis=0,lastSL=r.scrollLeft;
  function clamp(a,lo,hi){return Math.max(lo,Math.min(hi,a));}
  function place(){
    var sr=stage.getBoundingClientRect(),rr=r.getBoundingClientRect();
    cv.style.left=(rr.left-sr.left)+'px';cv.style.top=(rr.top-sr.top-M)+'px';cv.style.width=rr.width+'px';cv.style.height=(rr.height+2*M)+'px';
    dpr=Math.min(2,window.devicePixelRatio||1);
    var w=Math.round(rr.width*dpr),h=Math.round((rr.height+2*M)*dpr);
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h);}
    cw=rr.width;chh=rr.height+2*M;return rr;
  }

  /* Ziehen mit Trägheit */
  var v=0,drag=false,lastX=0,moved=0,mx=-1e4,my=-1e4,user=false,settle=0,hover=false;
  var cur=document.createElement('div');cur.className='rail-cur';cur.innerHTML='<span>ZIEHEN</span>';document.body.appendChild(cur);
  r.addEventListener('pointerenter',function(){hover=true;});
  r.addEventListener('pointerleave',function(){hover=false;cur.classList.remove('on');});
  r.addEventListener('pointerdown',function(e){if(e.button)return;drag=true;user=true;lastX=e.clientX;moved=0;v=0;cancelAnimationFrame(settle);cur.classList.add('down');});
  addEventListener('pointermove',function(e){
    mx=e.clientX;my=e.clientY;cur.style.transform='translate3d('+mx+'px,'+my+'px,0)';
    if(!drag)return;var dx=e.clientX-lastX;lastX=e.clientX;moved+=Math.abs(dx);
    var before=r.scrollLeft;r.scrollLeft=before-dx;v=v*.4+(r.scrollLeft-before)*1.0*.6;
  });
  addEventListener('pointerup',function(e){
    if(!drag)return;drag=false;cur.classList.remove('down');
    if(moved<6){var c=cardAt(e.clientX,e.clientY);if(c)openBig(c);}
  });
  r.addEventListener('wheel',function(e){
    if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;      /* senkrechtes Scrollen bleibt für die Seite */
    e.preventDefault();user=true;cancelAnimationFrame(settle);v=clamp(v+e.deltaX*.22,-45,45);
  },{passive:false});
  r.addEventListener('dragstart',function(e){e.preventDefault();});
  function cardAt(x,y){var l=cards();for(var k=0;k<l.length;k++){var b=l[k].getBoundingClientRect();if(x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom){var rr=r.getBoundingClientRect();if(x>=rr.left&&x<=rr.right)return l[k];}}return null;}
  function settleTo(){
    var l=cards(),rr=r.getBoundingClientRect(),pl=parseFloat(getComputedStyle(r).scrollPaddingLeft)||0,best=null,bd=1e9;
    l.forEach(function(c){var d=c.getBoundingClientRect().left-rr.left-pl;if(Math.abs(d)<Math.abs(bd)){bd=d;best=c;}});
    if(best===null||Math.abs(bd)<2)return;
    var from=r.scrollLeft,t0=null,dur=520;
    function f(t){if(t0===null)t0=t;var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);r.scrollLeft=from+bd*e;if(p<1)settle=requestAnimationFrame(f);}
    settle=requestAnimationFrame(f);
  }

  /* Grosse Ansicht */
  var big=null;
  function openBig(c){
    if(big)return;var im=c.querySelector('img'),b=c.getBoundingClientRect(),cap=c.querySelector('figcaption');
    var o=document.createElement('div');o.className='rail-big';
    var H=innerHeight*.8,W=H*.8,x=(innerWidth-W)/2,y=(innerHeight-H)/2-8;
    o.innerHTML='<img alt="" src="'+(im.currentSrc||im.src)+'"><div class="rb-cap">'+(cap?cap.innerHTML:'')+'</div><button type="button" class="rb-x" aria-label="Schliessen">SCHLIESSEN ✕</button>';
    document.body.appendChild(o);var bi=o.querySelector('img');
    bi.style.cssText='left:'+b.left+'px;top:'+b.top+'px;width:'+b.width+'px;height:'+b.height+'px';
    big={o:o,bi:bi,c:c};bi.getBoundingClientRect();
    requestAnimationFrame(function(){o.classList.add('open');bi.style.cssText='left:'+x+'px;top:'+y+'px;width:'+W+'px;height:'+H+'px';});
    o.addEventListener('click',closeBig);
  }
  function closeBig(){
    if(!big)return;var o=big.o,bi=big.bi,c=big.c,b=c.getBoundingClientRect();big=null;
    bi.style.cssText='left:'+b.left+'px;top:'+b.top+'px;width:'+b.width+'px;height:'+b.height+'px';o.classList.remove('open');
    setTimeout(function(){o.remove();},520);
  }
  addEventListener('keydown',function(e){if(e.key==='Escape')closeBig();});

  if('IntersectionObserver' in window) new IntersectionObserver(function(es){inView=es[0].isIntersecting;},{threshold:0}).observe(stage); else inView=true;
  var hv=new WeakMap();
  function frame(){
    requestAnimationFrame(frame);
    if(!inView||document.hidden)return;
    /* Trägheit */
    if(!drag&&v!==0){var b0=r.scrollLeft;r.scrollLeft=b0+v;if(r.scrollLeft===b0&&Math.abs(v)>.2)v=0;v*=.945;
      if(Math.abs(v)<.35){v=0;if(user){user=false;settle=requestAnimationFrame(function(){settleTo();});}}}
    var sl=r.scrollLeft,dl=sl-lastSL;lastSL=sl;if(Math.abs(dl)>400)dl=0;
    vis+=(dl-vis)*.2;if(Math.abs(vis)<.02)vis=0;
    var rr=place();var cx0=rr.left,cy0=rr.top-M;
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.uRes,cw,chh);
    gl.uniform1f(U.uBend,clamp(vis*.9,-50,50));gl.uniform1f(U.uSkew,clamp(vis*1.1,-38,38));gl.uniform1f(U.uVel,vis);
    var over=cardAt(mx,my);cur.classList.toggle('on',!!over&&hover&&!drag&&!big);
    cards().forEach(function(c){
      var im=c.querySelector('img');if(!im)return;var T=tex[im.currentSrc||im.src];if(!T){load(im);return;}if(!T.t)return;
      var b=c.getBoundingClientRect();if(b.right<rr.left-20||b.left>rr.right+20)return;
      var h=hv.get(c)||0;h+=(((c===over&&!big)?1:0)-h)*.12;hv.set(c,h);
      var x=b.left-cx0,y=b.top-cy0,w=b.width,hh=b.height;
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T.t);gl.uniform1i(U.uTex,0);
      gl.uniform4f(U.uRect,x,y,w,hh);gl.uniform2f(U.uSize,w,hh);gl.uniform2f(U.uImg,T.w,T.h);
      gl.uniform1f(U.uPar,clamp(-((b.left+w/2)-(rr.left+rr.width/2))/rr.width*.1,-.07,.07));gl.uniform1f(U.uHover,h);
      gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
    });
  }
  cv.addEventListener('webglcontextlost',function(e){e.preventDefault();document.documentElement.classList.remove('gl-on');});
  requestAnimationFrame(frame);
})();
