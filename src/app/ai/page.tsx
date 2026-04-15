'use client';

import { AIMasterPage } from '@/components/ai-master-page';
import { useRouter } from 'next/navigation';

export default function AIPage() {
  const router = useRouter();
  
  return (
    <AIMasterPage 
      onBack={() => router.push('/')}
    />
  );
}
