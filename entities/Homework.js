{
  "name": "Homework",
  "type": "object",
  "properties": {
    "user_email": {
      "type": "string"
    },
    "topic_id": {
      "type": "string"
    },
    "topic_name": {
      "type": "string"
    },
    "category": {
      "type": "string"
    },
    "title": {
      "type": "string"
    },
    "description": {
      "type": "string"
    },
    "status": {
      "type": "string",
      "enum": [
        "pending",
        "in_progress",
        "completed"
      ],
      "default": "pending"
    },
    "due_date": {
      "type": "string",
      "format": "date"
    },
    "notes": {
      "type": "string"
    }
  },
  "required": [
    "user_email",
    "title"
  ]
}