// Liveness del endpoint; no afirma que Supabase este disponible.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  return res.status(200).json({ status: 'ok', service: 'repremerc-api', scope: 'liveness', timestamp: new Date().toISOString() })
}
