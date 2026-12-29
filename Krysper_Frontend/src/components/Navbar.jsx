import React, { useContext, useEffect, useState } from "react";

import logo from "../../images/logo.png";
import { TransactionContext } from "../context/TransactionContext";
import { shortenAddress } from "../utils/shortenAddress";

const SECTIONS = [["#activity", "Activity"], ["#how", "Why Krysper"]];

const Navbar = () => {
  const { currentAccount, connectWallet, switchNetwork, hasWallet, isWrongNetwork } = useContext(TransactionContext);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  let wallet = <button type="button" onClick={connectWallet} className="pill">Connect wallet</button>;
  if (!hasWallet) wallet = <a href="https://metamask.io/download/" target="_blank" rel="noreferrer" className="pill">Get MetaMask</a>;
  else if (isWrongNetwork) wallet = <button type="button" onClick={switchNetwork} className="pill"><span className="dot bg-amber-400" />Switch to Sepolia</button>;
  else if (currentAccount) wallet = <p className="pill cursor-default"><span className="dot bg-mint animate-pulse" />{shortenAddress(currentAccount)}<span className="hidden sm:inline text-muted">Sepolia</span></p>;

  return (
    <nav className={`sticky top-0 z-20 border-b transition-colors duration-300 ${isScrolled ? "border-line bg-ink/80 backdrop-blur-md" : "border-transparent"}`}>
      <div className="page flex items-center justify-between gap-4 py-3">
        <a href="/" className="rounded-md shrink-0">
          <img src={logo} alt="Krysper home" className="w-32 sm:w-40" />
        </a>
        <ul className="hidden md:flex gap-8">
          {SECTIONS.map(([href, label]) => (
            <li key={href}><a href={href} className="underline-link">{label}</a></li>
          ))}
        </ul>
        {wallet}
      </div>
    </nav>
  );
};

export default Navbar;
