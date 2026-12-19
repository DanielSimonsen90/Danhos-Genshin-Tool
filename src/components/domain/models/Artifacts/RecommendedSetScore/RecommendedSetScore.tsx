import { ArtifactSetSearchService } from "@/services/SearchService";

type Props = {
  score: number;
  twoPieceScore: number;
  fourPieceScore: number;
};

export default function RecommendedSetScore({
  score,
  twoPieceScore,
  fourPieceScore,
}: Props) {
  const scoreColor = ArtifactSetSearchService.getScoreColor(score);

  return (
    <div className="recommended-set-score">
      <p style={{ color: scoreColor }}>
        Recommended Score: <b>{score}</b>
      </p>
      <p className="recommended-set-score__pieces muted">
        2-Piece: <b>{twoPieceScore}</b> · 4-Piece: <b>{fourPieceScore}</b>
      </p>
    </div>
  );
}
