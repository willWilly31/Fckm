import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Navigation, Printer, Bluetooth, Car, ChevronDown, Receipt, Ruler, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import RouteMap from "@/components/RouteMap";
import ReceiptPreview from "@/components/ReceiptPreview";
import { tollGates, calculateDistance, estimateTollFee, tollRatePerKm, type TollGate } from "@/lib/tollData";
import { printReceipt, isPrinterConnected, connectPrinter, getPrinterName, type ReceiptData } from "@/lib/bluetoothPrinter";
import { useAuth } from "@/contexts/AuthContext";

const Index = () => {
  const { email, signOut } = useAuth();

  const handleSignOut = () => {
    signOut();
    toast.success("Berhasil logout");
  };
  const [originId, setOriginId] = useState("");
  const [destId, setDestId] = useState("");
  const [vehicleClass, setVehicleClass] = useState("Golongan I");
  const [manualFee, setManualFee] = useState("");
  const [printing, setPrinting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [printerConnected, setPrinterConnected] = useState(false);
  const [printerName, setPrinterName] = useState<string | null>(null);

  const origin = tollGates.find((g) => g.id === originId) || null;
  const dest = tollGates.find((g) => g.id === destId) || null;

  const distance = useMemo(() => {
    if (!origin || !dest) return 0;
    return calculateDistance(origin.lat, origin.lng, dest.lat, dest.lng);
  }, [origin, dest]);

  const estimatedFee = useMemo(() => {
    if (distance === 0) return 0;
    return estimateTollFee(distance, vehicleClass);
  }, [distance, vehicleClass]);

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  const vehicleClassNum = vehicleClass.replace(/\D/g, "") || "1";

  const receiptData: ReceiptData | null = origin && dest ? {
    origin: origin.name,
    destination: dest.name,
    distance: `${distance.toFixed(1)} km`,
    vehicleClass,
    vehicleClassNum,
    tollFee: formatCurrency(estimatedFee),
    tollFeeManual: manualFee ? formatCurrency(Number(manualFee)) : undefined,
    date: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" }),
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    branchName: "Medan",
    infoPhone: "1-500-233",
  } : null;

  const handleConnectPrinter = async () => {
    try {
      await connectPrinter();
      setPrinterConnected(true);
      setPrinterName(getPrinterName());
      toast.success("Printer terhubung!");
    } catch (err: any) {
      toast.error(err.message || "Gagal menghubungkan printer");
    }
  };

  const handlePrint = async () => {
    if (!receiptData) return;
    setPrinting(true);
    try {
      await printReceipt(receiptData);
      toast.success("Struk berhasil dicetak!");
    } catch (err: any) {
      toast.error(err.message || "Gagal mencetak");
    } finally {
      setPrinting(false);
    }
  };

  const sections = [...new Set(tollGates.map((g) => g.section))];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground">
        <div className="container py-4 px-4">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3"
          >
            <div className="p-2 bg-secondary rounded-lg">
              <Navigation className="h-6 w-6 text-secondary-foreground" />
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold tracking-tight">TolPrint</h1>
              <p className="text-primary-foreground/70 text-xs">Kalkulator Tol & Cetak Struk</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden sm:block text-right">
                <p className="text-xs text-primary-foreground/60 truncate max-w-[160px]">{email}</p>
              </div>
              <button
                onClick={handleSignOut}
                title="Logout"
                className="p-2 rounded-lg hover:bg-primary-foreground/10 transition-colors"
              >
                <LogOut className="h-4 w-4 text-primary-foreground/80" />
              </button>
            </div>
          </motion.div>
        </div>
      </header>

      <main className="container px-4 py-5 space-y-5 max-w-lg mx-auto pb-24">
        {/* Map */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <RouteMap
            origin={origin ? [origin.lat, origin.lng] : null}
            destination={dest ? [dest.lat, dest.lng] : null}
            originName={origin?.name}
            destinationName={dest?.name}
          />
        </motion.div>

        {/* Route Selection */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="h-4 w-4 text-toll-amber" />
                Pilih Rute Tol
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Gerbang Asal</Label>
                <Select value={originId} onValueChange={setOriginId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih gerbang asal..." />
                  </SelectTrigger>
                  <SelectContent>
                    {sections.map((section) => (
                      <div key={section}>
                        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">{section}</div>
                        {tollGates.filter((g) => g.section === section).map((gate) => (
                          <SelectItem key={gate.id} value={gate.id} disabled={gate.id === destId}>
                            {gate.name}
                          </SelectItem>
                        ))}
                      </div>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Gerbang Tujuan</Label>
                <Select value={destId} onValueChange={setDestId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih gerbang tujuan..." />
                  </SelectTrigger>
                  <SelectContent>
                    {sections.map((section) => (
                      <div key={section}>
                        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">{section}</div>
                        {tollGates.filter((g) => g.section === section).map((gate) => (
                          <SelectItem key={gate.id} value={gate.id} disabled={gate.id === originId}>
                            {gate.name}
                          </SelectItem>
                        ))}
                      </div>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Vehicle & Fee */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Car className="h-4 w-4 text-toll-blue" />
                Kendaraan & Tarif
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Golongan Kendaraan</Label>
                <Select value={vehicleClass} onValueChange={setVehicleClass}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(tollRatePerKm).map((cls) => (
                      <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Tarif Manual (opsional, override)</Label>
                <Input
                  type="number"
                  placeholder="Masukkan tarif manual (Rp)"
                  value={manualFee}
                  onChange={(e) => setManualFee(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Results */}
        <AnimatePresence>
          {origin && dest && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <Card className="border-secondary/50 bg-gradient-to-br from-card to-muted/30">
                <CardContent className="pt-5 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-background rounded-lg p-3 text-center">
                      <Ruler className="h-5 w-5 mx-auto text-toll-blue mb-1" />
                      <div className="text-lg font-bold text-foreground">{distance.toFixed(1)} km</div>
                      <div className="text-[10px] text-muted-foreground">Jarak Tempuh</div>
                    </div>
                    <div className="bg-background rounded-lg p-3 text-center">
                      <Receipt className="h-5 w-5 mx-auto text-toll-amber mb-1" />
                      <div className="text-lg font-bold text-foreground">
                        {manualFee ? formatCurrency(Number(manualFee)) : formatCurrency(estimatedFee)}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {manualFee ? "Tarif Manual" : "Estimasi Tarif"}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground text-center">
                    {origin.name} → {dest.name} • {vehicleClass}
                  </div>

                  {/* Receipt Preview Toggle */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setShowPreview(!showPreview)}
                  >
                    <Receipt className="h-3 w-3 mr-1" />
                    {showPreview ? "Sembunyikan" : "Lihat"} Preview Struk
                    <ChevronDown className={`h-3 w-3 ml-1 transition-transform ${showPreview ? "rotate-180" : ""}`} />
                  </Button>

                  <AnimatePresence>
                    {showPreview && receiptData && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                      >
                        <ReceiptPreview data={receiptData} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Printer Section */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Bluetooth className="h-4 w-4 text-toll-blue" />
                Thermal Printer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${printerConnected ? "bg-toll-green animate-pulse-glow" : "bg-muted-foreground/30"}`} />
                <span className="text-xs text-muted-foreground">
                  {printerConnected ? `Terhubung: ${printerName || "Printer"}` : "Belum terhubung"}
                </span>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={handleConnectPrinter}
                >
                  <Bluetooth className="h-3 w-3 mr-1" />
                  {printerConnected ? "Reconnect" : "Hubungkan"}
                </Button>

                <Button
                  size="sm"
                  className="flex-1 bg-secondary text-secondary-foreground hover:bg-secondary/90"
                  disabled={!receiptData || printing}
                  onClick={handlePrint}
                >
                  <Printer className="h-3 w-3 mr-1" />
                  {printing ? "Mencetak..." : "Cetak Struk"}
                </Button>
              </div>

              <p className="text-[10px] text-muted-foreground">
                Gunakan Chrome di Android untuk koneksi Bluetooth. Mendukung printer thermal 58mm.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
};

export default Index;
