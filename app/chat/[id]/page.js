import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import ChatInterface from '../../../components/ChatInterface';

export default async function ChatPage({ params }) {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return <ChatInterface threadId={params.id} userId={userId} />;
}
