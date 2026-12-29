
import { Suspense } from 'react';
import { currentUser } from '@/modules/authentication/actions';
import UserButton from '@/modules/authentication/components/user-button';

async function UserButtonWrapper() {
  const user = await currentUser();
  return <UserButton user={user} />;
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <UserButtonWrapper />
    </Suspense>
  );
}
