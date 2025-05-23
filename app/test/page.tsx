"use client";

import BankSelector from "@/components/BankSelector";
import { useState } from "react";
import { banks } from "@/banks";

interface SubaccountFormData {
  business_name: string;
  bank_code: string;
  account_number: string;
}

interface PaystackFullSubaccountData {
  business_name: string;
  account_number: string;
  percentage_charge: number;
  settlement_bank: string;
  currency: string;
  bank: number;
  integration: number;
  domain: string;
  account_name: string;
  product: string;
  managed_by_integration: number;
  subaccount_code: string;
  is_verified: boolean;
  settlement_schedule: string;
  active: boolean;
  migrate: boolean;
  id: number;
  createdAt: string; // ISO 8601 date string
  updatedAt: string; // ISO 8601 date string
}

interface PaystackFullApiResponse {
  status: boolean;
  message: string;
  data: PaystackFullSubaccountData;
}

type Bank = {
  id: number;
  name: string;
  code: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

export default function CreateSubaccount() {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<PaystackFullApiResponse>();
  const [isSuccess, setIsSuccess] = useState<boolean | null>(null);
  const [formData, setFormData] = useState<SubaccountFormData>({
    business_name: "",
    bank_code: "",
    account_number: "",
  });
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);

  const handleBankSelect = (bank: Bank | null) => {
    setSelectedBank(bank);
    if (bank) {
      setFormData((prev) => ({
        ...prev,
        bank_code: bank.code,
      }));
    } else {
      // Clear the bank_code if no bank is selected
      setFormData((prev) => ({
        ...prev,
        bank_code: "",
      }));
    }
  };

  const handleCreateSubaccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setIsSuccess(null);

    try {
      const res = await fetch("/api/paystack", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // Optional: If you want dynamic data from inputs, replace with form state.
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setIsSuccess(false);
        throw new Error(data.error || "Failed to create subaccount");
      } else {
        setIsSuccess(true);
        setResponse(data);
        console.log(response);
        setFormData({
          business_name: "",
          bank_code: "",
          account_number: "",
        });
        alert("sub acc created");
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e) {
      setIsSuccess(false);
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: name === "percentage_charge" ? parseFloat(value) : value,
    }));
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
        Upload Payout Subaccount
      </h2>
      {isSuccess && <div className="text-green-600 text-xl">successful</div>}
      <form onSubmit={handleCreateSubaccount} className="space-y-4">
        <div>
          <label
            htmlFor="business_name"
            className="block text-sm font-medium text-gray-700"
          >
            Business Name:
          </label>
          <input
            type="text"
            id="business_name"
            name="business_name"
            value={formData.business_name}
            onChange={handleChange}
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="bank"
            className="block text-sm font-medium text-gray-700"
          >
            Bank
          </label>
          <BankSelector
            banks={banks}
            onSelect={handleBankSelect}
            value={selectedBank}
          />
        </div>
        <div>
          <label
            htmlFor="account_number"
            className="block text-sm font-medium text-gray-700"
          >
            Account Number:
          </label>
          <input
            type="text"
            id="account_number"
            name="account_number"
            value={formData.account_number}
            onChange={handleChange}
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${loading
              ? "bg-indigo-400 cursor-not-allowed"
              : "bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            }`}
        >
          {loading ? "Creating Subaccount..." : "Create Subaccount"}
        </button>
      </form>
    </div>
  );
}
