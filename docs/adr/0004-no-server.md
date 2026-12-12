# 4. No server

An API description is often internal: unreleased endpoints, partner integrations, field names that reveal plans. People will not paste that into a site that stores it.

Everything runs in the browser, and the same library runs in Node for CI. A shared link carries both documents in the URL fragment, which browsers do not send to the server, so the hosting only ever serves static files. The cost is link length: large documents do not fit, and the page says so and suggests linking to the files in the repository instead. A paste service would remove that limit, but it would mean storing documents, which is the thing this decision avoids.
