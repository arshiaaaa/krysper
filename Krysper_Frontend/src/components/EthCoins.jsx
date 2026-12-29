import React, { useEffect, useRef, useState } from "react";
import { SiEthereum } from "react-icons/si";

const EthCoins = () => {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let isMounted = true;
    // Loaded on demand so the 3D library does not delay the send form.
    import("./coinScene")
      .then(({ createCoinScene }) => {
        if (isMounted) sceneRef.current = createCoinScene(canvasRef.current);
      })
      .catch((error) => {
        console.error(error);
        if (isMounted) setFailed(true);
      });

    return () => {
      isMounted = false;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const onKeyDown = (event) => {
    if (!["Enter", " ", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    sceneRef.current?.flip(event.key === "ArrowLeft" ? -1 : 1);
  };

  if (failed) {
    return <div className="h-72 flex justify-center items-center"><SiEthereum className="text-pink text-[10rem]" aria-label="Ethereum" /></div>;
  }

  return (
    <figure>
      <canvas
        ref={canvasRef}
        className="block w-full h-60 sm:h-72 lg:h-80 touch-pan-y rounded-3xl"
        tabIndex={0}
        role="button"
        aria-label="Spinning Ethereum coins. Press Enter or an arrow key to flip them."
        onKeyDown={onKeyDown}
      />
    </figure>
  );
};

export default EthCoins;
