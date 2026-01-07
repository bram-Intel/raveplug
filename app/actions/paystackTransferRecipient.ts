"use server";

interface TransferRecipientData {
	data: {
		domain: string;
		type: string;
		currency: string;
		name: string;
		details: {
			account_number: string;
			account_name: string;
			bank_code: string;
			bank_name: string;
		};
		recipient_code: string;
		active: boolean;
		id: number;
		createdAt: string;
		updatedAt: string;
	};
}

interface PaystackResponse {
	status: boolean;
	message: string;
	data: TransferRecipientData;
}

export async function getPaystackTransferRecipient(recipientCode: string) {
	try {
		const response = await fetch(
			`https://api.paystack.co/transferrecipient/${recipientCode}`,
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
				error: data.message || "Failed to fetch transfer recipient details",
			};
		}

		return {
			success: true,
			data: data.data,
		};
	} catch (error) {
		console.error("Error fetching transfer recipient:", error);
		return {
			success: false,
			error: "Failed to fetch transfer recipient details",
		};
	}
}

export async function updatePaystackTransferRecipient(
	recipientCode: string,
	updateData: {
		name?: string;
		email?: string;
	},
) {
	try {
		// NOTE: Transfer recipients can only update name and email
		// Bank account details CANNOT be changed - must delete and recreate
		const response = await fetch(
			`https://api.paystack.co/transferrecipient/${recipientCode}`,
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
				error: data.message || "Failed to update transfer recipient",
			};
		}

		return {
			success: true,
			data: data.data,
			message: "Transfer recipient updated successfully",
		};
	} catch (error) {
		console.error("Error updating transfer recipient:", error);
		return {
			success: false,
			error: "Failed to update transfer recipient",
		};
	}
}
