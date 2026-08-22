# 🩸 Blood Donation Request System — Full Workflow

This document explains the complete workflow of the system (Node.js + Express + MongoDB version) so you can understand the full process at a glance.

---

## 1. High-Level System Overview

```mermaid
flowchart TD
    A([Visitor arrives at the website]) --> B{What do they want to do?}

    B -->|Wants to donate| C[Fills Donor Registration Form]
    C --> D[(Saved to 'donors' collection in MongoDB)]
    D --> E[Instantly visible on Search Donors page]

    B -->|Needs blood| F[Fills Blood Request Form]
    F --> G[(Saved to 'bloodrequests' collection, status = pending)]
    G --> H[Appears in Admin Dashboard's pending list]

    H --> I{Admin decides}
    I -->|Approve| J[status = approved]
    I -->|Reject| K[status = rejected]

    J --> L[Appears on public 'Approved Requests' page]
    K --> M[Never shown publicly]

    E --> N[Anyone searches by blood group + location, contacts donor directly by phone]
    L --> O[Anyone filters by blood group + location, sees patient info, and helps]
```

---

## 2. Donor Registration Flow

```mermaid
sequenceDiagram
    actor User as Donor (User)
    participant Route as routes/donors.js
    participant Model as Donor Model (Mongoose)
    participant DB as MongoDB

    User->>Route: Submits name, blood group, location, phone
    Route->>Route: Validates required fields
    Route->>Model: Donor.create({...})
    Model->>DB: Insert document into donors collection
    DB-->>Model: Document saved
    Model-->>Route: Success
    Route-->>User: Redirects with "✅ Registered successfully" flash message
    Note over DB: This donor is now visible on the Search Donors page
```

---

## 3. Blood Request → Admin Approval Flow

```mermaid
sequenceDiagram
    actor Req as Requester (needs blood)
    participant RRoute as routes/requests.js
    participant DB as MongoDB
    actor Admin as Admin
    participant ARoute as routes/admin.js
    participant Public as /requests/approved page

    Req->>RRoute: Submits patient info + blood group
    RRoute->>DB: Insert into bloodrequests (status = 'pending')
    DB-->>RRoute: Saved
    RRoute-->>Req: "Waiting for admin approval" message

    Admin->>ARoute: Logs in, opens Manage Requests
    ARoute->>DB: Find requests where status = 'pending'
    DB-->>ARoute: Returns list of pending requests

    alt Admin clicks Approve
        Admin->>ARoute: POST /admin/requests/:id/approve
        ARoute->>DB: Update status = 'approved'
        DB-->>Public: Now visible on the public approved list
    else Admin clicks Reject
        Admin->>ARoute: POST /admin/requests/:id/reject
        ARoute->>DB: Update status = 'rejected'
        Note over Public: Never shown publicly
    end
```

---

## 4. Main Actors and What They Can Do

| Actor | Can Do | Page / Route |
|---|---|---|
| **Donor (any visitor)** | Register as a donor | `/donors/register` |
| **Requester (anyone)** | Submit a blood request | `/requests/new` |
| **Any visitor** | Search donors by blood group/location | `/donors/search` |
| **Any visitor** | View & filter approved requests | `/requests/approved` |
| **Admin** | Approve / reject / delete requests | `/admin/requests` |
| **Admin** | Manage donors (toggle availability / delete) | `/admin/donors` |

---

## 5. Database Structure (MongoDB Collections)

```mermaid
erDiagram
    DONORS {
        ObjectId _id PK
        string name
        string bloodGroup
        string phone
        string email
        string location
        date lastDonationDate
        boolean available
    }

    BLOODREQUESTS {
        ObjectId _id PK
        string patientName
        string bloodGroup
        number unitsNeeded
        string hospitalName
        string location
        string contactNumber
        string message
        string status "pending / approved / rejected"
    }

    ADMINS {
        ObjectId _id PK
        string username
        string passwordHash
    }
```

> Note: `DONORS` and `BLOODREQUESTS` are independent collections — they are not linked by design, to keep things simple. The `ADMINS` collection is only used for the login session that controls both collections.

---

## 6. How Filtering Works

- **Search Donors page** → builds a MongoDB query filter object combining `bloodGroup` (exact match) and `location` (case-insensitive partial match using `$regex`).
- **View Requests page** → same filtering logic, but scoped to `status: 'approved'` only.
- If no filter is selected, the corresponding key is simply left out of the MongoDB query object, so all matching results are returned.

---

## 7. Full User Journey at a Glance

1. **Someone wants to donate** → registers → immediately appears in the donor search list (no approval needed).
2. **Someone needs blood** → submits a request → saved with **pending** status.
3. **Admin logs in** → reviews pending requests → clicks **Approve** or **Reject**.
4. **If approved** → the request shows up on the public page (`/requests/approved`), where anyone can filter by blood group/location and help.
5. **At any time**, anyone can go straight to the donor search page and filter by blood group + location to call a donor directly — this path requires no approval and is the fastest way to get help.
