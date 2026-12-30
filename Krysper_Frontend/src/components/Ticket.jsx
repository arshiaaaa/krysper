import React from "react";

import exampleGif from "../assets/celebrate.gif";
import exampleStill from "../assets/celebrate-still.png";
import useFetch from "../hooks/useFetch";
import { shortenAddress } from "../utils/shortenAddress";
import { EXPLORER_URL } from "../utils/constants";
import CopyButton from "./CopyButton";

const Party = ({ label, address, example }) => (
  <div className="min-w-0">
    <p className="text-xs text-muted">{label}</p>
    {example && <p className="text-sm font-semibold leading-8">{example}</p>}
    {!example && (address ? (
      <div className="flex items-center gap-1">
        <a href={`${EXPLORER_URL}/address/${address}`} target="_blank" rel="noreferrer" className="text-sm font-semibold hover:text-pink">
          {shortenAddress(address)}
        </a>
        <CopyButton value={address} label={`Copy ${label.toLowerCase()} address`} />
      </div>
    ) : (
      <p className="text-sm text-muted leading-8">Not set</p>
    ))}
  </div>
);

// Used both as the live preview and for past transfers, so what you see is what gets recorded.
const Ticket = ({ addressFrom, addressTo, amount, keyword, message, footer, badge, delay, isExample }) => {
  // The example ships with its own GIF, so it needs no search.
  const { gifUrl, isSearching } = useFetch({ keyword: isExample ? "" : keyword, delay });

  return (
    <article className="ticket">
      <div className="relative h-44 overflow-hidden rounded-t-[19px] bg-raised">
        {isExample && (
          <picture>
            <source srcSet={exampleStill} media="(prefers-reduced-motion: reduce)" />
            <img src={exampleGif} alt="A birthday cake with candles and confetti" className="w-full h-full object-cover" />
          </picture>
        )}
        {gifUrl && <img src={gifUrl} alt={`GIF for ${keyword}`} loading="lazy" className="ticket-gif w-full h-full object-cover" />}
        {!gifUrl && isSearching && <div className="skeleton absolute inset-0" />}
        {!isExample && !gifUrl && !isSearching && (
          <p className="h-full flex items-center justify-center px-4 text-center text-muted break-all">
            {keyword ? `#${keyword}` : "Your GIF appears here"}
          </p>
        )}
        {badge}
      </div>

      <div className="ticket-tear" aria-hidden="true" />

      <div className="px-5 pb-5 flex flex-col gap-3 flex-1">
        <p className="font-display text-3xl font-semibold break-all">
          {amount || "0.00"} <span className="text-lg text-muted">ETH</span>
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Party label="From" address={addressFrom} example={isExample ? "You" : ""} />
          <Party label="To" address={addressTo} example={isExample ? "A friend" : ""} />
        </div>
        <p className={`text-sm break-words ${message ? "" : "text-muted"}`}>{message || "Your message"}</p>
        {footer && <p className="mt-auto text-xs text-muted">{footer}</p>}
      </div>
    </article>
  );
};

export default Ticket;
