/* itinerary route map (Leaflet + CARTO Voyager tiles); falls back to nothing if Leaflet is blocked */
(function(){
  function init(){
    var el=document.getElementById('map'); if(!el||!window.L) return;
    var pts=[]; try{pts=JSON.parse(el.getAttribute('data-pts')||'[]');}catch(e){}
    if(!pts.length){el.style.display='none';return;}
    var m=L.map(el,{scrollWheelZoom:false,zoomControl:true,attributionControl:true});
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:12,attribution:'Tiles &copy; Esri'}).addTo(m);
    var ll=pts.map(function(p){return [p[1],p[2]];});
    L.polyline(ll,{color:'#5b5bd6',weight:2.5,opacity:.9}).addTo(m);
    var lab={};
    pts.forEach(function(p,i){
      if(lab[p[0]]) return; lab[p[0]]=1;
      L.circleMarker([p[1],p[2]],{radius:7,color:'#fff',weight:2,fillColor:'#5b5bd6',fillOpacity:1}).addTo(m)
       .bindTooltip(p[0],{permanent:true,direction:i%2?'left':'right',className:'mtip',offset:[i%2?-8:8,0]});
    });
    if(ll.length===1) m.setView(ll[0],8); else m.fitBounds(ll,{padding:[48,48],maxZoom:9});
  }
  if(document.readyState==='complete') init(); else window.addEventListener('load',init);
})();
