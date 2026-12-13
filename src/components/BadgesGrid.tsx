import { useMemo } from "react";
import b7 from "@/assets/badges/badge-7.png";
import b8 from "@/assets/badges/badge-8.png";
import b9 from "@/assets/badges/badge-9.png";
import b10 from "@/assets/badges/badge-10.png";
import b11 from "@/assets/badges/badge-11.png";
import b12 from "@/assets/badges/badge-12.png";
import b13 from "@/assets/badges/badge-13.png";
const lips = "data:image/webp;base64,UklGRoQEAABXRUJQVlA4WAoAAAAQAAAAJwAAJwAAQUxQSGQAAAABDzD/ERHCTW3bjnLJ5dDRMTbIGIvScICFkTAleRdkFET0fwLyl1VrmBwP2+ROI2jt0NujqFDWWB4frtjeH3x6x/bJFcsjyvqhQrFHb4dW0MjVNqktkxgkSf9h9DB7WL0xekgAVlA4IPoDAAAQFgCdASooACgAPjEUiEMiISEVXVYAIAMEtgBgh+89rmH0IDlgPUB+qvmwb4B+x3WAegB5XPsT/tJ+sfstf+S8Yvm/4jeZvhd81euWTwe0/kzn89df/cvBP/ktI2/yPmt3g3avqH/0T/XfcB8SP9V5KfnD/je4B/FP5V/hP7Z+43+B///0zesb0F/0hP4pV5z9xQ/4Qpe0NrHrh5sy/5iZWabxSEmCYTvCV15/DO3BhICvIciuFm2HgAD+//6Dek1xWpnfOYpwfzNn/xoG//sC41d0dDfPegzjJ+OFf/6utCtevOX8lMcw99/IKOBcXBEl1hrIhoAkTjO52RfxO2+ohPTO4N/6uMpVH+eO+rm6IS1JQB38Hcov7O8Z+LfQ/8hj/LnsHn3s//jZPh1j/9+m1mOw4b9nB3Zbi7KeD3P8Bv9KSY0d4n7DzIrlIaMqubhL0ALe64n/2oP3aHAk2nVm2Dxd05fOLfAhX5a+v8uLUudW3s3L0p4dbzHxK/PGX2FcihpPVl8zkVQ6JXvUOeTZWsZ9Q8WM2SXrWuSymdl9Yg1TCbVUfFKcnRKW7zJUo/QmX9c1KdTNWgEomeBjmyhI3wdnf/Br+D/qSvsK9uG/YLoKA+3hFcU48ePFOSPGf/g9r+3SYHOAwINt+mMWdhbvUfXNbwEPi9GTxFX6Sht/Db+6e0TBbEiMdNN/wu+C7Pm9JsrxxB/HGxLZq2GeZ26Pr7YkSs1HChQAbNacSvhtGyBcrNmd/R/9GB/MQtY+qOQb+nuiPnQBGuPLamSJNcUjqklRElP7DdrvKB1zKcO8PjvDFI3if+dan8mU8ftFH2X5gpPWAUkkey3/8pl+R+XhC7ZDbffJv/zUi1/soYscX8K8ywg3WI3/zbp3b89aoXS0763MzvTDYYqEcld2O/0ruvFeR1lI7W9sFggbNDVrrDYJ3/P13w737TMRcwVC27UXIV1dfmPydU5/Oe1QY9Web4E9tbEev92abB04omTDnXAOJyrkuaYGQv9MJlmJJ+Y9IEstG2rf5dEufpEAD2er9VeTcGkF50YDcmgofLMgyyad8t2fTnZD29pnsPlUMmA2ea5Z/+D+2oYc+VF8OYqcCuBq2CqbHNedw91Zzeapv7fIrD3vE+lBnFugMMMeKF3vldDqxXJcFf8QJVnM2VN77P2h9LSm+IvhGFPfWGDD8Wxmy2ibKtrU5RuI+Sj9xT2SlRhYZv8It9Q8hjAl/T6zkuBbqj7ON5vPeoNfhap8Tz+tD/wxg6o5nZ7nH2xqMSfocA3vtWA7VCYqJMCbeltdfj/WAhvRNC4763R/VuaywYIC7VHkK++qF9wH3/0aSc2x1j/+n8gAAAAA";


// Definimos um array de objetos para garantir que cada item tenha uma chave única
const ALL = [
  { id: 7, src: b7 },
  { id: 8, src: b8 },
  { id: 9, src: b9 },
  { id: 10, src: b10 },
  { id: 11, src: b11 },
  { id: 12, src: b12 },
  { id: 13, src: b13 },
  { id: 14, src: lips },
];

export const BadgesGrid = () => {
  const shuffled = useMemo(() => {
    const arr = [...ALL];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.slice(0, 8);
  }, []);

  return (
   <div className="grid grid-cols-4 gap-3">
  {shuffled.map((b) => (
    <div
      key={b.id}
      className="aspect-square flex items-center justify-center transition-transform duration-300 hover:scale-110 cursor-pointer"
      style={{ filter: "drop-shadow(0 0 6px hsl(var(--hot-pink) / 0.75))" }}
    >
      <img
        src={b.src}
        alt={b.id === 14 ? "Lábios" : `Badge ${b.id}`}
        className="w-full h-full object-contain"
        style={{ imageRendering: "pixelated" }}
      />
    </div>
  ))}
</div>
  );
};