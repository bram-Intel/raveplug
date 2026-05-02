import { auth, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";

const ADMIN_EMAILS = [
	"elameendaiyabu@gmail.com",
  "abrahamsmoothy41@gmail.com",
	"raveplugcoo@gmail.com",
	"raveplugng@gmail.com",
	"idumakelechi@gmail.com",
];

export default async function AdminLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const { userId } = await auth();

	if (!userId) {
		redirect("/");
	}

	// Get user from Clerk to access email
	const client = await clerkClient();
	const user = await client.users.getUser(userId);
	const email = user.emailAddresses[0]?.emailAddress;

	// Check if user is admin
	if (!email || !ADMIN_EMAILS.includes(email.toLowerCase())) {
		redirect("/");
	}

	return (
		<div className="min-h-screen bg-black text-white">
			<div className="flex">
				<AdminSidebar />
				<main className="flex-1 p-8">{children}</main>
			</div>
		</div>
	);
}
