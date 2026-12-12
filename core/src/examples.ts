// Example APIs with made-up names. Each pair is a common shape of API change.

export interface Example {
  id: string
  title: string
  story: string
  old: string
  new: string
}

const ordersV1 = `openapi: 3.0.3
info:
  title: Orders API
  version: 1.4.0
paths:
  /orders:
    get:
      summary: List orders
      parameters:
        - name: limit
          in: query
          schema:
            type: integer
            maximum: 100
        - name: status
          in: query
          schema:
            $ref: '#/components/schemas/Status'
      responses:
        '200':
          description: A page of orders
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/Order'
    post:
      summary: Place an order
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/NewOrder'
      responses:
        '200':
          description: The order
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Order'
  /orders/{id}:
    parameters:
      - name: id
        in: path
        required: true
        schema:
          type: string
    get:
      summary: One order
      responses:
        '200':
          description: The order
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Order'
        '404':
          description: No such order
    delete:
      summary: Cancel an order
      responses:
        '204':
          description: Cancelled
components:
  schemas:
    Status:
      type: string
      enum: [pending, paid, shipped, cancelled]
    NewOrder:
      type: object
      required: [items]
      properties:
        items:
          type: array
          items:
            $ref: '#/components/schemas/Line'
        customer_id:
          type: string
        note:
          type: string
          maxLength: 500
    Line:
      type: object
      required: [sku, quantity]
      properties:
        sku:
          type: string
        quantity:
          type: integer
          minimum: 1
    Order:
      type: object
      required: [id, status, total, items]
      properties:
        id:
          type: string
        status:
          $ref: '#/components/schemas/Status'
        total:
          type: number
        currency:
          type: string
        items:
          type: array
          items:
            $ref: '#/components/schemas/Line'
`

const ordersV2 = `openapi: 3.0.3
info:
  title: Orders API
  version: 2.0.0
paths:
  /orders:
    get:
      summary: List orders
      parameters:
        - name: limit
          in: query
          schema:
            type: integer
            maximum: 50
        - name: status
          in: query
          schema:
            $ref: '#/components/schemas/Status'
        - name: placed_after
          in: query
          schema:
            type: string
            format: date-time
      responses:
        '200':
          description: A page of orders
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/Order'
    post:
      summary: Place an order
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/NewOrder'
      responses:
        '201':
          description: The order
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Order'
  /orders/{orderId}:
    parameters:
      - name: orderId
        in: path
        required: true
        schema:
          type: string
    get:
      summary: One order
      responses:
        '200':
          description: The order
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Order'
        '404':
          description: No such order
components:
  schemas:
    Status:
      type: string
      enum: [pending, paid, on_hold, shipped, cancelled]
    NewOrder:
      type: object
      required: [items, customer_id]
      properties:
        items:
          type: array
          items:
            $ref: '#/components/schemas/Line'
        customer_id:
          type: string
        note:
          type: string
          maxLength: 200
    Line:
      type: object
      required: [sku, quantity]
      properties:
        sku:
          type: string
        quantity:
          type: integer
          minimum: 1
    Order:
      type: object
      required: [id, status, items]
      properties:
        id:
          type: string
        status:
          $ref: '#/components/schemas/Status'
        total:
          type: number
          nullable: true
        items:
          type: array
          items:
            $ref: '#/components/schemas/Line'
        placed_at:
          type: string
          format: date-time
`

const profileV1 = `openapi: 3.1.0
info:
  title: Profiles API
  version: 3.2.0
paths:
  /me:
    get:
      responses:
        '200':
          description: The signed-in user
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
    patch:
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                display_name:
                  type: string
                  maxLength: 40
                locale:
                  type: string
      responses:
        '200':
          description: Updated
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
components:
  schemas:
    User:
      type: object
      required: [id, display_name]
      properties:
        id:
          type: string
        display_name:
          type: string
        avatar_url:
          type: string
          format: uri
`

const profileV2 = `openapi: 3.1.0
info:
  title: Profiles API
  version: 3.3.0
paths:
  /me:
    get:
      responses:
        '200':
          description: The signed-in user
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
    patch:
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                display_name:
                  type: string
                  maxLength: 80
                locale:
                  type: string
                timezone:
                  type: string
      responses:
        '200':
          description: Updated
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
  /me/sessions:
    get:
      responses:
        '200':
          description: Active sessions
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  properties:
                    id:
                      type: string
                    last_seen:
                      type: string
                      format: date-time
components:
  schemas:
    User:
      type: object
      required: [id, display_name]
      properties:
        id:
          type: string
        display_name:
          type: string
        avatar_url:
          type: string
          format: uri
        pronouns:
          type: string
`

const catalogV1 = `openapi: 3.1.0
info:
  title: Catalog API
  version: 1.0.0
paths:
  /categories/{id}:
    get:
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: A category with its children
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Category'
components:
  schemas:
    Category:
      type: object
      required: [id, name, children]
      properties:
        id:
          type: integer
        name:
          type: string
        slug:
          type: string
        children:
          type: array
          items:
            $ref: '#/components/schemas/Category'
`

const catalogV2 = `openapi: 3.1.0
info:
  title: Catalog API
  version: 1.1.0
paths:
  /categories/{id}:
    get:
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: A category with its children
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Category'
components:
  schemas:
    Category:
      type: object
      required: [id, name, children]
      properties:
        id:
          type: [string]
        name:
          type: string
        children:
          type: array
          items:
            $ref: '#/components/schemas/Category'
`

export const EXAMPLES: Example[] = [
  {
    id: 'orders',
    title: 'An orders API, version 2',
    story: 'A new required field, a new status value, a nullable total, a 200 that became 201, a tighter limit and a removed endpoint, released as a minor-looking change.',
    old: ordersV1,
    new: ordersV2,
  },
  {
    id: 'profiles',
    title: 'A profiles API, additions only',
    story: 'New optional fields, a looser length limit and a new endpoint: everything old clients send and read still works.',
    old: profileV1,
    new: profileV2,
  },
  {
    id: 'catalog',
    title: 'A catalog with a recursive schema',
    story: 'IDs switch from integers to strings in a category tree that refers to itself, and one field is dropped.',
    old: catalogV1,
    new: catalogV2,
  },
]
