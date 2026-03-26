export function scoreToRating(score) {
  if (score >= 70) return 'green'
  if (score >= 45) return 'orange'
  return 'red'
}