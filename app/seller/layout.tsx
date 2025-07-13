import { SignIn } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";

export default async function SellerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { userId } = await auth();
  if (!userId) {
    return (
      <div className="mt-40 sm:mt-28 flex justify-center items-center">
        <SignIn />
      </div>
    );
  }

  return <div>{children}</div>;
}
