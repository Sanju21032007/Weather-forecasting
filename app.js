const API = '/api/weather';
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function loadWeather(kind){
 const input=document.getElementById('city-'+kind), target=document.getElementById('result-'+kind);
 const city=input.value.trim(); if(!city){target.innerHTML='<div class="error-box">Please enter a city name.</div>';return;}
 target.innerHTML='<div class="loading"><span class="spinner"></span> Fetching forecast data...</div>';
 const days=kind==='long'?16:7;
 try{
  const res=await fetch(`${API}?city=${encodeURIComponent(city)}&days=${days}`);
  const d=await res.json(); if(!res.ok) throw new Error(d.error||'Could not retrieve weather.');
  const c=d.current, daily=d.daily, hourly=d.hourly, place=d.place;
  const title=`${esc(place.name)}, ${esc(place.country||'')}`;
  let html='';
  if(kind==='live'){
   html=`<div class="panel live-result"><div><span class="pill green-pill">CURRENT CONDITIONS</span><h2>${title}</h2><div class="big-temp">${Math.round(c.temperature_2m)}°C</div><h3>${esc(c.description)}</h3></div><div class="metrics large"><div><span>Feels like</span><strong>${c.apparent_temperature}°C</strong></div><div><span>Humidity</span><strong>${c.relative_humidity_2m}%</strong></div><div><span>Wind</span><strong>${c.wind_speed_10m} km/h</strong></div><div><span>Rain now</span><strong>${c.precipitation} mm</strong></div></div></div>`;
  } else if(kind==='hourly'){
   const start=0; html=`<div class="panel"><h3>${title} · Next 24 hours</h3><div class="table-wrap"><table><tr><th>Time</th><th>Temperature</th><th>Rain chance</th><th>Wind</th></tr>${hourly.time.slice(start,start+24).map((t,i)=>`<tr><td>${t.slice(11,16)}</td><td>${hourly.temperature_2m[i]}°C</td><td>${hourly.precipitation_probability[i]??0}%</td><td>${hourly.wind_speed_10m[i]} km/h</td></tr>`).join('')}</table></div></div>`;
  } else if(kind==='daily'||kind==='long'){
   const n=kind==='long'?16:7;
   html=`<div class="panel"><div class="panel-top"><h3>${title}</h3><span class="pill ${kind==='long'?'red-pill':'green-pill'}">${n}-DAY OUTLOOK</span></div><div class="forecast-grid extended">${daily.time.slice(0,n).map((t,i)=>`<div class="forecast-card"><span>${t}</span><div class="mini-weather">${daily.weather_code[i]<3?'☀':daily.weather_code[i]>=51?'☂':'☁'}</div><strong>${Math.round(daily.temperature_2m_max[i])}°</strong><small>${Math.round(daily.temperature_2m_min[i])}°</small><small class="rain-label">Rain ${daily.precipitation_probability_max[i]??0}%</small></div>`).join('')}</div></div>${kind==='long'?'<div class="notice warning"><b>Confidence reminder</b> Days further into the forecast are more uncertain. Use this as planning guidance, not a guarantee.</div>':''}`;
  } else if(kind==='rain'){
   html=`<div class="panel"><h3>${title} · Rainfall outlook</h3><div class="rain-grid">${daily.time.slice(0,7).map((t,i)=>`<div class="rain-day"><span>${t.slice(5)}</span><strong>${daily.precipitation_sum[i]} mm</strong><div class="bar"><i style="width:${Math.min(100,daily.precipitation_probability_max[i]||0)}%"></i></div><small>${daily.precipitation_probability_max[i]??0}% chance</small></div>`).join('')}</div></div>`;
  } else if(kind==='analytics'){
   html=`<div class="panel"><h3>${title} · Temperature trend</h3><canvas id="weatherChart" height="110"></canvas></div><div class="grid two"><div class="panel"><span class="muted">WEEKLY HIGH</span><div class="big-temp">${Math.max(...daily.temperature_2m_max).toFixed(1)}°C</div></div><div class="panel"><span class="muted">WEEKLY LOW</span><div class="big-temp">${Math.min(...daily.temperature_2m_min).toFixed(1)}°C</div></div></div>`;
   target.innerHTML=html;
   new Chart(document.getElementById('weatherChart'),{type:'line',data:{labels:daily.time,datasets:[{label:'Maximum °C',data:daily.temperature_2m_max,borderColor:'#48df83',backgroundColor:'rgba(72,223,131,.1)',tension:.35},{label:'Minimum °C',data:daily.temperature_2m_min,borderColor:'#ff4d5a',backgroundColor:'rgba(255,77,90,.08)',tension:.35}]},options:{responsive:true,plugins:{legend:{labels:{color:'#dce4df'}}},scales:{x:{ticks:{color:'#8c9a93'},grid:{color:'#26332d'}},y:{ticks:{color:'#8c9a93'},grid:{color:'#26332d'}}}}});
   return;
  } else if(kind==='alerts'){
   const alerts=[];
   daily.precipitation_probability_max.slice(0,7).forEach((p,i)=>{if(p>=60)alerts.push({level:'rain',day:daily.time[i],msg:`High rain probability: ${p}%`});});
   daily.temperature_2m_max.slice(0,7).forEach((v,i)=>{if(v>=38)alerts.push({level:'hot',day:daily.time[i],msg:`High temperature outlook: ${v}°C`});});
   hourly.wind_speed_10m.slice(0,24).forEach((v,i)=>{if(v>=40){alerts.push({level:'wind',day:hourly.time[i],msg:`Elevated wind speed: ${v} km/h`});}});
   html=`<div class="panel"><h3>${title} · Forecast watch</h3><p class="muted">Automatically flagged from forecast thresholds for demonstration. These are not official warnings.</p>${alerts.length?alerts.map(a=>`<div class="alert-row"><span class="alert-icon">!</span><div><strong>${esc(a.msg)}</strong><small>${esc(a.day)}</small></div><span class="pill red-pill">WATCH</span></div>`).join(''):'<div class="empty-state"><div class="empty-icon">✓</div><h3>No threshold flags found</h3><p>No configured rain, heat or wind thresholds were triggered in this forecast.</p></div>'}</div>`;
  }
  target.innerHTML=html;
 }catch(e){target.innerHTML=`<div class="error-box">${esc(e.message)}</div>`;}
}
