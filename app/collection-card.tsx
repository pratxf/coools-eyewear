"use client";

import Image from "next/image";
import { useState } from "react";
import { Images } from "lucide-react";
import { price } from "./catalog";
import type { Frame } from "./catalog";

const cardSizes = "(max-width: 900px) 46vw, 23vw";

export default function CollectionCard({ frame, onOpen }: { frame: Frame; onOpen: (frame: Frame) => void }) {
  const [campaignReady, setCampaignReady] = useState(false);
  const [showCampaign, setShowCampaign] = useState(false);

  return (
    <article
      className="product"
      data-campaign-ready={campaignReady || undefined}
      data-show-campaign={showCampaign || undefined}
      data-reveal
    >
      <div className="product__media">
        <button className="product__image" type="button" onClick={() => onOpen(frame)} aria-label={`View ${frame.name}`} aria-haspopup="dialog">
          <span className="product__packshot">
            <span className="product__packshot-crop">
              <Image src={frame.image} alt={`${frame.name} sunglasses in ${frame.color}`} fill sizes={cardSizes} />
            </span>
          </span>
          <Image className="product__campaign" src={frame.campaignImage} alt="" fill sizes={cardSizes} onLoad={() => setCampaignReady(true)} />
        </button>
        <button
          className="product__preview"
          type="button"
          aria-label={`Campaign photo for ${frame.name}`}
          aria-pressed={showCampaign}
          onClick={() => setShowCampaign((previous) => !previous)}
        >
          <Images size={19} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
      <div className="product__info">
        <div>
          <h3><button type="button" onClick={() => onOpen(frame)} aria-haspopup="dialog">{frame.name}</button></h3>
          <p><span className="swatch" style={{ background: frame.swatch }} /> {frame.color}</p>
        </div>
        <span>{price(frame.price)}</span>
      </div>
    </article>
  );
}
