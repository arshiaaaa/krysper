import React, { useContext, useState } from "react";
import { FiRefreshCw } from "react-icons/fi";

import { TransactionContext } from "../context/TransactionContext";
import Ticket from "./Ticket";

const FILTERS = ["All", "Sent", "Received"];

const Transactions = () => {
  const { transactions, currentAccount, isWrongNetwork, isFetching, loadTransactions, isConfigured } = useContext(TransactionContext);
  const [filter, setFilter] = useState("All");
  const connected = Boolean(currentAccount && !isWrongNetwork && isConfigured);

  const isMine = (address) => address.toLowerCase() === currentAccount.toLowerCase();
  const visible = transactions.filter((transaction) => {
    if (filter === "Sent") return isMine(transaction.addressFrom);
    if (filter === "Received") return isMine(transaction.addressTo);
    return true;
  });

  let emptyText = "";
  if (!currentAccount) emptyText = "Connect your wallet to see transfers here.";
  else if (isWrongNetwork) emptyText = "Switch to Sepolia to see transfers here.";
  else if (!isConfigured) emptyText = "Add the contract address to see transfers here.";
  else if (!visible.length && !isFetching) {
    emptyText = filter === "All" ? "No transfers yet. Send the first one." : `No ${filter.toLowerCase()} transfers in the latest ${transactions.length}.`;
  }

  return (
    <section id="activity" className="page py-16 scroll-mt-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-3xl md:text-4xl font-semibold">Latest transfers</h2>
        {connected && (
          <div className="flex items-center gap-2">
            <div className="flex gap-1 rounded-full border border-line p-1">
              {FILTERS.map((name) => (
                <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)} className="tab">{name}</button>
              ))}
            </div>
            <button type="button" onClick={loadTransactions} disabled={isFetching} className="icon-btn w-10 h-10" aria-label="Refresh transfers" title="Refresh">
              <FiRefreshCw className={isFetching ? "animate-spin" : ""} />
            </button>
          </div>
        )}
      </div>

      {emptyText && (
        <div className="mt-8 rounded-2xl border border-dashed border-line px-6 py-14 text-center text-muted">{emptyText}</div>
      )}

      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {connected && isFetching && !transactions.length && [0, 1, 2].map((i) => <li key={i} className="skeleton h-96 rounded-[20px]" aria-hidden="true" />)}
        {connected && visible.map(({ id, timestamp, ...transaction }) => (
          <li key={id} className="lift animate-rise">
            <Ticket {...transaction} footer={timestamp} />
          </li>
        ))}
      </ul>

      {connected && transactions.length > 0 && (
        <p className="mt-6 text-center text-xs text-muted">GIFs powered by GIPHY. Messages are written by users.</p>
      )}
    </section>
  );
};

export default Transactions;
