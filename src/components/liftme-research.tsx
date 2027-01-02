"use client";
import { useEffect, useRef, useState } from "react";

const referenceGroups = [
  { name: "Clean", subtitle: "Editorial systems, logos and intentional hierarchy", pins: [
    ["4608026936901415488", "Photo-book layout"], ["541839398940353621", "Health identity icons"],
    ["822962531948346626", "Human and hand symbol"], ["705517097851121827", "Figure and ground identity"],
    ["443745369558690266", "Wayfinding and signage"], ["343681015331837498", "Minimalist website layout"],
    ["1089097122413581724", "Swiss-style graphic grid"], ["772859986093812810", "Minimal branding"]
  ] },
  { name: "Warm", subtitle: "Human context, documentary observation and everyday learning", pins: [
    ["697776535999515967", "Documentary image reference"], ["1116470563875150365", "Education photography"],
    ["143200463128475967", "School life"], ["621356079891313010", "Classroom photography"], 
    ["649151733773729600", "Learning activities"], ["633318766395253235", "School outreach"],
    ["896146025888990945", "Human-centred vision board"], ["959689001860425980", "Editorial photography typography"]
  ] },
  { name: "Airy", subtitle: "Open composition, layered graphic gestures and motion", pins: [
    ["937311741205190508", "Brand evolution"], ["1122381538419109588", "Travel website design"],
    ["1107181889672451986", "Scroll animation"], ["1069745717768104387", "Editorial web layout"],
    ["1096063628087660044", "Print and product composition"], ["773704410964446446", "Ribbon typography"],
    ["678988081358896887", "Motion identity"], ["974607175633704798", "Dynamic typography"]
  ] }
] as const;
// The original archive also includes schoolchildren. Those references remain
// source links only; public page embeds are limited to reviewed graphic/design
// examples without identifiable minors.
const safePreviewPins = new Set<string>([
  "541839398940353621","822962531948346626","705517097851121827","443745369558690266","343681015331837498","1089097122413581724","772859986093812810",
  "959689001860425980","937311741205190508","1122381538419109588","1107181889672451986","1069745717768104387","1096063628087660044","773704410964446446","678988081358896887","974607175633704798"
]);
const pinScriptUrl = "https://assets.pinterest.com/js/pinit.js";
type PinterestWindow = Window & { PinUtils?: { build?: () => void } };

export function LiftMeResearch() {
  const [enabled, setEnabled] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const loaded = useRef(false);
  useEffect(() => {
    if (!enabled || loaded.current) return;
    loaded.current = true;
    const host = window as PinterestWindow;
    const existing = document.querySelector<HTMLScriptElement>('script[src="' + pinScriptUrl + '"]');
    if (existing) {
      if (typeof host.PinUtils?.build === "function") host.PinUtils.build();
      else setUnavailable(true);
      return;
    }
    const script = document.createElement("script");
    script.src = pinScriptUrl;
    script.async = true;
    script.defer = true;
    script.onerror = () => setUnavailable(true);
    document.body.appendChild(script);
  }, [enabled]);
  return <div className="liftme-reference-index">
    <p className="liftme-reference-note">Original reference index / November 2026. Grouped by the three aesthetic keywords for this case study. The linked works belong to their respective creators; they informed the design rather than representing XAI client deliverables.</p>
    {!enabled && <button type="button" className="liftme-reference-action" onClick={() => setEnabled(true)}>Load original Pinterest visual references</button>}
    {!enabled && <p className="liftme-reference-note">Pinterest graphic-reference previews load only on request. Schoolchildren imagery remains source links only.</p>}
    {unavailable && <p className="liftme-reference-note" role="status">Pinterest previews are unavailable in this browser; open the original references below.</p>}
    {referenceGroups.map(group => <section className="liftme-reference-group" key={group.name}>
      <h3>{group.name}</h3><p>{group.subtitle}</p>
      <div className="liftme-reference-grid">{group.pins.map(([id,title]) => <div key={id} className="liftme-reference-card">
        {enabled && !unavailable && safePreviewPins.has(id) && <a href={`https://www.pinterest.com/pin/${id}/`} data-pin-do="embedPin" data-pin-width="small" aria-label={`Embedded reference: ${title}`}/>}
        <a className="liftme-reference-label" href={`https://www.pinterest.com/pin/${id}/`} target="_blank" rel="noopener noreferrer">{title}<span aria-hidden="true">↗</span></a>
      </div>)}</div>
    </section>)}
  </div>;
}
