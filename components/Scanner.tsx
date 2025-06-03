'use client';

import { Html5Qrcode } from 'html5-qrcode';
import { useState, useEffect } from 'react';

export default function Scanner() {
  const [scanResult, setScanResult] = useState(null);
  const [guestData, setGuestData] = useState<{name:string}>({name: ""});
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const html5QrCode = new Html5Qrcode('reader');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const qrCodeSuccessCallback = (decodedText:any ) => {
      // Stop scanning once a QR code is scanned
      html5QrCode.stop();
      setScanResult(decodedText);
    };

    const config = { fps: 10, qrbox: { width: 250, height: 250 } };

    html5QrCode
      .start({ facingMode: 'environment' }, config, qrCodeSuccessCallback, (err) => {console.log(err)} )

    // Cleanup function to stop the scanner when the component unmounts
    return () => {
      html5QrCode.stop();
    };
  }, []);

  useEffect(() => {
    async function fetchGuestData() {
      if (scanResult) {
        try {
          setGuestData({name:"elameen"});
          setError("");
        } catch (err) {
          console.error('Error fetching guest data:', err);
          setError('Internal error while fetching data.');
          setGuestData({name:""});
        }
      }
    }

    fetchGuestData();
  }, [scanResult]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 py-10">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Guest Check-in</h1>

      <div id="reader" className="relative w-64 h-64 mb-4 rounded-md shadow-md overflow-hidden">
        {/* The QR code scanner will be rendered here */}
      </div>

      {scanResult && !guestData && !error && (
        <p className="text-lg text-gray-700 mb-4">Scanning registration number: {scanResult}</p>
      )}

      {error && (
        <div className="bg-red-200 text-red-700 border border-red-500 rounded-md p-4 mb-4">
          {error}
        </div>
      )}

      {guestData && (
        <div className="bg-white rounded-md shadow-md p-6">
          <h2 className="text-xl font-semibold mb-2 text-gray-800">Guest Information</h2>
          <p className="text-gray-700 mb-1">
            <span className="font-semibold">Name:</span> {guestData.name}
          </p>
        </div>
      )}
    </div>
  );
}
