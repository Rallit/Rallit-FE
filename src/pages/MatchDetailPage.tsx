import { Navigate, useNavigate, useParams } from "react-router";
import { MatchDetailView } from "@/components/match-detail/MatchDetailView";

export default function MatchDetailPage() {
  const navigate = useNavigate();
  const matchId = Number(useParams().matchId);

  if (!Number.isSafeInteger(matchId) || matchId <= 0) {
    return <Navigate to="/" replace />;
  }

  const goBack = () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate("/");
  };

  return <MatchDetailView matchId={matchId} onBack={goBack} />;
}
