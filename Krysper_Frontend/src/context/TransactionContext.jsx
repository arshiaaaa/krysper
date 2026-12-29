import React, { useCallback, useEffect, useState } from "react";
import { ethers } from "ethers";

import { CHAIN_ID, MAX_KEYWORD_BYTES, MAX_MESSAGE_BYTES, contractABI, contractAddress } from "../utils/constants";

export const TransactionContext = React.createContext();

const EMPTY_FORM = { addressTo: "", amount: "", keyword: "", message: "" };
const PAGE_SIZE = 12;

const getEthereum = () => window.ethereum;

const getContract = (withSigner = false) => {
  const provider = new ethers.providers.Web3Provider(getEthereum());
  return new ethers.Contract(contractAddress, contractABI, withSigner ? provider.getSigner() : provider);
};

const byteLength = (text) => new TextEncoder().encode(text).length;

// One rule per field, so the form can show feedback as people type.
export const checkField = (name, value) => {
  const text = value.trim();
  if (name === "addressTo") {
    return ethers.utils.isAddress(text) && text !== ethers.constants.AddressZero ? "" : "Enter a valid recipient address.";
  }
  if (name === "amount") {
    try {
      return ethers.utils.parseEther(text).gt(0) ? "" : "Enter an amount above zero.";
    } catch {
      return "Enter the amount as a number, for example 0.01.";
    }
  }
  if (name === "keyword") {
    if (!text) return "Add a keyword for your GIF.";
    return byteLength(text) > MAX_KEYWORD_BYTES ? "That keyword is too long." : "";
  }
  if (!text) return "Add a message.";
  return byteLength(text) > MAX_MESSAGE_BYTES ? "That message is too long." : "";
};

const validate = (form) => Object.keys(EMPTY_FORM).map((name) => checkField(name, form[name])).find(Boolean) || "";

const describeError = (error) => {
  if (error?.code === 4001 || error?.code === "ACTION_REJECTED") return "You cancelled the request in MetaMask.";
  if (error?.code === -32002) return "MetaMask is already waiting for you. Open the extension to continue.";
  if (error?.code === "INSUFFICIENT_FUNDS") return "Not enough ETH to cover the amount and gas.";
  return "Something went wrong. Check MetaMask and try again.";
};

export const TransactionsProvider = ({ children }) => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [currentAccount, setCurrentAccount] = useState("");
  const [chainId, setChainId] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(null); // { type: "error" | "success" | "info", text }
  const [stage, setStage] = useState("idle"); // idle | wallet | pending | done
  const [txHash, setTxHash] = useState("");
  const [lastSent, setLastSent] = useState(null);
  const [balance, setBalance] = useState(null);
  const [isFetching, setIsFetching] = useState(false);

  const hasWallet = Boolean(getEthereum());
  const isConfigured = ethers.utils.isAddress(contractAddress);
  const isWrongNetwork = Boolean(currentAccount && chainId && chainId !== CHAIN_ID);
  const canRead = Boolean(currentAccount && chainId === CHAIN_ID && isConfigured);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setStatus(null);
    if (!isLoading) setStage("idle");
  };

  const resetStage = () => {
    setStage("idle");
    setStatus(null);
    setTxHash("");
  };

  const loadBalance = useCallback(async (account) => {
    try {
      const provider = new ethers.providers.Web3Provider(getEthereum());
      setBalance(ethers.utils.formatEther(await provider.getBalance(account)));
    } catch (error) {
      console.error(error);
      setBalance(null);
    }
  }, []);

  const loadTransactions = useCallback(async () => {
    setIsFetching(true);
    try {
      const results = await getContract().getLatestTransactions(PAGE_SIZE);

      setTransactions(results.map((transaction, i) => ({
        id: `${transaction.sender}-${transaction.timestamp}-${i}`,
        addressTo: transaction.receiver,
        addressFrom: transaction.sender,
        timestamp: new Date(transaction.timestamp.toNumber() * 1000).toLocaleString(),
        message: transaction.message,
        keyword: transaction.keyword,
        amount: ethers.utils.formatEther(transaction.amount),
      })));
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", text: "Couldn't load recent transactions." });
    } finally {
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    const ethereum = getEthereum();
    if (!ethereum) return undefined;

    const onAccounts = (accounts) => setCurrentAccount(accounts[0] || "");
    const onChain = (id) => setChainId(id);

    ethereum.request({ method: "eth_accounts" }).then(onAccounts).catch(console.error);
    ethereum.request({ method: "eth_chainId" }).then(onChain).catch(console.error);
    ethereum.on?.("accountsChanged", onAccounts);
    ethereum.on?.("chainChanged", onChain);

    return () => {
      ethereum.removeListener?.("accountsChanged", onAccounts);
      ethereum.removeListener?.("chainChanged", onChain);
    };
  }, []);

  useEffect(() => {
    if (canRead) loadTransactions();
    else setTransactions([]);
  }, [canRead, currentAccount, loadTransactions]);

  useEffect(() => {
    if (currentAccount && chainId === CHAIN_ID) loadBalance(currentAccount);
    else setBalance(null);
  }, [currentAccount, chainId, loadBalance]);

  const connectWallet = async () => {
    if (!getEthereum()) return;
    setStatus(null);
    try {
      const accounts = await getEthereum().request({ method: "eth_requestAccounts" });
      setCurrentAccount(accounts[0] || "");
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", text: describeError(error) });
    }
  };

  const switchNetwork = async () => {
    try {
      await getEthereum().request({ method: "wallet_switchEthereumChain", params: [{ chainId: CHAIN_ID }] });
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", text: "Switch to the Sepolia test network in MetaMask." });
    }
  };

  const sendTransaction = async () => {
    if (isLoading) return;

    const problem = validate(formData);
    if (problem) {
      setStatus({ type: "error", text: problem });
      return;
    }

    setIsLoading(true);
    setTxHash("");
    setStage("wallet");
    setStatus({ type: "info", text: "Confirm the transaction in MetaMask." });
    try {
      // Ask the wallet again: sending on the wrong network could spend real ETH.
      if ((await getEthereum().request({ method: "eth_chainId" })) !== CHAIN_ID) {
        setStage("idle");
        setStatus({ type: "error", text: "Switch to the Sepolia test network first." });
        return;
      }

      const transaction = await getContract(true).addToBlockchain(
        ethers.utils.getAddress(formData.addressTo.trim()),
        formData.message.trim(),
        formData.keyword.trim(),
        { value: ethers.utils.parseEther(formData.amount.trim()) },
      );

      setTxHash(transaction.hash);
      setStage("pending");
      setStatus({ type: "info", text: "Sent. Waiting for the network to confirm." });
      await transaction.wait();

      setLastSent({ ...formData });
      setFormData(EMPTY_FORM);
      setStage("done");
      setStatus({ type: "success", text: "Transfer confirmed." });
      await Promise.all([loadTransactions(), loadBalance(currentAccount)]);
    } catch (error) {
      console.error(error);
      setStage("idle");
      setStatus({ type: "error", text: describeError(error) });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Every consumer re-renders on any change anyway, so memoising adds nothing here.
    /* eslint-disable react/jsx-no-constructed-context-values */
    <TransactionContext.Provider
      value={{
        connectWallet,
        switchNetwork,
        sendTransaction,
        handleChange,
        formData,
        currentAccount,
        transactions,
        isLoading,
        status,
        hasWallet,
        isConfigured,
        isWrongNetwork,
        stage,
        lastSent,
        resetStage,
        txHash,
        balance,
        isFetching,
        loadTransactions,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
};
