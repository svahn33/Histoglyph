// Convert plain editor data to the existing game format. Nothing here executes
// imported text as markup or code.
export function compileJourney(draft){
  const text=(v,label)=>{
    if(typeof v!=="string"||!v.trim())throw Error("Fyll i "+label+".");
    return v.trim();
  };
  const url=v=>{
    if(!/^https:\/\//i.test(v)||!URL.canParse(v))throw Error("Ange en giltig https-länk.");
    return v;
  };
  if(!Array.isArray(draft.stops)||draft.stops.length!==10)throw Error("Resan ska ha tio stopp.");
  const custom={track:[],images:[],transport:draft.transport==="land"?"land":"sea"};
  const questions=draft.stops.map((s,i)=>{
    const place=text(s.place,"plats"),chapter=text(s.chapter,"rubrik eller datum");
    if([s.lat,s.lon].some(v=>v==null||String(v).trim()===""||!Number.isFinite(+v))||Math.abs(+s.lat)>90||Math.abs(+s.lon)>180)throw Error("Välj en plats för stopp "+(i+1)+".");
    const coords=[+s.lat,+s.lon];
    const previous=custom.track.at(-1)?.at(-1);
    const leg=[place];
    if(previous&&Math.abs(coords[1]-previous[1])>180){
      const edge=previous[1]>0?180:-180;
      const lat=(coords[0]+previous[0])/2;
      leg.push([lat,edge],null,[lat,-edge]);
    }
    leg.push(coords);
    custom.track.push(leg);
    const art=s.image?{src:url(s.image),caption:text(s.caption,"bildtext"),attribution:text(s.by,"bildkälla"),url:url(s.credit)}:null;
    custom.images.push(art);
    const type=s.type;
    if(!["choice","image","pin","order"].includes(type))throw Error("Välj frågetyp.");
    if(type==="image"&&!art)throw Error("Bildfrågan behöver en bild.");
    const kind={type};
    let answer=place,others=[];
    if(type==="pin"){
      kind.radius=Number(s.radius);
      if(!Number.isFinite(kind.radius)||kind.radius<1||kind.radius>3000)throw Error("Välj en radie mellan 1 och 3000 km.");
    }else{
      const count=type==="order"?3:4;
      const list=Array.from({length:count},(_,n)=>text(s["a"+n],"svar "+(n+1)));
      if(new Set(list.map(v=>v.toLowerCase())).size!==count)throw Error("Svaren måste vara olika vid stopp "+(i+1)+".");
      if(type==="order"){kind.sequence=list;answer=list.join(" → ")}
      else{answer=list[0];others=list.slice(1)}
    }
    return [chapter,text(s.question,"fråga"),answer,...[0,1,2].map(n=>others[n]),text(s.fact,"förklaring"),...coords,kind];
  });
  const traveller=text(draft.traveller,"resenär"),period=text(draft.period,"tidsperiod");
  return {topic:"custom",custom,questions,traveller,period,title:text(draft.title,"titel"),prologue:text(draft.prologue,"prolog"),intro:traveller+" · "+period,source:[draft.title,url(draft.source)]};
}
