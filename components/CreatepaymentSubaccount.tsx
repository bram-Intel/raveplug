"use client";

import BankSelector from "@/components/BankSelector";
import { useState } from "react";
import { createPaystackCustomer } from "@/app/actions/createPaystackCustomer";
import { banks } from "@/public/data/banks";
import { useToast } from "@/hooks/use-toast";

interface SubaccountFormData {
  business_name: string;
  bank_code: string;
  account_number: string;
}

type Bank = {
  id: number;
  name: string;
  code: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

export default function CreatePaymentSubaccount() {
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState<boolean | null>(null);
  const [subAccData, setSubAccData] = useState<SubaccountFormData>({
    business_name: "",
    bank_code: "",
    account_number: "",
  });
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);

  const { toast } = useToast();

  const handleBankSelect = (bank: Bank | null) => {
    setSelectedBank(bank);
    if (bank) {
      setSubAccData((prev) => ({
        ...prev,
        bank_code: bank.code,
      }));
    } else {
      // Clear the bank_code if no bank is selected
      setSubAccData((prev) => ({
        ...prev,
        bank_code: "",
      }));
    }
  };

  const handleCreateSubaccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setIsSuccess(null);

    const formData = new FormData();
    formData.append("business_name", subAccData.business_name);
    formData.append("account_number", subAccData.account_number);
    formData.append("bank_code", subAccData.bank_code);

    try {
      const res = await createPaystackCustomer(formData);

      if (res.error) {
        setIsSuccess(false);
        toast({
          variant: "destructive",
          title: "error creating payout account",
          duration: 3000,
        });
        return;
      } else {
        setIsSuccess(true);
        console.log(res.account);
        setSubAccData({
          business_name: "",
          bank_code: "",
          account_number: "",
        });
        toast({
          variant: "default",
          title: "payout account created",
          duration: 3000,
        });
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e) {
      setIsSuccess(false);
      toast({
        variant: "destructive",
        title: "error creating account",
        duration: 3000,
      });
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSubAccData((prevData) => ({
      ...prevData,
      [name]: name === "percentage_charge" ? parseFloat(value) : value,
    }));
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h3 className="text-xl font-semibold mb-4">Start Accepting Payments</h3>
      <p className="text-gray-600 mb-6">
        Create your seller account to start receiving payments securely through
        Paystack
      </p>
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
            value={subAccData.business_name}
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
            value={subAccData.account_number}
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
          {loading ? "Creating Seller Account..." : "Create Seller Account"}
        </button>
      </form>
    </div>
  );
}
