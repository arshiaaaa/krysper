import React, { useContext } from "react";
import { SiEthereum } from "react-icons/si";

import { TransactionContext } from "../context/TransactionContext";
import { shortenAddress } from "../utils/shortenAddress";
import CopyButton from "./CopyButton";

// Tilt the card toward the pointer and move the glare with it.
const onPointerMove = (event) => {
  if (event.pointerType === "touch") return;
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  card.style.setProperty("--x", `${x * 100}%`);
  card.style.setProperty("--y", `${y * 100}%`);
  card.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
  card.style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
};

const onPointerLeave = (event) => ["--x", "--y", "--rx", "--ry"].forEach((name) => event.currentTarget.style.removeProperty(name));

const WalletCard = () => {
  const { currentAccount, balance } = useContext(TransactionContext);

  return (
    <div className="metal-card" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <div className="relative z-10 h-full flex flex-col justify-between p-5">
        <div className="flex justify-between items-start">
          <div className="w-11 h-11 rounded-full border-2 border-white/80 flex justify-center items-center">
            <SiEthereum fontSize={22} aria-hidden="true" />
          </div>
          <div className="metal-chip" aria-hidden="true" />
        </div>
        <div className="flex justify-between items-end gap-3">
          <div>
            <div className="flex items-center gap-1 min-h-[32px]">
              <p>{currentAccount ? shortenAddress(currentAccount) : "Wallet not connected"}</p>
              {currentAccount && <CopyButton value={currentAccount} label="Copy your address" />}
            </div>
            <p className="font-display font-semibold text-3xl">Ethereum</p>
          </div>
          {balance !== null && <p className="text-sm text-right">{Number(balance).toFixed(4)} ETH</p>}
        </div>
      </div>
    </div>
  );
};

export default WalletCard;
