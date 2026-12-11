# Eventify Database Entity Relationship Diagram

```mermaid
erDiagram
    ORGANIZATION ||--o{ EVENT : owns
    ORGANIZATION ||--o{ REGISTRATION : manages

    EVENT ||--o{ TICKET_CATEGORY : has
    EVENT ||--o{ REGISTRATION : receives
    EVENT ||--o| LANDING_PAGE : has
    EVENT ||--o| REGISTRATION_FORM : has

    TICKET_CATEGORY ||--o{ REGISTRATION : selected_for

    ORGANIZATION {
        ObjectId _id PK
        string orgName
        string email
        string phone
        string password
    }

    EVENT {
        ObjectId _id PK
        ObjectId organization FK
        string name
        string slug
        string description
        string status
        number maxCapacity
        string registrationStatus
    }

    TICKET_CATEGORY {
        ObjectId _id PK
        ObjectId event FK
        string name
        number price
        number quantity
        number sold
        boolean isActive
    }

    REGISTRATION {
        ObjectId _id PK
        ObjectId event FK
        ObjectId organization FK
        ObjectId ticketCategory FK
        string registrationId
        string participantName
        string email
        string phone
        string status
        string paymentStatus
    }

    LANDING_PAGE {
        ObjectId _id PK
        ObjectId event FK
        ObjectId organization FK
        string template
        string heading
        string description
    }

    REGISTRATION_FORM {
        ObjectId _id PK
        ObjectId event FK
        ObjectId organization FK
        string title
        string description
        array fields
    }
```
