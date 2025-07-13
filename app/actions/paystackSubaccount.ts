"use server";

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

interface PaystackResponse {
  status: boolean;
  message: string;
  data: SubaccountData;
}

export async function getPaystackSubaccount(subaccountId: string) {
  try {
    const response = await fetch(
      `https://api.paystack.co/subaccount/${subaccountId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: PaystackResponse = await response.json();

    if (!data.status) {
      return {
        success: false,
        error: data.message || "Failed to fetch subaccount details",
      };
    }

    return {
      success: true,
      data: data.data,
    };
  } catch (error) {
    console.error("Error fetching subaccount:", error);
    return {
      success: false,
      error: "Failed to fetch subaccount details",
    };
  }
}

export async function updatePaystackSubaccount(
  subaccountId: string,
  updateData: {
    business_name?: string;
    description?: string;
    primary_contact_email?: string;
    primary_contact_name?: string;
    primary_contact_phone?: string;
    percentage_charge?: number;
  },
) {
  try {
    const response = await fetch(
      `https://api.paystack.co/subaccount/${subaccountId}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: PaystackResponse = await response.json();

    if (!data.status) {
      return {
        success: false,
        error: data.message || "Failed to update subaccount",
      };
    }

    return {
      success: true,
      data: data.data,
      message: "Subaccount updated successfully",
    };
  } catch (error) {
    console.error("Error updating subaccount:", error);
    return {
      success: false,
      error: "Failed to update subaccount",
    };
  }
}
