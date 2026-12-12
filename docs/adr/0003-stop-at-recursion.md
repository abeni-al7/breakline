# 3. Stop at a recursive schema, once

Tree-shaped data (categories with children, comments with replies) is described by a schema that refers to itself. A naive walk never ends. An early version of Breakline stopped at a fixed depth, and the catalog example then listed the same `id` type change six times, once per level (`children[].children[].id`, and so on).

The walk now keeps the `$ref` pairs it is inside. When the same old and new reference meet again further down the path, that branch has already been compared at the level above, so it stops. The pair is removed when the walk leaves it, so the same schema used in two unrelated places is still compared in both. There is also a hard depth limit of 40 as a guard against documents that recurse without `$ref`s.
