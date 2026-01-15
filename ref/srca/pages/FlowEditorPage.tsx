import { useParams, useNavigate } from 'react-router-dom';
import FlowBuilder from '@/components/flows/FlowBuilder';

export default function FlowEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <FlowBuilder
      flowId={id}
      onBack={() => navigate('/ninja-flows')}
    />
  );
}
