# Database Schema — CampusHub

## Entity Relationship Overview

```
User ─────────────── Club  (createdBy, members[])
  │                    │
  │                    └──── Event (club ref)
  │
  ├── joinedClubs[]  ──────→ Club
  └── registeredEvents[] ──→ Event
                              │
                              └── registrations[{user, registeredAt}] ──→ User
```

---

## Collections

### users
| Field | Type | Constraints |
|---|---|---|
| _id | ObjectId | auto |
| name | String | required, max 100 |
| email | String | required, unique, lowercase |
| password | String | required, min 6, select:false |
| role | String | enum: student/clubAdmin/superAdmin, default: student |
| avatar | String | default: '' |
| bio | String | max 500 |
| department | String | |
| year | String | enum: 1st/2nd/3rd/4th/Graduate |
| joinedClubs | ObjectId[] | ref: Club |
| registeredEvents | ObjectId[] | ref: Event |
| isActive | Boolean | default: true |
| createdAt | Date | auto |
| updatedAt | Date | auto |

### clubs
| Field | Type | Constraints |
|---|---|---|
| _id | ObjectId | auto |
| clubName | String | required, max 100 |
| description | String | required, max 2000 |
| category | String | enum: Technology/Arts/Sports/Academic/Cultural/Social/Business/Science/Other |
| logo | String | |
| coverImage | String | |
| createdBy | ObjectId | ref: User, required |
| members | ObjectId[] | ref: User |
| approvalStatus | String | enum: pending/approved/rejected, default: pending |
| rejectionReason | String | |
| socialLinks.instagram | String | |
| socialLinks.twitter | String | |
| socialLinks.website | String | |
| isActive | Boolean | default: true |
| createdAt | Date | auto |
| updatedAt | Date | auto |

**Virtual:** `memberCount` → `members.length`

### events
| Field | Type | Constraints |
|---|---|---|
| _id | ObjectId | auto |
| title | String | required, max 200 |
| description | String | required, max 5000 |
| date | Date | required |
| endDate | Date | |
| venue | String | required, max 200 |
| category | String | enum: Workshop/Seminar/Competition/Social/Cultural/Sports/Hackathon/Concert/Other |
| banner | String | |
| capacity | Number | default: 0 (unlimited) |
| registrationFee | Number | default: 0 |
| createdBy | ObjectId | ref: User, required |
| club | ObjectId | ref: Club |
| registrations | Array | [{user: ObjectId, registeredAt: Date}] |
| status | String | enum: upcoming/ongoing/completed/cancelled, default: upcoming |
| tags | String[] | |
| isPublic | Boolean | default: true |
| createdAt | Date | auto |
| updatedAt | Date | auto |

**Virtual:** `registrationCount` → `registrations.length`

---

## Indexes (Recommended)

```js
// users
db.users.createIndex({ email: 1 }, { unique: true })

// clubs
db.clubs.createIndex({ clubName: 'text', description: 'text' })
db.clubs.createIndex({ approvalStatus: 1, category: 1 })

// events
db.events.createIndex({ title: 'text' })
db.events.createIndex({ date: 1, status: 1 })
db.events.createIndex({ createdBy: 1 })
```
