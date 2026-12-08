"use client";

import dynamic from "next/dynamic";
import { PhoneMockup } from "./Visuels";

const ReservationScreen = dynamic(() => import("./ReservationScreen"), {
  ssr: false,
  loading: () => <div className="h-[390px] animate-pulse bg-page" aria-hidden="true" />,
});
const MapScreen = dynamic(() => import("./MapScreen"), {
  ssr: false,
  loading: () => <div className="h-[390px] animate-pulse bg-page" aria-hidden="true" />,
});

export default function PhoneMockups() {
  return (
    <div className="phone-stage relative mx-auto h-[480px] w-full max-w-[500px]">
      <div className="phone-glow absolute left-1/2 top-1/2 size-[390px] -translate-x-1/2 -translate-y-1/2 rounded-full max-sm:size-[340px]" aria-hidden="true" />
      <PhoneMockup className="phone-float phone-back absolute end-[4%] top-2 z-10 rotate-[6deg] scale-[.9] max-sm:end-[9%]">
        <MapScreen />
      </PhoneMockup>
      <PhoneMockup className="phone-float phone-front absolute start-[5%] top-8 z-20 -rotate-[6deg] max-sm:start-[10%]">
        <ReservationScreen />
      </PhoneMockup>
    </div>
  );
}
