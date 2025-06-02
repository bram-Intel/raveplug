"use client";
import React, { useState } from "react";
import { QrReader } from "react-qr-reader";

export function Scanner() {
  const [data, setData] = useState("No result");
  const [datas, setDatas] = useState("No result 2");

  return (
    <div>
      <div>
        <QrReader
          onResult={(result, error) => {
            if (!!result) {
              console.log(data);
              console.log(result);
              setData(result?.toString());
              setDatas(result.getText());
            }

            if (!!error) {
              console.log(error);
            }
          }}
          constraints={{ facingMode: "environment", width: 250, height: 250 }}
        />
      </div>
      <div className="pl-10">{data}</div>
      <div className="pl-10">{datas}</div>
    </div>
  );
}
