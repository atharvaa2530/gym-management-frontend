import { useSearchParams } from 'react-router-dom';
import AuthPortal from '../components/AuthPortal';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role') || 'member';
  const modeParam = searchParams.get('mode') || 'login';

  return <AuthPortal defaultRole={roleParam} defaultMode={modeParam} />;
}
