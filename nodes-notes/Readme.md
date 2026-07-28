# EasyNotes Application

Build a Restful CRUD API for a simple Note-Taking application using Node.js, Express and MongoDB.

## Steps to Setup

1. Install dependencies

```bash
npm install
```

2. Run Server

```bash
node server.js
```

You can browse the apis at <http://localhost:3000>

## Tutorial
You can find the tutorial for this application at [The CalliCoder Blog](https://www.callicoder.com) - 

<https://www.callicoder.com/node-js-express-mongodb-restful-crud-api-tutorial/>

---

## Features

### Note Organization
- **Categories**: Organize notes into categories (e.g., Work, Personal, Ideas)
- **Tags**: Add multiple tags to notes for flexible organization
- **Timestamps**: Automatic creation and update timestamps

### Search and Filter
- **Full-text Search**: Search notes by title or content
- **Filter by Category**: Get all notes in a specific category
- **Filter by Tag**: Get all notes with a specific tag
- **Combined Filters**: Use multiple filters together

### Pagination and Sorting
- **Pagination**: Navigate through large numbers of notes
- **Sorting**: Sort notes by various fields (title, createdAt, updatedAt, etc.)

---

## API Endpoints

### Create a New Note
**POST** `/notes`

```json
{
  "title": "My Note Title",
  "content": "Note content goes here",
  "category": "Work",
  "tags": ["important", "project"]
}
```

**Response:**
```json
{
  "_id": "...",
  "title": "My Note Title",
  "content": "Note content goes here",
  "category": "Work",
  "tags": ["important", "project"],
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z",
  "__v": 0
}
```

### Retrieve All Notes (with Search, Filter, Pagination, Sorting)
**GET** `/notes`

**Query Parameters:**
- `q` - Search query (searches in title and content)
- `category` - Filter by category (case-insensitive)
- `tag` - Filter by tag (case-insensitive)
- `page` - Page number (default: 1)
- `limit` - Number of notes per page (default: 10)
- `sortBy` - Field to sort by (default: createdAt)
- `sortOrder` - Sort order: `asc` or `desc` (default: desc)

**Examples:**

```bash
# Get all notes with default pagination
GET /notes

# Search for notes containing "meeting"
GET /notes?q=meeting

# Get notes in "Work" category
GET /notes?category=Work

# Get notes with tag "important"
GET /notes?tag=important

# Combine search and filter
GET /notes?q=project&category=Work&tag=important

# Pagination: Get page 2 with 5 notes per page
GET /notes?page=2&limit=5

# Sort by title ascending
GET /notes?sortBy=title&sortOrder=asc

# Sort by most recently updated
GET /notes?sortBy=updatedAt&sortOrder=desc
```

**Response:**
```json
{
  "notes": [
    {
      "_id": "...",
      "title": "Note 1",
      "content": "...",
      "category": "Work",
      "tags": ["important"],
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "pagination": {
    "total": 25,
    "page": 1,
    "limit": 10,
    "totalPages": 3
  }
}
```

### Search Notes (Text Index Search)
**GET** `/notes/search?q=query`

More efficient search using MongoDB text index.

```bash
GET /notes/search?q=meeting
```

### Get Notes by Category
**GET** `/notes/category/:category`

```bash
GET /notes/category/Work
GET /notes/category/personal
```

### Get Notes by Tag
**GET** `/notes/tag/:tag`

```bash
GET /notes/tag/important
GET /notes/tag/project
```

### Get All Categories
**GET** `/notes/categories`

Returns a list of all unique categories used in notes.

**Response:**
```json
["Work", "Personal", "Ideas", "General"]
```

### Get All Tags
**GET** `/notes/tags`

Returns a list of all unique tags used in notes.

**Response:**
```json
["important", "project", "meeting", "todo"]
```

### Get a Single Note
**GET** `/notes/:noteId`

```bash
GET /notes/5a94235432b54c1b4c8b4567
```

### Update a Note
**PUT** `/notes/:noteId`

```json
{
  "title": "Updated Title",
  "content": "Updated content",
  "category": "Personal",
  "tags": ["updated", "important"]
}
```

### Delete a Note
**DELETE** `/notes/:noteId`

```bash
DELETE /notes/5a94235432b54c1b4c8b4567
```

---

## Usage Examples

### Creating Notes with Categories and Tags

```bash
# Create a work-related note
curl -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Project Meeting Notes",
    "content": "Discuss Q1 roadmap and deliverables",
    "category": "Work",
    "tags": ["meeting", "project"]
  }'

# Create a personal note
curl -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Shopping List",
    "content": "Milk, Eggs, Bread",
    "category": "Personal",
    "tags": ["shopping", "todo"]
  }'
```

### Searching and Filtering Notes

```bash
# Search for "project" in notes
curl "http://localhost:3000/notes?q=project"

# Get all work-related notes
curl "http://localhost:3000/notes?category=Work"

# Get notes with "important" tag
curl "http://localhost:3000/notes?tag=important"

# Get work notes containing "meeting"
curl "http://localhost:3000/notes?q=meeting&category=Work"

# Get page 2 of results (5 per page), sorted by title
curl "http://localhost:3000/notes?page=2&limit=5&sortBy=title&sortOrder=asc"
```

### Getting Categories and Tags

```bash
# Get all categories
curl http://localhost:3000/notes/categories

# Get all tags
curl http://localhost:3000/notes/tags
```

---

## Data Model

```javascript
{
  title: String,           // Note title (default: "Untitled Note")
  content: String,         // Note content (required)
  category: String,        // Category for organization (default: "General")
  tags: [String],          // Array of tags for flexible organization
  createdAt: Date,         // Auto-generated timestamp
  updatedAt: Date          // Auto-generated timestamp
}
```

---

## Indexes

The following indexes are created for optimal performance:

- **Text Index**: On `title` and `content` for full-text search
- **Category Index**: On `category` for fast category filtering
- **Tags Index**: On `tags` for fast tag filtering
- **Date Index**: On `createdAt` for sorting by date

---

## Error Handling

All endpoints return appropriate error messages:

```json
{
  "message": "Note content can not be empty"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `404` - Not Found
- `500` - Internal Server Error