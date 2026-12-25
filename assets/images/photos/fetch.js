const fs=require('fs');
const list={didarganj:'Didarganj-Yakshi-3bc-Patna.jpg',sanchi:'Sanchi Yakshi at the British Museum.jpg',ambika:"'Digambara Yakshi Kushmandini' from Karnataka, India, c. 900, Norton Simon Museum.JPG",hariti:'Hariti, 2nd-3rd Cent. AD.jpg'};
const H={headers:{'User-Agent':'OfflineLibraryApp/1.0 (generic)'}};
(async()=>{const meta={};for(const[id,f]of Object.entries(list)){
const j=await(await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&titles='+encodeURIComponent('File:'+f)+'&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960',H)).json();
const i=Object.values(j.query.pages)[0].imageinfo[0];const r=await fetch(i.thumburl,H);if(!r.ok){console.log(id,r.status);continue}
fs.writeFileSync(__dirname+'/'+id+'.jpg',Buffer.from(await r.arrayBuffer()));
meta[id]={file:f,license:i.extmetadata.LicenseShortName.value,author:(i.extmetadata.Artist?.value||'').replace(/<[^>]+>/g,'').trim(),url:i.descriptionurl};
await new Promise(z=>setTimeout(z,3000))}
fs.writeFileSync(__dirname+'/meta.json',JSON.stringify(meta,null,1));console.log(meta)})();
