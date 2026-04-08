// ESC/POS commands for 58mm thermal printer
const ESC = 0x1B;
const GS = 0x1D;

const COMMANDS = {
  INIT: new Uint8Array([ESC, 0x40]),
  ALIGN_CENTER: new Uint8Array([ESC, 0x61, 0x01]),
  ALIGN_LEFT: new Uint8Array([ESC, 0x61, 0x00]),
  BOLD_ON: new Uint8Array([ESC, 0x45, 0x01]),
  BOLD_OFF: new Uint8Array([ESC, 0x45, 0x00]),
  DOUBLE_HEIGHT: new Uint8Array([ESC, 0x21, 0x10]),
  NORMAL_SIZE: new Uint8Array([ESC, 0x21, 0x00]),
  CUT: new Uint8Array([GS, 0x56, 0x00]),
  FEED: new Uint8Array([ESC, 0x64, 0x04]),
};

function textToBytes(text: string): Uint8Array {
  const encoder = new TextEncoder();
  return encoder.encode(text);
}

function concat(...arrays: Uint8Array[]): Uint8Array {
  const total = arrays.reduce((sum, arr) => sum + arr.length, 0);
  const result = new Uint8Array(total);
  let offset = 0;
  for (const arr of arrays) {
    result.set(arr, offset);
    offset += arr.length;
  }
  return result;
}

const SEPARATOR = "================================\n";

export interface ReceiptData {
  origin: string;
  destination: string;
  distance: string;
  vehicleClass: string;
  vehicleClassNum?: string;
  tollFee: string;
  tollFeeManual?: string;
  date: string;
  time: string;
  branchName?: string;
  infoPhone?: string;
  shift?: string;
  serialNo?: string;
  entryCode?: string;
  cardSN?: string;
  saldoStr?: string;
}

export function buildReceipt(data: ReceiptData): Uint8Array {
  const classNum = data.vehicleClassNum || "1";
  const fee = data.tollFeeManual || data.tollFee;

  return concat(
    COMMANDS.INIT,
    COMMANDS.ALIGN_CENTER,
    COMMANDS.DOUBLE_HEIGHT,
    COMMANDS.BOLD_ON,
    textToBytes("JASAMARGA\n"),
    COMMANDS.NORMAL_SIZE,
    COMMANDS.BOLD_OFF,
    textToBytes(`${data.branchName || "Medan"}\n`),
    textToBytes("Info Tol\n"),
    textToBytes(`${data.infoPhone || "1-500-233"}\n`),
    textToBytes(SEPARATOR),
    COMMANDS.BOLD_ON,
    textToBytes(`${data.destination}\n`),
    COMMANDS.BOLD_OFF,
    textToBytes(SEPARATOR),
    COMMANDS.ALIGN_LEFT,
    textToBytes(`${data.date} ${data.time} ${data.shift || "01/01/01"}\n`),
    textToBytes(`No Seri: ${data.serialNo || "000000"}\n`),
    textToBytes(`ASAL: ${data.origin} [${data.entryCode || "01 01"}]\n`),
    textToBytes(SEPARATOR),
    COMMANDS.BOLD_ON,
    textToBytes(`GOL-${classNum} e-toll BRI  Rp ${fee}\n`),
    COMMANDS.BOLD_OFF,
    textToBytes(`SN:${data.cardSN || "0000000000000"}  Rp.${data.saldoStr || "0"}\n`),
    data.tollFeeManual
      ? textToBytes(`(Est. sistem: ${data.tollFee})\n`)
      : new Uint8Array(),
    textToBytes(SEPARATOR),
    COMMANDS.ALIGN_CENTER,
    textToBytes("Terima Kasih\n"),
    textToBytes("Selamat Jalan!\n"),
    COMMANDS.FEED,
    COMMANDS.CUT,
  );
}

let cachedDevice: any = null;
let cachedCharacteristic: any = null;

export async function connectPrinter(): Promise<any> {
  if (cachedCharacteristic && cachedDevice?.gatt?.connected) {
    return cachedCharacteristic;
  }

  const nav = navigator as any;
  if (!nav.bluetooth) {
    throw new Error("Bluetooth tidak tersedia. Gunakan Chrome di Android.");
  }

  const device = await nav.bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: ["000018f0-0000-1000-8000-00805f9b34fb", "e7810a71-73ae-499d-8c15-faa9aef0c3f2"],
  });

  cachedDevice = device;
  const server = await device.gatt!.connect();

  const serviceUUIDs = [
    "000018f0-0000-1000-8000-00805f9b34fb",
    "e7810a71-73ae-499d-8c15-faa9aef0c3f2",
  ];

  for (const uuid of serviceUUIDs) {
    try {
      const service = await server.getPrimaryService(uuid);
      const chars = await service.getCharacteristics();
      for (const char of chars) {
        if (char.properties.write || char.properties.writeWithoutResponse) {
          cachedCharacteristic = char;
          return char;
        }
      }
    } catch {
      continue;
    }
  }

  throw new Error("Tidak dapat menemukan service printer. Pastikan printer thermal Bluetooth terhubung.");
}

export async function printReceipt(data: ReceiptData): Promise<void> {
  const characteristic = await connectPrinter();
  const receiptBytes = buildReceipt(data);

  const chunkSize = 20;
  for (let i = 0; i < receiptBytes.length; i += chunkSize) {
    const chunk = receiptBytes.slice(i, i + chunkSize);
    if (characteristic.properties.writeWithoutResponse) {
      await characteristic.writeValueWithoutResponse(chunk);
    } else {
      await characteristic.writeValue(chunk);
    }
    await new Promise((r) => setTimeout(r, 30));
  }
}

export function isPrinterConnected(): boolean {
  return !!(cachedDevice?.gatt?.connected && cachedCharacteristic);
}

export function getPrinterName(): string | null {
  return cachedDevice?.name || null;
}
