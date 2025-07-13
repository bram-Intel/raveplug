"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  getPaystackSubaccount,
  updatePaystackSubaccount,
} from "@/app/actions/paystackSubaccount";
import {
  Settings,
  Building,
  CreditCard,
  Phone,
  Mail,
  User,
  Percent,
  CheckCircle,
  XCircle,
  Edit,
  Save,
  X,
  Loader2,
  Eye,
  Banknote,
  Shield,
} from "lucide-react";

interface SubaccountData {
  id: string;
  subaccount_code: string;
  business_name: string;
  account_name: string;
  description: string;
  primary_contact_email: string;
  primary_contact_name: string;
  primary_contact_phone: string;
  percentage_charge: number;
  is_verified: boolean;
  account_number: string;
  bank: {
    name: string;
    code: string;
  };
  active: boolean;
  migrate: boolean;
  settlement_bank: string;
  currency: string;
}

interface PaystackAccountDialogProps {
  subaccountId: string;
  triggerText?: string;
  triggerVariant?: "default" | "outline" | "ghost";
}

export default function PaystackAccountDialog({
  subaccountId,
  triggerText = "View Account Details",
  triggerVariant = "outline",
}: PaystackAccountDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [accountData, setAccountData] = useState<SubaccountData | null>(null);
  const [editData, setEditData] = useState({
    business_name: "",
    description: "",
    primary_contact_email: "",
    primary_contact_name: "",
    primary_contact_phone: "",
    percentage_charge: 0,
  });
  const { toast } = useToast();

  const fetchAccountData = async () => {
    setIsLoading(true);
    try {
      const result = await getPaystackSubaccount(subaccountId);
      if (result.success && result.data) {
        setAccountData(result.data);
        setEditData({
          business_name: result.data.business_name,
          description: result.data.description || "",
          primary_contact_email: result.data.primary_contact_email || "",
          primary_contact_name: result.data.primary_contact_name || "",
          primary_contact_phone: result.data.primary_contact_phone || "",
          percentage_charge: result.data.percentage_charge,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error fetching account details",
          description: result.error,
        });
      }
    } catch (error: unknown) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch account details",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const result = await updatePaystackSubaccount(subaccountId, editData);
      if (result.success) {
        setAccountData(result.data!);
        setIsEditing(false);
        toast({
          title: "Account updated successfully! 🎉",
          description: "Your account details have been saved",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error updating account",
          description: result.error,
        });
      }
    } catch (error: unknown) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update account details",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
    setEditData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  useEffect(() => {
    if (isOpen && !accountData) {
      fetchAccountData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, accountData]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant={triggerVariant}
          className={`${
            triggerVariant === "default"
              ? "bg-red-600 hover:bg-red-700"
              : "border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
          } transition-all duration-300`}
        >
          <Eye className="h-4 w-4 mr-2" />
          {triggerText}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-gray-900 border-gray-800 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <div className="p-2 bg-red-500/20 rounded-full">
              <Settings className="h-6 w-6 text-red-500" />
            </div>
            Payment Account Details
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            View and manage your Paystack subaccount information
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center py-12"
            >
              <div className="text-center">
                <Loader2 className="h-12 w-12 text-red-500 animate-spin mx-auto mb-4" />
                <p className="text-gray-400">Loading account details...</p>
              </div>
            </motion.div>
          ) : accountData ? (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Account Status */}
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="h-5 w-5 text-red-500" />
                      Account Status
                    </div>
                    <div className="flex items-center gap-2">
                      {!isEditing && (
                        <Button
                          onClick={() => setIsEditing(true)}
                          size="sm"
                          variant="outline"
                          className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                      )}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-2">
                        {accountData.active ? (
                          <CheckCircle className="h-8 w-8 text-green-500" />
                        ) : (
                          <XCircle className="h-8 w-8 text-red-500" />
                        )}
                      </div>
                      <p className="text-sm text-gray-400">Status</p>
                      <Badge
                        className={
                          accountData.active ? "bg-green-600" : "bg-gray-600"
                        }
                      >
                        {accountData.active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-2">
                        <Percent className="h-8 w-8 text-blue-500" />
                      </div>
                      <p className="text-sm text-gray-400">Commission</p>
                      <p className="font-semibold text-white">
                        {100 - accountData.percentage_charge}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Business Information */}
              <Card className="bg-gray-800/50 border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Building className="h-5 w-5 text-red-500" />
                    Business Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isEditing ? (
                    <>
                      <div>
                        <Label htmlFor="business_name" className="text-white">
                          Business Name
                        </Label>
                        <Input
                          id="business_name"
                          value={editData.business_name}
                          onChange={(e) =>
                            handleInputChange("business_name", e.target.value)
                          }
                          className="bg-gray-700 border-gray-600 text-white"
                        />
                      </div>
                      <div>
                        <Label htmlFor="description" className="text-white">
                          Description
                        </Label>
                        <Textarea
                          id="description"
                          value={editData.description}
                          onChange={(e) =>
                            handleInputChange("description", e.target.value)
                          }
                          className="bg-gray-700 border-gray-600 text-white"
                          rows={3}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <p className="text-sm text-white">Business Name</p>
                        <p className="font-semibold text-white">
                          {accountData.business_name}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-white">Description</p>
                        <p className="font-semibold text-white">
                          {accountData.description || "No description provided"}
                        </p>
                      </div>
                    </>
                  )}
                  <div>
                    <p className="text-sm text-white">Subaccount Code</p>
                    <p className="font-mono text-white text-sm bg-gray-700 px-2 py-1 rounded">
                      {accountData.subaccount_code}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Contact Information */}
              <Card className="bg-gray-800/50 border-gray-700 text-white">
                <CardHeader>
                  <CardTitle className="flex items-center text-white gap-2">
                    <User className="h-5 w-5 text-red-500" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isEditing ? (
                    <>
                      <div>
                        <Label
                          htmlFor="primary_contact_name"
                          className="text-white"
                        >
                          Contact Name
                        </Label>
                        <Input
                          id="primary_contact_name"
                          value={editData.primary_contact_name}
                          onChange={(e) =>
                            handleInputChange(
                              "primary_contact_name",
                              e.target.value,
                            )
                          }
                          className="bg-gray-700 border-gray-600 text-white"
                        />
                      </div>
                      <div>
                        <Label
                          htmlFor="primary_contact_email"
                          className="text-white"
                        >
                          Email Address
                        </Label>
                        <Input
                          id="primary_contact_email"
                          type="email"
                          value={editData.primary_contact_email}
                          onChange={(e) =>
                            handleInputChange(
                              "primary_contact_email",
                              e.target.value,
                            )
                          }
                          className="bg-gray-700 border-gray-600 text-white"
                        />
                      </div>
                      <div>
                        <Label
                          htmlFor="primary_contact_phone"
                          className="text-white"
                        >
                          Phone Number
                        </Label>
                        <Input
                          id="primary_contact_phone"
                          value={editData.primary_contact_phone}
                          onChange={(e) =>
                            handleInputChange(
                              "primary_contact_phone",
                              e.target.value,
                            )
                          }
                          className="bg-gray-700 border-gray-600 text-white"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-3">
                        <User className="h-5 w-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-400">Contact Name</p>
                          <p className="font-semibold">
                            {accountData.primary_contact_name || "Not provided"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="h-5 w-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-400">Email</p>
                          <p className="font-semibold">
                            {accountData.primary_contact_email ||
                              "Not provided"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="h-5 w-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-400">Phone</p>
                          <p className="font-semibold">
                            {accountData.primary_contact_phone ||
                              "Not provided"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Percent className="h-5 w-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-400">
                            Commission Rate
                          </p>
                          <p className="font-semibold">
                            {100 - accountData.percentage_charge}%
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Banking Information */}
              <Card className="bg-gray-800/50 text-white border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-red-500" />
                    Banking Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <Banknote className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-400">Bank Name</p>
                        <p className="font-semibold">
                          {accountData.settlement_bank}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Banknote className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-400">Account Name</p>
                        <p className="font-semibold">
                          {accountData.account_name}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <CreditCard className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-400">Account Number</p>
                        <p className="font-mono">
                          {accountData.account_number}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              {isEditing && (
                <div className="flex gap-3 justify-end">
                  <Button
                    onClick={() => {
                      setIsEditing(false);
                      // Reset edit data to original values
                      setEditData({
                        business_name: accountData.business_name,
                        description: accountData.description || "",
                        primary_contact_email:
                          accountData.primary_contact_email || "",
                        primary_contact_name:
                          accountData.primary_contact_name || "",
                        primary_contact_phone:
                          accountData.primary_contact_phone || "",
                        percentage_charge: accountData.percentage_charge,
                      });
                    }}
                    variant="outline"
                    className="border-gray-600 text-gray-300 hover:bg-gray-700"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-1" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-12"
            >
              <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <p className="text-gray-400">Failed to load account details</p>
              <Button
                onClick={fetchAccountData}
                className="mt-4 bg-red-600 hover:bg-red-700"
              >
                Try Again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
