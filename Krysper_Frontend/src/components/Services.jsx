import React from "react";
import { FiKey, FiSmile, FiPercent, FiZap } from "react-icons/fi";

const SERVICES = [
  { title: "Your keys stay yours", Icon: FiKey, subtitle: "MetaMask signs every transfer. Krysper never sees your private key and runs no database." },
  { title: "Fun to use", Icon: FiSmile, subtitle: "Every transfer is paired with a GIF picked from your keyword." },
  { title: "No platform fee", Icon: FiPercent, subtitle: "You only pay the network's gas fee, which MetaMask shows before you confirm." },
  { title: "One step", Icon: FiZap, subtitle: "The payment and its record happen in a single transaction, so you confirm once." },
];

const Services = () => (
  <section id="how" className="page py-16 scroll-mt-20">
    <h2 className="font-display text-3xl md:text-4xl font-semibold">Why choose Krysper</h2>
    <ul className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
      {SERVICES.map(({ title, Icon, subtitle }) => (
        <li key={title} className="group border-t border-line pt-5 transition-colors hover:border-pink">
          <Icon fontSize={24} className="text-pink transition-transform group-hover:-translate-y-1" aria-hidden="true" />
          <h3 className="mt-4 font-semibold text-lg">{title}</h3>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
        </li>
      ))}
    </ul>
  </section>
);

export default Services;
