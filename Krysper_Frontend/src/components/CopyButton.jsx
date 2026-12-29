import React, { useEffect, useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";

const CopyButton = ({ value, label }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = () => navigator.clipboard?.writeText(value).then(() => setCopied(true)).catch(console.error);

  return (
    <button type="button" onClick={copy} className="icon-btn" aria-label={label} title={copied ? "Copied" : label}>
      {copied ? <FiCheck className="text-mint animate-pop" /> : <FiCopy />}
      <span className="sr-only" role="status">{copied ? "Copied" : ""}</span>
    </button>
  );
};

export default CopyButton;
