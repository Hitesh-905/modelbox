import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { currentUser } from "@/modules/authentication/actions";
import { getAllChats } from "@/modules/chat/actions";
import ChatSidebar from "@/modules/chat/components/chat-sidebar";
import Header from "@/modules/chat/components/header";

async function AuthenticatedShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return redirect("/sign-in");
  }

  const user = await currentUser();
  const { data: chats } = await getAllChats();

  return (
    <div className="flex h-screen overflow-hidden">
      <ChatSidebar user={user} chats={chats} />
      <main className="flex-1 overflow-hidden">
        <Header />
        {children}
      </main>
    </div>
  );
}

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <Suspense fallback={null}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
};

export default Layout;
