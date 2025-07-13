"use client";

import type React from "react";

import BankSelector from "@/components/BankSelector";
import { useState } from "react";
import { createPaystackCustomer } from "@/app/actions/createPaystackCustomer";
import { banks } from "@/public/data/banks";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "framer-motion";
import {
  CreditCard,
  Building,
  Banknote,
  CheckCircle,
  AlertCircle,
  Loader2,
  Zap,
} from "lucide-react";
import Link from "next/link";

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
          title: "Error creating payout account",
          description: "Please check your details and try again",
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
        setSelectedBank(null);
        toast({
          variant: "default",
          title: "Payout account created successfully! 🎉",
          description: "You can now start receiving payments",
          duration: 3000,
        });
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e) {
      setIsSuccess(false);
      toast({
        variant: "destructive",
        title: "Error creating account",
        description: "Something went wrong. Please try again",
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
      [name]: name === "percentage_charge" ? Number.parseFloat(value) : value,
    }));
  };

  const isFormValid =
    subAccData.business_name &&
    subAccData.bank_code &&
    subAccData.account_number;

  return (
    <div className="min-h-screen bg-black text-white p-4">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-red-500/5 rounded-full animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-48 h-48 bg-red-500/3 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-red-500/5 rounded-full animate-pulse delay-500"></div>
      </div>

      <div className="relative max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-red-500/20 rounded-full">
              <CreditCard className="h-8 w-8 text-red-500" />
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-white via-red-500 to-white bg-clip-text text-transparent">
              Payment Setup
            </h1>
          </div>
          <p className="text-xl text-gray-300">
            Start accepting payments and grow your rave empire
          </p>
        </motion.div>

        {/* Success State */}
        <AnimatePresence>
          {isSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ duration: 0.5 }}
              className="mb-8"
            >
              <Card className="bg-green-900/20 border-green-500/30">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green-500/20 rounded-full">
                      <CheckCircle className="h-8 w-8 text-green-500" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-green-400 mb-2">
                        Account Created Successfully! 🎉
                      </h3>
                      <p className="text-green-200">
                        Your seller account is now active. You can start
                        receiving payments for your events!
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <Card className="bg-gray-900/50 border-gray-800 backdrop-blur-sm overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-red-900/50 via-red-800/30 to-red-900/50 border-b border-red-500/30">
              <div className="flex items-center gap-3">
                <Zap className="h-6 w-6 text-red-500" />
                <div>
                  <CardTitle className="text-2xl font-bold text-white">
                    Create Seller Account
                  </CardTitle>
                  <p className="text-red-200 mt-1">
                    Connect your bank account to receive payments securely
                    through Paystack
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-8">
              <form onSubmit={handleCreateSubaccount} className="space-y-6">
                {/* Business Name */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Label
                    htmlFor="business_name"
                    className="text-white font-semibold flex items-center gap-2 mb-3"
                  >
                    <Building className="h-4 w-4 text-red-500" />
                    Business Name
                  </Label>
                  <Input
                    type="text"
                    id="business_name"
                    name="business_name"
                    value={subAccData.business_name}
                    onChange={handleChange}
                    required
                    placeholder="Enter your business or event organizer name"
                    className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-red-500 focus:ring-red-500/20"
                  />
                </motion.div>

                {/* Bank Selection */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <Label
                    htmlFor="bank"
                    className="text-white font-semibold flex items-center gap-2 mb-3"
                  >
                    <Banknote className="h-4 w-4 text-red-500" />
                    Select Bank
                  </Label>
                  <div className="relative">
                    <BankSelector
                      banks={banks}
                      onSelectAction={handleBankSelect}
                      value={selectedBank}
                    />
                  </div>
                </motion.div>

                {/* Account Number */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <Label
                    htmlFor="account_number"
                    className="text-white font-semibold flex items-center gap-2 mb-3"
                  >
                    <CreditCard className="h-4 w-4 text-red-500" />
                    Account Number
                  </Label>
                  <Input
                    type="text"
                    id="account_number"
                    name="account_number"
                    value={subAccData.account_number}
                    onChange={handleChange}
                    required
                    placeholder="Enter your 10-digit account number"
                    maxLength={10}
                    className="bg-gray-800/50 border-gray-700 text-white placeholder-gray-400 focus:border-red-500 focus:ring-red-500/20"
                  />
                </motion.div>

                {/* Security Notice */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4"
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-blue-400 font-semibold mb-1">
                        Secure Payment Processing
                      </h4>
                      <p className="text-blue-200 text-sm">
                        Your banking information is encrypted and processed
                        securely through Paystack. We never store your sensitive
                        financial data.
                      </p>
                    </div>
                  </div>
                </motion.div>

                {/* Submit Button */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="pt-4"
                >
                  <Button
                    type="submit"
                    disabled={loading || !isFormValid}
                    className={`w-full h-12 text-lg font-semibold transition-all duration-300 ${
                      loading || !isFormValid
                        ? "bg-gray-600 cursor-not-allowed"
                        : "bg-red-600 hover:bg-red-700 hover:scale-105 shadow-lg hover:shadow-red-500/25"
                    }`}
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Creating Seller Account...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Zap className="h-5 w-5" />
                        Create Seller Account
                      </div>
                    )}
                  </Button>
                </motion.div>
              </form>

              {/* Benefits Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 }}
                className="mt-8 pt-8 border-t border-gray-700"
              >
                <h3 className="text-lg font-semibold text-white mb-4">
                  What you get:
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="text-gray-300">
                      Instant payment processing
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="text-gray-300">Secure transactions</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="text-gray-300">Automatic payouts</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="text-gray-300">24/7 support</span>
                  </div>
                </div>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Footer Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="text-center mt-8 text-gray-400 text-sm"
        >
          <p>
            By creating a seller account, you agree to our{" "}
            <Link
              href="/terms"
              className="text-red-400 hover:text-red-300 cursor-pointer"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              className="text-red-400 hover:text-red-300 cursor-pointer"
            >
              Privacy Policy
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
