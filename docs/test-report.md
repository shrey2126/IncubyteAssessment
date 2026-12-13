# Test report

Command: `cd backend && npm test`

Environment: Node.js 22, MongoDB 8.2 on `127.0.0.1:27017`, database `lumen_tickets_test`.

```
PASS tests/bookings.test.js
PASS tests/events.test.js
PASS tests/auth.test.js

Test Suites: 3 passed, 3 total
Tests:       23 passed, 23 total

Statements   : 87.39%
Branches     : 73.62%
Functions    : 91.48%
Lines        : 87.24%
```

Coverage is produced with `npm run test:coverage` (Istanbul via Jest). CI uploads the `backend/coverage` artefact.
