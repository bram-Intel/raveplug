import { SignIn } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

export default async function SellerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { userId } = await auth();

  // Check authentication
  if (!userId) {
    return (
      <div className="mt-40 sm:mt-28 flex justify-center items-center">
        <SignIn />
      </div>
    );
  }

  // Get current pathname from middleware-injected header
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";

  // Check if we're on the seller dashboard (not a sub-route like /seller/events)
  const isDashboard = pathname === "/seller";

  // Get user details to check suspension status and Paystack setup
  let user;
  try {
    user = await fetchQuery(api.users.getUserById, { userId });
  } catch (error) {
    console.error("Error fetching user data:", error);
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold text-red-500 mb-2">Connection Error</h1>
          <p className="text-gray-400 mb-6">
            Unable to connect to the server. Please ensure the Convex backend is running with <code className="bg-gray-800 px-2 py-1 rounded">npx convex dev</code>
          </p>
          <a
            href="/seller"
            className="inline-block px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
          >
            Retry
          </a>
        </div>
      </div>
    );
  }

  // Check if seller is suspended
  if (user?.suspended) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="max-w-md text-center">
          <div className="mb-6">
            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-red-500 mb-2">Account Suspended</h1>
            <p className="text-gray-400 mb-6">
              Your seller account has been suspended. Please contact support for assistance.
            </p>
            <a
              href="mailto:raveplugng@gmail.com"
              className="inline-block px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
            >
              Contact Support
            </a>
          </div>
        </div>
      </div>
    );
  }

  const paystackAccountCode = user?.paySubAccountCode;

  // If no payment setup, only allow access to dashboard (which shows setup form)
  // Redirect all other seller routes to dashboard for setup
  if ((!paystackAccountCode || paystackAccountCode === "") && !isDashboard) {
    redirect("/seller");
  }

  return <div>{children}</div>;
}
