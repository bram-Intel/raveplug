"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeScannerState } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  Camera,
  CameraOff,
  ClipboardCopy,
  RefreshCw,
  SwitchCamera,
  Trash2,
  Upload,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

export function Scanner() {
  const [scanning, setScanning] = useState(false);
  const [cameraId, setCameraId] = useState("");
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const [scanHistory, setScanHistory] = useState<string[]>([]);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scannerInitialized, setScannerInitialized] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = "qr-reader";
  const { toast } = useToast();

  // Initialize HTML5QRCode scanner
  useEffect(() => {
    if (typeof window !== "undefined" && !scannerRef.current) {
      scannerRef.current = new Html5Qrcode(scannerContainerId);
      setScannerInitialized(true);
    }

    return () => {
      if (
        scannerRef.current &&
        scannerRef.current.getState() === Html5QrcodeScannerState.SCANNING
      ) {
        scannerRef.current.stop().catch(console.error);
      }
      if (scannerRef.current) {
        scannerRef.current.clear();
      }
    };
  }, []);

  // Get available cameras
  useEffect(() => {
    if (scannerInitialized && !cameras.length) {
      Html5Qrcode.getCameras()
        .then((devices) => {
          if (devices && devices.length) {
            const formattedDevices = devices.map((device) => ({
              id: device.id,
              label: device.label || `Camera ${device.id}`,
            }));
            setCameras(formattedDevices);
            setCameraId(formattedDevices[0].id);
            setHasPermission(true);
          } else {
            setHasPermission(false);
            toast({
              title: "No cameras found",
              description: "We couldn't detect any cameras on your device.",
              variant: "destructive",
            });
          }
        })
        .catch((err) => {
          console.error("Error getting cameras", err);
          setHasPermission(false);

          // Check for specific error messages
          if (err.message?.includes("Requested device not found")) {
            toast({
              title: "No camera found",
              description:
                "We couldn't detect any active camera on your device. Please ensure a camera is connected and enabled.",
              variant: "destructive",
            });
          } else if (
            err.name === "NotAllowedError" ||
            err.name === "PermissionDeniedError"
          ) {
            toast({
              title: "Camera access denied",
              description:
                "Please allow access to your camera to scan QR codes.",
              variant: "destructive",
            });
          } else {
            toast({
              title: "Camera error",
              description:
                "An error occurred while trying to access your camera. Please check your device settings.",
              variant: "destructive",
            });
          }
        });
    }
  }, [scannerInitialized, cameras.length, toast]);

  const startScanner = () => {
    if (!scannerRef.current || !cameraId) return;

    const config = {
      fps: 10,
      qrbox: { width: 250, height: 250 },
      aspectRatio: 1,
    };

    setScanning(true);
    setResult(null);

    scannerRef.current
      .start(
        cameraId,
        config,
        (decodedText) => {
          handleScanSuccess(decodedText);
        },
        (errorMessage) => {
          // QR Code scanning is ongoing, ignore errors here
          console.log(errorMessage);
        },
      )
      .catch((err) => {
        console.error("Error starting scanner", err);
        setScanning(false);
        toast({
          title: "Scanner error",
          description: "Failed to start the QR code scanner. Please try again.",
          variant: "destructive",
        });
      });
  };

  const stopScanner = () => {
    if (
      scannerRef.current &&
      scannerRef.current.getState() === Html5QrcodeScannerState.SCANNING
    ) {
      scannerRef.current.stop().catch(console.error);
    }
    setScanning(false);
  };

  const handleScanSuccess = (decodedText: string) => {
    stopScanner();
    setResult(decodedText);

    // Add to history if not already present
    if (!scanHistory.includes(decodedText)) {
      setScanHistory((prev) => [decodedText, ...prev].slice(0, 10));
    }

    toast({
      title: "QR Code Detected!",
      description: "Successfully scanned QR code.",
    });
  };

  const switchCamera = () => {
    if (scanning) {
      stopScanner();
    }

    const currentIndex = cameras.findIndex((cam) => cam.id === cameraId);
    const nextIndex = (currentIndex + 1) % cameras.length;
    setCameraId(cameras[nextIndex].id);

    if (scanning) {
      setTimeout(startScanner, 500);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (scanning) {
      stopScanner();
    }

    if (scannerRef.current) {
      scannerRef.current
        .scanFile(file, true)
        .then((decodedText) => {
          handleScanSuccess(decodedText);
        })
        .catch((err) => {
          console.error("Error scanning file", err);
          toast({
            title: "Scan failed",
            description: "Could not find a QR code in the image.",
            variant: "destructive",
          });
        });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        toast({
          title: "Copied!",
          description: "The QR code content has been copied to clipboard.",
        });
      })
      .catch((err) => {
        console.error("Failed to copy text", err);
        toast({
          title: "Copy failed",
          description: "Could not copy to clipboard.",
          variant: "destructive",
        });
      });
  };

  const clearHistory = () => {
    setScanHistory([]);
    toast({
      title: "History cleared",
      description: "Scan history has been cleared.",
    });
  };

  return (
    <Tabs defaultValue="scanner" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="scanner">Scanner</TabsTrigger>
        <TabsTrigger value="history">History</TabsTrigger>
      </TabsList>

      <TabsContent value="scanner" className="space-y-4 py-4">
        <div className="relative">
          {/* QR Scanner Viewfinder */}
          <div
            id={scannerContainerId}
            className={cn(
              "aspect-square max-w-md mx-auto overflow-hidden rounded-md border relative",
              scanning && "scanning-animation",
            )}
          >
            {!scanning && !result && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/50 backdrop-blur-sm text-center p-4">
                <Camera className="h-12 w-12 mb-4 text-muted-foreground" />
                <p className="text-base font-medium">
                  Camera preview will appear here
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Click the Start Scanner button below
                </p>
              </div>
            )}

            {/* Scanner Animation Overlay */}
            {scanning && (
              <div className="absolute pointer-events-none inset-0 flex items-center justify-center">
                <div className="scanner-line" />
                <div className="absolute w-[250px] h-[250px] border-2 border-primary rounded-lg scanner-box" />
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            {hasPermission && (
              <>
                <Button
                  onClick={scanning ? stopScanner : startScanner}
                  variant={scanning ? "destructive" : "default"}
                  className="flex-1 max-w-[200px]"
                >
                  {scanning ? (
                    <>
                      <CameraOff className="mr-2 h-4 w-4" />
                      Stop Scanner
                    </>
                  ) : (
                    <>
                      <Camera className="mr-2 h-4 w-4" />
                      Start Scanner
                    </>
                  )}
                </Button>

                {cameras.length > 1 && (
                  <Button
                    onClick={switchCamera}
                    variant="outline"
                    className="flex-1 max-w-[200px]"
                  >
                    <SwitchCamera className="mr-2 h-4 w-4" />
                    Switch Camera
                  </Button>
                )}
              </>
            )}

            <div className="relative flex-1 max-w-[200px]">
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => document.getElementById("file-upload")?.click()}
              >
                <Upload className="mr-2 h-4 w-4" />
                Upload Image
              </Button>
              <input
                type="file"
                id="file-upload"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>
        </div>

        {/* Result Display */}
        {result && (
          <Card className="mt-6 overflow-hidden">
            <CardContent className="p-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold">Scan Result</h3>
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => copyToClipboard(result)}
                    aria-label="Copy to clipboard"
                  >
                    <ClipboardCopy className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      setResult(null);
                      startScanner();
                    }}
                    aria-label="Scan again"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <Separator className="my-2" />

              <div className="mt-2 p-3 bg-muted rounded-md break-all">
                {/* Try to detect if the result is a URL */}
                {result.match(/^https?:\/\//) ? (
                  <a
                    href={result}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-primary underline decoration-dotted underline-offset-4"
                  >
                    {result}
                  </a>
                ) : (
                  <p>{result}</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {!hasPermission && hasPermission !== null && (
          <div className="p-4 border rounded-md bg-destructive/10 text-center">
            <CameraOff className="h-10 w-10 mx-auto mb-2 text-destructive" />
            <h3 className="font-medium text-destructive">
              No Camera Available
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              We couldn&apos;t detect any active camera on your device. Please
              ensure a camera is connected and enabled.
            </p>
          </div>
        )}
      </TabsContent>

      <TabsContent value="history">
        <div className="p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Scan History</h3>
            {scanHistory.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearHistory}
                className="text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                Clear
              </Button>
            )}
          </div>

          <ScrollArea className="h-[400px] rounded-md border">
            {scanHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-4">
                <p className="text-muted-foreground">No scan history yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Scanned QR codes will appear here
                </p>
              </div>
            ) : (
              <div className="p-4">
                {scanHistory.map((item, index) => (
                  <div key={index} className="mb-4 last:mb-0">
                    <div className="flex justify-between items-start gap-2">
                      <div className="break-all flex-1">
                        {item.match(/^https?:\/\//) ? (
                          <a
                            href={item}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="text-primary underline decoration-dotted underline-offset-4"
                          >
                            {item}
                          </a>
                        ) : (
                          <span>{item}</span>
                        )}
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 flex-shrink-0"
                        onClick={() => copyToClipboard(item)}
                        aria-label="Copy to clipboard"
                      >
                        <ClipboardCopy className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    {index < scanHistory.length - 1 && (
                      <Separator className="mt-4" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </TabsContent>
    </Tabs>
  );
}
