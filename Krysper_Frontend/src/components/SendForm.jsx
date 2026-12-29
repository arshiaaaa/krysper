import React, { useContext, useEffect, useState } from "react";
import { FiAlertCircle, FiCheck, FiClipboard, FiExternalLink } from "react-icons/fi";

import { TransactionContext, checkField } from "../context/TransactionContext";
import { EXPLORER_URL, MAX_KEYWORD_BYTES, MAX_MESSAGE_BYTES } from "../utils/constants";
import Loader from "./Loader";

const AMOUNTS = ["0.001", "0.01", "0.1"];
const KEYWORDS = ["celebrate", "thank you", "pizza"];
const STEPS = ["Approve", "Confirming", "Done"];
const STAGE_INDEX = { wallet: 0, pending: 1, done: 3 };
const STATUS_STYLES = { error: "text-rose-300", success: "text-mint", info: "text-violet-200" };

const Field = ({ name, label, hint, value, error, onBlur, onChange, children, ...inputProps }) => {
  const isValid = value && !checkField(name, value);

  return (
    <div>
      <div className="flex justify-between gap-2 text-sm mb-1.5">
        <label htmlFor={name} className="font-semibold">{label}</label>
        {hint && <span className="text-muted">{hint}</span>}
      </div>
      <div className="relative">
        <input
          id={name}
          name={name}
          type="text"
          autoComplete="off"
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`field ${error ? "field-error" : ""}`}
          {...inputProps}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">
          {isValid && <FiCheck className="text-mint animate-pop" />}
          {error && <FiAlertCircle className="text-rose-300 animate-pop" />}
        </span>
      </div>
      {error && <p id={`${name}-error`} className="mt-1.5 text-xs text-rose-300">{error}</p>}
      {children}
    </div>
  );
};

const Chips = ({ name, options, suffix = "", value, onPick }) => (
  <div className="mt-2 flex flex-wrap gap-2">
    {options.map((option) => (
      <button key={option} type="button" aria-pressed={value === option} className="chip" onClick={() => onPick({ target: { name, value: option } })}>
        {option}{suffix}
      </button>
    ))}
  </div>
);

const SendForm = () => {
  const {
    currentAccount, connectWallet, switchNetwork, handleChange, sendTransaction,
    formData, isLoading, status, hasWallet, isConfigured, isWrongNetwork, stage, txHash, balance, resetStage,
  } = useContext(TransactionContext);
  const [touched, setTouched] = useState({});

  // A sent form is empty again, so forget which fields were visited.
  useEffect(() => {
    if (stage === "done") setTouched({});
  }, [stage]);

  // Only complain about a field once someone has left it, or tried to send.
  const fieldProps = (name) => ({
    name,
    value: formData[name],
    onChange: handleChange,
    onBlur: () => formData[name] && setTouched((previous) => ({ ...previous, [name]: true })),
    error: touched[name] ? checkField(name, formData[name]) : "",
  });

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      handleChange({ target: { name: "addressTo", value: text.trim() } });
      setTouched((previous) => ({ ...previous, addressTo: true }));
    } catch {
      document.getElementById("addressTo").focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasWallet) {
      window.open("https://metamask.io/download/", "_blank", "noopener");
    } else if (!currentAccount) {
      connectWallet();
    } else if (isWrongNetwork) {
      switchNetwork();
    } else if (stage === "done") {
      resetStage();
      document.getElementById("addressTo").focus();
    } else {
      setTouched({ addressTo: true, amount: true, keyword: true, message: true });
      await sendTransaction();
    }
  };

  const isOverBalance = balance !== null && !checkField("amount", formData.amount) && Number(formData.amount) > Number(balance);
  const completed = Object.keys(formData).filter((name) => !checkField(name, formData[name])).length;

  let buttonText = "Send now";
  if (!hasWallet) buttonText = "Install MetaMask";
  else if (!currentAccount) buttonText = "Connect wallet to send";
  else if (isWrongNetwork) buttonText = "Switch to Sepolia";
  else if (isLoading) buttonText = "Sending";
  else if (stage === "done") buttonText = "Sent. Send another";

  return (
    <form onSubmit={handleSubmit} noValidate className="panel p-5 sm:p-7 flex flex-col gap-5">
      <div>
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-semibold">Send ETH</h2>
          <p className="text-sm text-muted">{completed} of 4 ready</p>
        </div>
        <div className="mt-3 h-1 rounded-full bg-white/10 overflow-hidden" aria-hidden="true">
          <div className="h-full accent-bg transition-all duration-500" style={{ width: `${completed * 25}%` }} />
        </div>
      </div>

      <Field label="To" placeholder="0x..." spellCheck={false} {...fieldProps("addressTo")}>
        <div className="mt-2">
          <button type="button" className="chip inline-flex items-center gap-1.5" onClick={paste}><FiClipboard aria-hidden="true" />Paste address</button>
        </div>
      </Field>

      <Field
        label="Amount (ETH)"
        placeholder="0.01"
        inputMode="decimal"
        hint={balance !== null ? `Balance ${Number(balance).toFixed(4)}` : ""}
        {...fieldProps("amount")}
      >
        <Chips name="amount" options={AMOUNTS} suffix=" ETH" value={formData.amount} onPick={handleChange} />
        {isOverBalance && <p className="mt-1.5 text-xs text-amber-300">That&apos;s more than your balance.</p>}
      </Field>

      <Field label="GIF keyword" placeholder="celebrate" maxLength={MAX_KEYWORD_BYTES} {...fieldProps("keyword")}>
        <Chips name="keyword" options={KEYWORDS} value={formData.keyword} onPick={handleChange} />
      </Field>

      <Field
        label="Message"
        placeholder="Thanks for lunch!"
        maxLength={MAX_MESSAGE_BYTES}
        hint={formData.message ? `${formData.message.length}/${MAX_MESSAGE_BYTES}` : "Public on-chain"}
        {...fieldProps("message")}
      />

      <div>
        <button
          type="submit"
          disabled={isLoading || (Boolean(currentAccount) && !isWrongNetwork && !isConfigured)}
          className={`primary-btn w-full ${stage === "done" ? "is-done" : ""}`}
        >
          {isLoading && <Loader />}
          {stage === "done" && <FiCheck className="animate-pop" aria-hidden="true" />}
          {buttonText}
        </button>

        {stage !== "idle" && (
          <ol className="mt-4 grid grid-cols-3 gap-2 text-xs">
            {STEPS.map((step, i) => (
              <li key={step} aria-current={i === STAGE_INDEX[stage] ? "step" : undefined} className={i <= STAGE_INDEX[stage] ? "text-white" : "text-muted"}>
                <div className={`h-1 rounded-full mb-1.5 ${i < STAGE_INDEX[stage] ? "bg-mint" : "bg-white/10"} ${i === STAGE_INDEX[stage] ? "skeleton" : ""}`} />
                {step}
              </li>
            ))}
          </ol>
        )}

        <p role="status" className={`mt-3 min-h-[20px] text-sm text-center ${STATUS_STYLES[status?.type] || "text-muted"}`}>
          {status?.text}
        </p>
        {txHash && (
          <a href={`${EXPLORER_URL}/tx/${txHash}`} target="_blank" rel="noreferrer" className="mt-1 flex justify-center items-center gap-1.5 text-sm underline-link">
            View on Etherscan <FiExternalLink aria-hidden="true" />
          </a>
        )}
      </div>
    </form>
  );
};

export default SendForm;
