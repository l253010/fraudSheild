# Integration contract

## Environment
- Client reads `VITE_API_URL` and `VITE_SOCKET_URL`.
- Server reads `PORT`, `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL`.

## Response envelope
Success: `{ "success": true, "message": "...", "data": ... }`
Error: `{ "success": false, "message": "...", "errors": [] }`

## Risk vocabulary
- `LOW`: score 0–29
- `MEDIUM`: score 30–69
- `HIGH`: score 70–100

Risk scores are deterministic rule contributions and are not probabilities.

## Socket events
- `transaction:new`: `{ transaction, riskAssessment }`
- `alert:new`: `{ alert }`
- `risk:updated`: `{ transactionId, riskAssessment }`
- `investigation:updated`: `{ investigation }`

Socket events are emitted to connected clients in this prototype. Add room-level authorization before multi-tenant production deployment.
