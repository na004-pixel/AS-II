# EasyNotes API Quick Reference

## Base URL
```
http://localhost:3000
```

## Quick Reference

### Notes CRUD Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/notes` | Create a new note |
| GET | `/notes` | Get all notes (with filters) |
| GET | `/notes/:noteId` | Get a single note |
| PUT | `/notes/:noteId` | Update a note |
| DELETE | `/notes/:noteId` | Delete a note |

### Search & Filter

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/notes/search?q=query` | Full-text search |
| GET | `/notes?category=Work` | Filter by category |
| GET | `/notes?tag=important` | Filter by tag |
| GET | `/notes/category/:category` | Get notes by category |
| GET | `/notes/tag/:tag` | Get notes by tag |

### Organization Helpers

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/notes/categories` | Get all categories |
| GET | `/notes/tags` | Get all tags |

### Pagination & Sorting

| Parameter | Default | Description |
|-----------|---------|-------------|
| `page` | 1 | Page number |
| `limit` | 10 | Notes per page |
| `sortBy` | createdAt | Field to sort by |
| `sortOrder` | desc | Sort order (asc/desc) |

## Note Object Structure

```json
{
  "title": "Note Title",
  "content": "Note content (required)",
  "category": "Category name",
  "tags": ["tag1", "tag2"]
}
```

## Common Examples

### Create a Note
```bash
curl -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"My Note","content":"Content","category":"Work","tags":["important"]}'
```

### Search Notes
```bash
curl "http://localhost:3000/notes?q=meeting"
```

### Get Paginated Notes
```bash
curl "http://localhost:3000/notes?page=2&limit=5&sortBy=title&sortOrder=asc"
```

### Get Notes by Category
```bash
curl http://localhost:3000/notes/category/Work
```

### Get Notes with Specific Tag
```bash
curl http://localhost:3000/notes/tag/important
```

### Update a Note
```bash
curl -X PUT http://localhost:3000/notes/NOTE_ID \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated Title","content":"Updated content","category":"Personal","tags":["new-tag"]}'
```

### Delete a Note
```bash
curl -X DELETE http://localhost:3000/notes/NOTE_ID
```