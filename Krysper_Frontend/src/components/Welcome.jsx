import React, { useContext } from "react";

import { TransactionContext, checkField } from "../context/TransactionContext";
import SendForm from "./SendForm";
import EthCoins from "./EthCoins";
import WalletCard from "./WalletCard";
import Ticket from "./Ticket";

const Welcome = () => {
  const { formData, lastSent, currentAccount, stage } = useContext(TransactionContext);
  // After a send, keep showing what was sent under the "Confirmed" stamp.
  const shown = stage === "done" && lastSent ? lastSent : formData;
  const isAddressValid = !checkField("addressTo", shown.addressTo);
  // Until something is typed, show a worked example of what a transfer looks like.
  const isExample = !Object.values(shown).some(Boolean);
  const ticket = isExample ? { amount: "0.05", keyword: "celebrate", message: "Happy birthday!" } : shown;

  return (
    <header className="page grid gap-x-10 gap-y-8 py-8 md:py-12 items-start lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      <div className="flex flex-col items-center text-center">
        <div className="w-full">
          <EthCoins />
        </div>
        <h1 className="headline font-display text-5xl sm:text-6xl font-semibold leading-[1.05] tracking-tight">
          Sending Ethereum can be fun
        </h1>
        <p className="mt-5 max-w-md text-lg text-muted">
          Send ETH with a message and a GIF.
        </p>
        <div className="mt-10 w-full max-w-xs text-left preview-tilt">
          <Ticket
            addressFrom={isExample ? "" : currentAccount}
            addressTo={!isExample && isAddressValid ? shown.addressTo.trim() : ""}
            amount={ticket.amount}
            keyword={ticket.keyword.trim()}
            message={ticket.message}
            delay={500}
            isExample={isExample}
            footer={(isExample && "Example") || (stage === "done" ? "Your last transfer" : "Live preview")}
            badge={stage === "done" && <span className="stamp">Confirmed</span>}
          />
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <WalletCard />
        <SendForm />
      </div>
    </header>
  );
};

export default Welcome;
