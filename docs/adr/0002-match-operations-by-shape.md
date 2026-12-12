# 2. Match operations by method and path shape

Renaming `/orders/{id}` to `/orders/{orderId}` changes nothing on the wire: clients send the same URL. A tool that matches by the literal path reports one operation removed and one added, which reads as a breaking change and is the most common false alarm in API diff tools.

Breakline matches on the method plus the path with every parameter name replaced by `{}`. A rename is then reported once, as safe, with both lines. If two operations in the same document share a shape (which OpenAPI forbids but people write anyway), only the first one in the file is compared and the others are skipped.
