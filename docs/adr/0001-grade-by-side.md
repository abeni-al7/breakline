# 1. Grade every change by side of the wire

The usual rule of thumb is "additions are safe, removals break". It is wrong half the time. Adding a value to an enum is safe for clients that send it and can break clients that read it. Tightening `maxLength` breaks clients that send long values and changes nothing for clients that read. Widening a response from `integer` to `number` breaks a client that parses an int, and the same widening on a request is harmless.

So every schema rule in `schema.ts` is written once, with the side passed in. On the request side, a change breaks when the set of values the API accepts got smaller. On the response side, it breaks when the set of values the API can return got larger. "May break" is kept for cases where it depends on how the client was written, like a new enum value in a response or a new success status.

The chart shows the two sides as separate gauges for the same reason: an API team usually knows which of its clients only send (webhooks, mobile writes) and which only read.
