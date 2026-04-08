import { ReceiptData } from "@/lib/bluetoothPrinter";
import jasamargaLogo from "@/assets/jasamarga-logo.png";

interface ReceiptPreviewProps {
  data: ReceiptData;
}

const ReceiptPreview = ({ data }: ReceiptPreviewProps) => {
  return (
    <div className="bg-white text-black rounded-lg p-4 font-mono text-[11px] leading-relaxed max-w-[280px] mx-auto shadow-lg border border-border">
      {/* Header with Logo */}
      <div className="text-center mb-2">
        <img
          src={jasamargaLogo}
          alt="Jasa Marga"
          width={48}
          height={48}
          className="mx-auto mb-1"
        />
        <div className="font-bold text-xs">JASAMARGA</div>
        <div className="text-[10px]">{data.branchName || "Medan"}</div>
        <div className="text-[10px]">Info Tol</div>
        <div className="text-[10px]">{data.infoPhone || "1-500-233"}</div>
      </div>

      <div className="border-t border-dashed border-gray-400 my-1.5" />

      {/* Gate Name */}
      <div className="text-center font-bold text-xs mb-1">{data.destination}</div>

      <div className="border-t border-dashed border-gray-400 my-1.5" />

      {/* Date, Time, Shift */}
      <div className="flex justify-between">
        <span>{data.date}</span>
        <span>{data.time}</span>
        <span>{data.shift || "01/01/01"}</span>
      </div>

      {/* Serial Number */}
      <div>No Seri: {data.serialNo || generateSerial()}</div>

      {/* Origin */}
      <div>ASAL: {data.origin} [{data.entryCode || "01 01"}]</div>

      <div className="border-t border-dashed border-gray-400 my-1.5" />

      {/* Vehicle Class & Fee */}
      <div className="font-bold text-sm">
        GOL-{data.vehicleClassNum || "1"} e-toll BRI{" "}
        <span className="float-right">
          Rp {data.tollFeeManual || data.tollFee}
        </span>
      </div>

      {/* Card SN */}
      <div className="text-[10px] mt-1">
        SN:{data.cardSN || generateCardSN()}{" "}
        <span className="float-right">Rp.{data.saldoStr || "0"}</span>
      </div>

      {data.tollFeeManual && (
        <div className="text-center text-gray-500 text-[9px] mt-1">
          (Est. sistem: {data.tollFee})
        </div>
      )}

      <div className="border-t border-dashed border-gray-400 my-1.5" />
      <div className="text-center text-[10px]">Terima Kasih</div>
      <div className="text-center text-[10px]">Selamat Jalan!</div>
    </div>
  );
};

function generateSerial(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function generateCardSN(): string {
  const num = Math.floor(1000000000000 + Math.random() * 9000000000000);
  return String(num);
}

export default ReceiptPreview;
